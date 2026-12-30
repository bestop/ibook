#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
全身动画宠物形象生成器（小狗/小猫 × 4 成长阶段，3D 毛绒玩偶风）——public/pet 与 miniprogram/images/pet 资产的源画稿
毛绒化要点（2026-12-30）：体积径向渐变 + 短软绒毛边（确定性伪随机、贴轮廓）+ 缝线虚线
+ 毛毡纹理细笔触 + 高光大眼/鼻 + 配件毛毡渐变与缝边，弱化硬描边。
- Web 端：动画 SVG（内嵌 CSS keyframes：呼吸/摇尾/眨眼/耳朵抖动/传说期星光）→ public/pet/{kind}-s{n}.svg
- 小程序端：同一画稿逐帧渲染 → 合成循环 GIF → miniprogram/images/pet/{kind}-s{n}.gif
依赖：pip install cairosvg pillow；用法：python3 tools/gen_pet_art.py
"""
import io, math, os
import cairosvg
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_SVG = os.path.join(ROOT, 'public/pet')
OUT_GIF = os.path.join(ROOT, 'miniprogram/images/pet')
PREVIEW = os.path.join(ROOT, 'tools/preview')

N_FRAMES = 16
FRAME_MS = 130
GIF_SIZE = 200
RENDER_SCALE = 2
GIF_COLORS = 64

PAL = {
    'dog': dict(main='#F6C875', light='#FFE3AC', dark='#E0A24E', line='#B07A3E', cream='#FFF3DC',
                cream_d='#F3DDB4', ear_in='#E89B7C', blush='#F9A8A0', nose='#5B4030',
                patch='#EDAF55', ink='#3D2B1F', fur='#D99A45'),
    'cat': dict(main='#FDF3E3', light='#FFFFFF', dark='#F0D9B8', line='#C49A68', cream='#FFFFFF',
                cream_d='#F7E8CF', ear_in='#F7B7C4', blush='#F9A8A8', nose='#E88098',
                patch='#F9B24E', ink='#4A3728', fur='#E4C491'),
}
ACCENT = dict(bandana='#E8604C', bandana_d='#B24434', collar='#63ADF2', collar_d='#3E7CBF',
              bell='#FFD34D', bell_d='#C9962B', cap='#3FA46A', cap_d='#2E7D4F',
              crown='#FFC93C', crown_d='#D9A02B', gem='#E8604C',
              cape='#8A6BD1', cape_d='#5C3F99', spark='#FFE28A')

STAGE_TRANSFORM = {1: 'translate(10,12) scale(0.90)', 2: 'translate(5,6) scale(0.955)',
                   3: 'translate(0,1) scale(0.985)', 4: ''}


def star4(cx, cy, r, fill):
    k = 0.22 * r
    return (f'<path d="M{cx},{cy - r} Q{cx + k},{cy - k} {cx + r},{cy} Q{cx + k},{cy + k} '
            f'{cx},{cy + r} Q{cx - k},{cy + k} {cx - r},{cy} Q{cx - k},{cy - k} {cx},{cy - r} Z" '
            f'fill="{fill}" stroke="none"/>')


def pose_at(t):
    tail = -8 + 20 * (0.5 + 0.5 * math.sin(4 * math.pi * t))
    sx = 1 + 0.012 * math.sin(2 * math.pi * t)
    sy = 1 - 0.018 * math.sin(2 * math.pi * t)
    blink = 0.1 if 0.86 <= t < 0.96 else 1.0
    if 0.42 <= t < 0.48: ear = -7
    elif 0.48 <= t < 0.54: ear = 4
    else: ear = 0
    bob = -2 * (0.5 - 0.5 * math.cos(2 * math.pi * t))
    spark = 0.25 + 0.75 * (0.5 + 0.5 * math.sin(6 * math.pi * t))
    cape = 3 * math.sin(2 * math.pi * t)
    return dict(tail=tail, sx=sx, sy=sy, blink=blink, ear=ear, bob=bob, spark=spark, cape=cape)


CSS_ANIM = """
.p-breathe{animation:p-br 2.6s ease-in-out infinite}
@keyframes p-br{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,.982)}}
.p-tail{animation:p-tl 1.3s ease-in-out infinite}
@keyframes p-tl{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(12deg)}}
.p-head{animation:p-hd 2.6s ease-in-out infinite}
@keyframes p-hd{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.p-eye{animation:p-bl 3.4s linear infinite}
@keyframes p-bl{0%,90%,100%{transform:scaleY(1)}93%,95%{transform:scaleY(.1)}}
.p-ear{animation:p-er 4.2s ease-in-out infinite}
@keyframes p-er{0%,88%,100%{transform:rotate(0)}91%{transform:rotate(-7deg)}95%{transform:rotate(4deg)}}
.p-spark{animation:p-sp 1.8s ease-in-out infinite}
.p-spark2{animation-delay:.9s}
@keyframes p-sp{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.12)}}
.p-cape{animation:p-cp 2.6s ease-in-out infinite}
@keyframes p-cp{0%,100%{transform:skewX(0deg)}50%{transform:skewX(3deg)}}
"""


def _rand(seed):
    """确定性伪随机 0-1（同一角色每次长得一样，GIF 逐帧不闪烁）"""
    x = math.sin(seed * 127.1 + 311.7) * 43758.5453
    return x - math.floor(x)


def fur_fringe(cx, cy, rx, ry, a0, a1, n, color, seed0, length=4.5):
    """沿椭圆轮廓的短软绒毛：贴轮廓向外的小短线，长度/角度微扰（Joe 偏好：短、柔、不炸）"""
    out = []
    for i in range(n):
        t = a0 + (a1 - a0) * (i + 0.5) / n
        j1, j2 = _rand(seed0 + i), _rand(seed0 + 500 + i)
        x, y = cx + rx * math.cos(t), cy + ry * math.sin(t)
        ang = t + (j1 - 0.5) * 0.55
        ln = length * (0.65 + 0.7 * j2)
        x2, y2 = x + ln * math.cos(ang), y + ln * math.sin(ang)
        xm, ym = x + ln * 0.55 * math.cos(ang + 0.35), y + ln * 0.55 * math.sin(ang + 0.35)
        out.append(f'<path d="M{x:.1f},{y:.1f} Q{xm:.1f},{ym:.1f} {x2:.1f},{y2:.1f}" fill="none" '
                   f'stroke="{color}" stroke-width="2.5" stroke-linecap="round" opacity="0.36"/>')
    return ''.join(out)


def fur_texture(cx, cy, rx, ry, n, color, seed0):
    """毛毡表面细笔触（裁剪在轮廓内使用）：极淡短弧，营造绒面质感"""
    out = []
    for i in range(n):
        t = _rand(seed0 + i) * 2 * math.pi
        r = math.sqrt(_rand(seed0 + 900 + i)) * 0.92
        x, y = cx + rx * r * math.cos(t), cy + ry * r * math.sin(t)
        ang = _rand(seed0 + 1800 + i) * math.pi
        ln = 2.6 + 2.2 * _rand(seed0 + 2700 + i)
        x2, y2 = x + ln * math.cos(ang), y + ln * math.sin(ang)
        out.append(f'<path d="M{x:.1f},{y:.1f} L{x2:.1f},{y2:.1f}" stroke="{color}" '
                   f'stroke-width="1.1" stroke-linecap="round" opacity="0.07"/>')
    return ''.join(out)


def stitch_path(d, color, width=1.7, opacity=0.65):
    """玩偶缝线：虚线描边"""
    return (f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" '
            f'stroke-linecap="round" stroke-dasharray="3.2 2.6" opacity="{opacity}"/>')


def pet_svg(kind, stage, pose=None, animated=False):
    p = pose or dict(tail=2, sx=1, sy=1, blink=1, ear=0, bob=0, spark=1, cape=0)
    C, A = PAL[kind], ACCENT
    cls = (lambda name, origin=None: f'class="{name}"' + (f' style="transform-origin:{origin}"' if origin else '')) if animated else (lambda name, origin=None: '')
    tr = (lambda name: f'transform="{name}"') if not animated else (lambda name: '')
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">']
    # 体积渐变（左上受光 → 主色 → 边缘暗部）+ 眼睛/腮红/配件渐变 + 柔影模糊
    s.append(f'''<defs>
<radialGradient id="bodyG" cx="38%" cy="30%" r="80%">
<stop offset="0%" stop-color="{C['light']}"/><stop offset="55%" stop-color="{C['main']}"/><stop offset="100%" stop-color="{C['dark']}"/>
</radialGradient>
<radialGradient id="creamG" cx="42%" cy="32%" r="80%">
<stop offset="0%" stop-color="#FFFFFF"/><stop offset="70%" stop-color="{C['cream']}"/><stop offset="100%" stop-color="{C['cream_d']}"/>
</radialGradient>
<radialGradient id="eyeG" cx="38%" cy="32%" r="75%">
<stop offset="0%" stop-color="#6B4A33"/><stop offset="55%" stop-color="{C['ink']}"/><stop offset="100%" stop-color="#1E130C"/>
</radialGradient>
<radialGradient id="blushG" cx="50%" cy="50%" r="50%">
<stop offset="0%" stop-color="{C['blush']}" stop-opacity="0.85"/><stop offset="100%" stop-color="{C['blush']}" stop-opacity="0"/>
</radialGradient>
<linearGradient id="accG" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.35"/><stop offset="45%" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="100%" stop-color="#000000" stop-opacity="0.14"/>
</linearGradient>
<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.2"/></filter>
<clipPath id="headClip"><circle cx="100" cy="82" r="44"/></clipPath>
<clipPath id="bodyClip"><ellipse cx="100" cy="140" rx="36" ry="30"/></clipPath>
</defs>''')
    if animated:
        s.append(f'<style>{CSS_ANIM}</style>')
    st_tr = STAGE_TRANSFORM[stage]
    s.append(f'<g transform="{st_tr}">' if st_tr else '<g>')
    s.append('<ellipse cx="100" cy="177" rx="46" ry="8" fill="#3B2B1A" opacity="0.16" filter="url(#soft)"/>')
    if stage == 4:
        s.append(f'<g {cls("p-cape", "100px 150px")} {tr("translate(0,150) skewX(%.2f) translate(0,-150)" % p["cape"])}>'
                 f'<path d="M58,106 Q44,150 62,172 Q100,162 138,172 Q156,150 142,106 Q100,118 58,106 Z" '
                 f'fill="{A["cape"]}" stroke="{A["cape_d"]}" stroke-width="2" stroke-linejoin="round"/>'
                 f'<path d="M58,106 Q44,150 62,172 Q100,162 138,172 Q156,150 142,106 Q100,118 58,106 Z" fill="url(#accG)"/>'
                 + stitch_path('M64,112 Q52,148 66,166 Q100,157 134,166 Q148,148 136,112', '#D9CCFF')
                 + '</g>')
    s.append(f'<g {cls("p-tail", "138px 142px")} {tr("rotate(%.2f 138 142)" % p["tail"])}>')
    if kind == 'dog':
        s.append(fur_fringe(146, 128, 14, 14, -2.6, 1.2, 16, C['fur'], 11, 4)
                 + f'<circle cx="146" cy="128" r="15" fill="url(#bodyG)"/>'
                 f'<circle cx="148" cy="124" r="7" fill="url(#creamG)"/>')
    else:
        s.append(f'<path d="M136,150 Q168,142 162,104" fill="none" stroke="{C["dark"]}" stroke-width="17" stroke-linecap="round" opacity="0.55"/>'
                 f'<path d="M136,150 Q168,142 162,104" fill="none" stroke="{C["main"]}" stroke-width="12.5" stroke-linecap="round"/>'
                 f'<path d="M153,133 L165,127" stroke="{C["patch"]}" stroke-width="5" stroke-linecap="round" opacity="0.85"/>'
                 f'<path d="M156,119 L167,113" stroke="{C["patch"]}" stroke-width="5" stroke-linecap="round" opacity="0.85"/>'
                 f'<circle cx="161" cy="106" r="6.5" fill="url(#creamG)"/>')
    s.append('</g>')
    s.append(f'<g {cls("p-breathe", "100px 170px")} '
             f'{tr("translate(100,170) scale(%.4f,%.4f) translate(-100,-170)" % (p["sx"], p["sy"]))}>')
    # 身体：绒毛边 → 体积渐变 → 毛毡纹理 → 肚皮缝线 → 脚掌
    s.append(fur_fringe(100, 140, 35, 29, 0.15, math.pi - 0.15, 38, C['fur'], 21, 3.1)
             + fur_fringe(70, 146, 16, 16, 0.4, 2.6, 12, C['fur'], 31, 3.6)
             + fur_fringe(130, 146, 16, 16, 0.5, 2.7, 12, C['fur'], 41, 3.6)
             + f'<circle cx="70" cy="146" r="17" fill="url(#bodyG)"/>'
             f'<circle cx="130" cy="146" r="17" fill="url(#bodyG)"/>'
             f'<ellipse cx="100" cy="140" rx="36" ry="30" fill="url(#bodyG)"/>'
             f'<g clip-path="url(#bodyClip)">{fur_texture(100, 140, 36, 30, 45, C["fur"], 51)}</g>'
             f'<ellipse cx="100" cy="147" rx="21" ry="18" fill="url(#creamG)"/>'
             + f'<ellipse cx="100" cy="147" rx="18" ry="15" fill="none" stroke="{C["line"]}" stroke-width="1.5" stroke-dasharray="3.2 2.6" opacity="0.45"/>'
             + f'<ellipse cx="86" cy="146" rx="8" ry="20" fill="url(#bodyG)"/>'
             f'<ellipse cx="114" cy="146" rx="8" ry="20" fill="url(#bodyG)"/>'
             f'<ellipse cx="76" cy="167" rx="12" ry="7" fill="url(#creamG)"/>'
             f'<ellipse cx="124" cy="167" rx="12" ry="7" fill="url(#creamG)"/>'
             f'<ellipse cx="86" cy="165" rx="8.5" ry="5.5" fill="url(#creamG)"/>'
             f'<ellipse cx="114" cy="165" rx="8.5" ry="5.5" fill="url(#creamG)"/>'
             + stitch_path('M72,163 L72,170 M80,163 L80,170 M120,163 L120,170 M128,163 L128,170', C['line'], 1.4, 0.5))
    if stage == 3:
        s.append(f'<path d="M74,118 L126,148" stroke="#A8743C" stroke-width="7" stroke-linecap="round"/>'
                 f'<path d="M74,118 L126,148" stroke="#C98A4B" stroke-width="4.5" stroke-linecap="round"/>'
                 f'<rect x="114" y="142" width="20" height="16" rx="5" fill="#C98A4B"/>'
                 f'<rect x="114" y="142" width="20" height="16" rx="5" fill="url(#accG)"/>'
                 + stitch_path('M117,145 L131,145 L131,155 L117,155 Z', '#8C5A2B', 1.3, 0.7)
                 + f'<circle cx="124" cy="150" r="2.2" fill="{A["bell"]}"/>')
    s.append('</g>')
    s.append(f'<g {cls("p-head")} {tr("translate(0,%.2f)" % p["bob"])}>')
    if kind == 'dog':
        s.append(f'<g {cls("p-ear", "66px 52px")} {tr("rotate(%.2f 66 52)" % p["ear"])}>'
                 + fur_fringe(60, 72, 11, 20, 1.2, 4.4, 14, C['fur'], 61, 3.8)
                 + f'<path d="M64,50 Q46,58 50,84 Q60,94 72,80 Q68,60 64,50 Z" fill="{C["dark"]}"/>'
                 f'<path d="M64,50 Q46,58 50,84 Q60,94 72,80 Q68,60 64,50 Z" fill="url(#accG)"/>'
                 f'<path d="M62,58 Q52,64 55,80 Q61,86 68,76 Q66,64 62,58 Z" fill="{C["ear_in"]}" opacity="0.85"/>'
                 + stitch_path('M62,56 Q52,62 55,79', C['line'], 1.3, 0.45) + '</g>')
        s.append(fur_fringe(140, 72, 11, 20, -1.3, 1.9, 14, C['fur'], 71, 3.8)
                 + f'<path d="M136,50 Q154,58 150,84 Q140,94 128,80 Q132,60 136,50 Z" fill="{C["dark"]}"/>'
                 f'<path d="M136,50 Q154,58 150,84 Q140,94 128,80 Q132,60 136,50 Z" fill="url(#accG)"/>'
                 f'<path d="M138,58 Q148,64 145,80 Q139,86 132,76 Q134,64 138,58 Z" fill="{C["ear_in"]}" opacity="0.85"/>'
                 + stitch_path('M138,56 Q148,62 145,79', C['line'], 1.3, 0.45))
    else:
        s.append(f'<g {cls("p-ear", "64px 52px")} {tr("rotate(%.2f 64 52)" % p["ear"])}>'
                 + fur_fringe(72, 40, 16, 20, 2.4, 4.6, 12, C['fur'], 61, 3.6)
                 + f'<path d="M62,58 L54,16 L92,38 Z" fill="url(#bodyG)" stroke-linejoin="round"/>'
                 f'<path d="M64,50 L58,26 L82,40 Z" fill="{C["ear_in"]}" opacity="0.9"/></g>')
        s.append(fur_fringe(128, 40, 16, 20, -1.5, 0.7, 12, C['fur'], 71, 3.6)
                 + f'<path d="M138,58 L146,16 L108,38 Z" fill="url(#bodyG)" stroke-linejoin="round"/>'
                 f'<path d="M136,50 L142,26 L118,40 Z" fill="{C["ear_in"]}" opacity="0.9"/>')
    # 头：绒毛边 → 体积渐变 → 毛毡纹理 → 顶部缝线 → 高光
    s.append(fur_fringe(100, 82, 43, 43, -math.pi * 0.92, math.pi * 0.08, 56, C['fur'], 81, 3.3)
             + fur_fringe(100, 82, 43, 43, math.pi * 0.12, math.pi * 0.88, 32, C['fur'], 131, 2.9)
             + f'<circle cx="100" cy="82" r="44" fill="url(#bodyG)"/>'
             f'<g clip-path="url(#headClip)">{fur_texture(100, 82, 44, 44, 70, C["fur"], 181)}'
             f'<ellipse cx="82" cy="56" rx="20" ry="12" fill="#FFFFFF" opacity="0.32" filter="url(#soft)"/>'
             f'<ellipse cx="100" cy="122" rx="34" ry="12" fill="{C["dark"]}" opacity="0.16" filter="url(#soft)"/></g>'
             + stitch_path('M100,40 Q97,58 100,72', C['line'], 1.5, 0.4))
    if kind == 'cat':
        s.append(f'<path d="M92,44 L92,55 M100,42 L100,54 M108,44 L108,55" stroke="{C["patch"]}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>')
    if kind == 'dog':
        s.append(f'<ellipse cx="100" cy="98" rx="17" ry="12" fill="url(#creamG)"/>')
    for ex, exo in ((82, -2.4), (118, 2.4)):
        s.append(f'<g {cls("p-eye", f"{ex}px 78px")} {tr("translate(%d,78) scale(1,%.2f) translate(%d,-78)" % (ex, p["blink"], -ex))}>'
                 f'<circle cx="{ex}" cy="78" r="7.4" fill="url(#eyeG)"/>'
                 f'<circle cx="{ex + exo}" cy="75" r="2.6" fill="#FFFFFF"/>'
                 f'<circle cx="{ex - exo * 0.7:.1f}" cy="81.5" r="1.3" fill="#FFFFFF" opacity="0.75"/></g>')
    s.append(f'<ellipse cx="67" cy="92" rx="10" ry="6" fill="url(#blushG)"/>'
             f'<ellipse cx="133" cy="92" rx="10" ry="6" fill="url(#blushG)"/>')
    if kind == 'dog':
        s.append(f'<ellipse cx="100" cy="92" rx="6.4" ry="4.8" fill="{C["nose"]}"/>'
                 f'<ellipse cx="97.8" cy="90.4" rx="2" ry="1.3" fill="#FFFFFF" opacity="0.55"/>'
                 f'<path d="M92,101 Q96,106 100,101 Q104,106 108,101" fill="none" stroke="{C["ink"]}" stroke-width="2.5" stroke-linecap="round"/>')
    else:
        s.append(f'<path d="M95,92 L105,92 L100,99 Z" fill="{C["nose"]}" stroke-linejoin="round"/>'
                 f'<ellipse cx="98" cy="93.6" rx="1.6" ry="1" fill="#FFFFFF" opacity="0.6"/>'
                 f'<path d="M92,103 Q96,108 100,103 Q104,108 108,103" fill="none" stroke="{C["ink"]}" stroke-width="2.5" stroke-linecap="round"/>'
                 f'<path d="M52,88 L30,84 M52,96 L30,98 M148,88 L170,84 M148,96 L170,98" stroke="#D9B98C" stroke-width="2" stroke-linecap="round" opacity="0.8"/>')
    if stage == 1:
        s.append(f'<path d="M76,116 Q100,128 124,116" fill="none" stroke="{A["collar_d"]}" stroke-width="12" stroke-linecap="round"/>'
                 f'<path d="M76,116 Q100,128 124,116" fill="none" stroke="{A["collar"]}" stroke-width="8" stroke-linecap="round"/>'
                 + stitch_path('M79,114 Q100,125 121,114', '#DFF1FF', 1.4, 0.8)
                 + f'<circle cx="100" cy="129" r="5.5" fill="{A["bell"]}" stroke="{A["bell_d"]}" stroke-width="1.6"/>'
                 f'<ellipse cx="98.2" cy="127.2" rx="1.8" ry="1.2" fill="#FFFFFF" opacity="0.7"/>'
                 f'<path d="M97,131 L103,131" stroke="{A["bell_d"]}" stroke-width="1.6" stroke-linecap="round"/>')
    elif stage == 2:
        s.append(f'<path d="M78,114 L122,114 L100,140 Z" fill="{A["bandana"]}" stroke-linejoin="round"/>'
                 f'<path d="M78,114 L122,114 L100,140 Z" fill="url(#accG)"/>'
                 + stitch_path('M83,117 L117,117 L100,135 Z', '#FFD9D2', 1.4, 0.85)
                 + f'<circle cx="79" cy="114" r="4.5" fill="{A["bandana"]}"/>'
                 f'<circle cx="121" cy="114" r="4.5" fill="{A["bandana"]}"/>')
    if stage == 3:
        s.append(f'<ellipse cx="100" cy="58" rx="30" ry="6" fill="#3B2B1A" opacity="0.14" filter="url(#soft)"/>'
                 f'<path d="M70,54 Q74,24 100,24 Q126,24 130,54 Q100,64 70,54 Z" fill="{A["cap"]}" stroke-linejoin="round"/>'
                 f'<path d="M70,54 Q74,24 100,24 Q126,24 130,54 Q100,64 70,54 Z" fill="url(#accG)"/>'
                 + stitch_path('M76,52 Q80,30 100,30 Q120,30 124,52', '#CDEEDB', 1.4, 0.8)
                 + f'<ellipse cx="100" cy="56" rx="32" ry="7" fill="{A["cap_d"]}"/>'
                 f'<circle cx="100" cy="40" r="5.5" fill="{A["bell"]}" stroke="{A["bell_d"]}" stroke-width="1.6"/>'
                 f'<ellipse cx="98.2" cy="38.2" rx="1.8" ry="1.2" fill="#FFFFFF" opacity="0.7"/>')
    elif stage == 4:
        s.append(f'<ellipse cx="100" cy="46" rx="26" ry="5" fill="#3B2B1A" opacity="0.14" filter="url(#soft)"/>'
                 f'<g {tr("rotate(-3 100 30)")}>'
                 f'<path d="M76,42 L74,14 L90,28 L100,10 L110,28 L126,14 L124,42 Q100,52 76,42 Z" '
                 f'fill="{A["crown"]}" stroke-linejoin="round"/>'
                 f'<path d="M76,42 L74,14 L90,28 L100,10 L110,28 L126,14 L124,42 Q100,52 76,42 Z" fill="url(#accG)"/>'
                 + stitch_path('M80,40 Q100,48 120,40', '#FFF3C4', 1.4, 0.9)
                 + f'<circle cx="100" cy="34" r="4.5" fill="{A["gem"]}"/>'
                 f'<ellipse cx="98.6" cy="32.6" rx="1.5" ry="1" fill="#FFFFFF" opacity="0.75"/>'
                 f'<circle cx="82" cy="34" r="2.5" fill="{A["bell"]}"/>'
                 f'<circle cx="118" cy="34" r="2.5" fill="{A["bell"]}"/></g>')
    s.append('</g>')
    if stage == 4:
        if animated:
            s.append(f'<g {cls("p-spark", "42px 64px")}>{star4(42, 64, 9, A["spark"])}</g>')
            s.append(f'<g {cls("p-spark p-spark2", "162px 58px")}>{star4(162, 58, 7, "#FFFFFF")}</g>')
            s.append(f'<g {cls("p-spark", "166px 120px")}>{star4(166, 120, 6, A["spark"])}</g>')
        else:
            s.append(f'<g opacity="%.2f">{star4(42, 64, 9, A["spark"])}</g>' % p['spark'])
            s.append(f'<g opacity="%.2f">{star4(162, 58, 7, "#FFFFFF")}</g>' % min(1, p['spark'] + 0.2))
            s.append(f'<g opacity="%.2f">{star4(166, 120, 6, A["spark"])}</g>' % max(0.15, 1 - p['spark']))
    s.append('</g></svg>')
    return ''.join(s)



def write_outputs():
    os.makedirs(OUT_SVG, exist_ok=True)
    os.makedirs(OUT_GIF, exist_ok=True)
    os.makedirs(PREVIEW, exist_ok=True)
    for kind in ('dog', 'cat'):
        for stage in (1, 2, 3, 4):
            with open(os.path.join(OUT_SVG, f'{kind}-s{stage}.svg'), 'w') as f:
                f.write(pet_svg(kind, stage, animated=True))
    # 小程序静帧 PNG（pages/pet 实际引用，CSS 动效驱动）
    for kind in ('dog', 'cat'):
        for stage in (1, 2, 3, 4):
            svg = pet_svg(kind, stage, animated=False)
            png = cairosvg.svg2png(bytestring=svg.encode(), output_width=240, output_height=240)
            img = Image.open(io.BytesIO(png)).convert('RGBA')
            img.quantize(colors=160, method=Image.FASTOCTREE).save(
                os.path.join(OUT_GIF, f'{kind}-s{stage}.png'), optimize=True)
    total = 0
    for kind in ('dog', 'cat'):
        for stage in (1, 2, 3, 4):
            frames = []
            for i in range(N_FRAMES):
                svg = pet_svg(kind, stage, pose=pose_at(i / N_FRAMES), animated=False)
                png = cairosvg.svg2png(bytestring=svg.encode(), output_width=GIF_SIZE * RENDER_SCALE,
                                       output_height=GIF_SIZE * RENDER_SCALE)
                img = Image.open(io.BytesIO(png)).convert('RGBA').resize((GIF_SIZE, GIF_SIZE), Image.LANCZOS)
                mask = img.getchannel('A').point(lambda v: 255 if v > 110 else 0)
                rgb = Image.new('RGBA', img.size, (255, 0, 255, 255))
                rgb.paste(img, (0, 0), mask)
                frames.append(rgb.convert('RGB'))
            strip = Image.new('RGB', (GIF_SIZE, GIF_SIZE * len(frames)), (255, 255, 255))
            for i, fr in enumerate(frames):
                strip.paste(fr, (0, i * GIF_SIZE))
            gpal = strip.quantize(colors=GIF_COLORS, method=Image.MEDIANCUT)
            magic_idx = min(range(256), key=lambda i: sum(abs(c - m) for c, m in zip(gpal.getpalette()[i * 3:i * 3 + 3], (255, 0, 255))))
            qf = [fr.quantize(palette=gpal, dither=Image.NONE) for fr in frames]
            out = os.path.join(OUT_GIF, f'{kind}-s{stage}.gif')
            qf[0].save(out, save_all=True, append_images=qf[1:], loop=0, duration=FRAME_MS,
                       transparency=magic_idx, disposal=2, optimize=False)
            total += os.path.getsize(out)
    print(f'OK, GIF total {total / 1024:.0f}KB')


if __name__ == '__main__':
    write_outputs()
