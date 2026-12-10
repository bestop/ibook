'use client'

/**
 * 左侧导航栏（Task 39 网页版布局改版，参考家长提供的 App 布局截图）
 * 桌面端（≥lg）固定在左侧：用户卡 + 模块导航 + 底部萌宠装饰，白字、
 * 激活项浅色圆角胶囊，与截图同构；窄屏不渲染（底部标签栏接管，移动端习惯不变）。
 * Task 50：底色换为雾霾蓝渐变（学习手账换装：奶油白 × 雾霾蓝 × 浅杏黄）——
 * 蓝色沉静专注、与奶油纸底冷暖相衬，白字可读性达标；金色保留为奖励色。
 * 菜单只挂真实板块：参考图中的「AI学习助手」暂无独立板块、「智能复习」已内含在
 * 智能错题本（SRS 复习计划）中，均不放假入口。
 */
import { GRADE_LABELS } from '@/components/game/textbook-picker'
import { useGame } from '@/lib/game'
import PetAvatar from '@/components/game/pet-avatar'
import type { PetKind } from '@/lib/pet'
import { sfx } from '@/lib/sound'

export type SideNavKey =
  | 'home'
  | 'map'
  | 'wrongbook'
  | 'variant'
  | 'kmap'
  | 'analytics'
  | 'achievements'
  | 'rewards'
  | 'pet'
  | 'settings'

interface SideNavProps {
  active: string
  onNavigate: (key: SideNavKey) => void
  wrongCount: number
  user: { avatar: string; nickname: string } | null
  onOpenAccount: () => void
  petKind: PetKind | null
  petStage: number | null
}

const MENU: { key: SideNavKey; emoji: string; label: string }[] = [
  { key: 'home', emoji: '🏠', label: '学习首页' },
  { key: 'map', emoji: '🏰', label: '同步学习' },
  { key: 'wrongbook', emoji: '🎯', label: '智能错题本' },
  { key: 'variant', emoji: '🔬', label: '举一反三' },
  { key: 'kmap', emoji: '🗺️', label: '知识地图' },
  { key: 'analytics', emoji: '📊', label: '学情分析' },
  { key: 'achievements', emoji: '🏅', label: '成就墙' },
  { key: 'rewards', emoji: '🎁', label: '礼物屋' },
  { key: 'pet', emoji: '🐾', label: '我的宠物' },
  { key: 'settings', emoji: '⚙️', label: '偏好设置' },
]

export default function SideNav({ active, onNavigate, wrongCount, user, onOpenAccount, petKind, petStage }: SideNavProps) {
  const textbook = useGame((s) => s.textbook)
  const gradeLabel = GRADE_LABELS[textbook.gradeNum] ?? `${textbook.gradeNum}年级`

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-gradient-to-b from-[#93AFC9] via-[#6E90AE] to-[#54789A] text-white shadow-xl lg:flex">
      {/* 手账内页点阵肌理（与奶油纸底同构的细节） */}
      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.12]" style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1.6px)', backgroundSize: '26px 26px' }} />
      {/* 用户卡（点击打开账号与云端同步） */}
      <button
        onClick={() => {
          sfx.click()
          onOpenAccount()
        }}
        className="mx-3 mt-4 mb-1 flex items-center gap-2.5 rounded-2xl bg-white/10 p-3 text-left ring-1 ring-white/15 transition-colors hover:bg-white/15"
        title="账号与云端同步"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-2xl">
          {user?.avatar ?? '🧒'}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-black leading-tight">
            {user?.nickname ?? '小冒险家'}
          </span>
          <span className="mt-1 inline-flex items-center rounded-full bg-white px-2 py-0.5 text-[11px] font-black text-mist-800">
            {gradeLabel} ▾
          </span>
        </span>
      </button>

      {/* 模块导航 */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {MENU.map((item) => {
          const isActive = active === item.key
          return (
            <button
              key={item.key}
              onClick={() => {
                sfx.click()
                onNavigate(item.key)
              }}
              className={`relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-black transition-colors ${
                isActive
                  ? 'bg-white/20 text-white ring-1 ring-white/25'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="w-6 text-center text-lg leading-none">{item.emoji}</span>
              <span className="min-w-0 flex-1 text-left">{item.label}</span>
              {item.key === 'wrongbook' && wrongCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-coral-500 px-1.5 text-[10px] font-black leading-none text-white ring-2 ring-white/30">
                  {wrongCount > 99 ? '99+' : wrongCount}
                </span>
              )}
              {isActive && <span className="absolute right-2 h-1.5 w-1.5 rounded-full bg-white" />}
            </button>
          )
        })}
      </nav>

      {/* 底部萌宠装饰（未领养时显示爪印） */}
      <div className="pointer-events-none flex select-none justify-center pb-4 pt-2">
        {petKind && petStage ? (
          <div className="drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]">
            <PetAvatar kind={petKind} stage={petStage} size={88} />
          </div>
        ) : (
          <img
            src="/illus/study-journal.webp"
            alt=""
            width={96}
            height={96}
            draggable={false}
            className="h-24 w-24 rounded-3xl bg-white/90 p-1.5 shadow-[0_8px_18px_rgba(0,0,0,0.18)]"
          />
        )}
      </div>
    </aside>
  )
}
