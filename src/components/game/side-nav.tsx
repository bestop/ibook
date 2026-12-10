'use client'

/**
 * 左侧导航栏（Task 39 网页版布局改版，参考家长提供的 App 布局截图）
 * 桌面端（≥lg）固定在左侧：用户卡 + 模块导航 + 底部萌宠装饰；
 * 窄屏不渲染（底部标签栏接管，移动端习惯不变）。
 * Task 50 参考图对齐（期末冲刺小书桌）：侧栏与内容区同为近白底色——
 * 侧栏用极浅雾霾蓝白（#F3F7FC），与右侧奶油白画布同亮度族，
 * 深墨字 + 浅蓝激活药丸（#D6E6FD），差异只由白卡与细描边表达，
 * 消除「左侧导航与右侧底色差异较大」的割裂感。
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
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-[#E4EBF4] bg-[#F3F7FC] text-[#3E4A5C] lg:flex">
      {/* 品牌区（参考图同构：学习帽 + 站名） */}
      <div className="mx-3 mt-4 mb-2 flex items-center gap-2.5 rounded-2xl bg-white px-3 py-2.5 shadow-[0_2px_10px_rgba(74,60,42,0.05)] ring-1 ring-[#E8EEF6]">
        <span className="text-2xl leading-none">🎓</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-black leading-tight text-[#2E3A4E]">童学冒险岛</p>
          <p className="truncate text-[11px] font-bold text-[#8A96A8]">一至六年级 · 语数英闯关</p>
        </div>
      </div>

      {/* 用户卡（点击打开账号与云端同步） */}
      <button
        onClick={() => {
          sfx.click()
          onOpenAccount()
        }}
        className="mx-3 mb-2 flex items-center gap-2.5 rounded-2xl bg-white/80 p-2.5 text-left ring-1 ring-[#E8EEF6] transition-colors hover:bg-white"
        title="账号与云端同步"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDF1EE] text-xl">
          {user?.avatar ?? '🧒'}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-black leading-tight text-[#2E3A4E]">
            {user?.nickname ?? '小冒险家'}
          </span>
          <span className="mt-1 inline-flex items-center rounded-full bg-[#D6E6FD] px-2 py-0.5 text-[11px] font-black text-[#33567E]">
            {gradeLabel} ▾
          </span>
        </span>
      </button>

      {/* 模块导航（参考图同构：浅蓝激活药丸 + 深墨字） */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-1.5">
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
                  ? 'bg-[#D6E6FD] text-[#28456E] shadow-[0_2px_8px_rgba(107,141,171,0.18)]'
                  : 'text-[#4E5A6E] hover:bg-white hover:text-[#2E3A4E]'
              }`}
            >
              <span className="w-6 text-center text-lg leading-none">{item.emoji}</span>
              <span className="min-w-0 flex-1 text-left">{item.label}</span>
              {item.key === 'wrongbook' && wrongCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-coral-500 px-1.5 text-[10px] font-black leading-none text-white ring-2 ring-[#D6E6FD]">
                  {wrongCount > 99 ? '99+' : wrongCount}
                </span>
              )}
              {isActive && <span className="absolute right-2 h-1.5 w-1.5 rounded-full bg-[#6B8DAB]" />}
            </button>
          )
        })}
      </nav>

      {/* 底部萌宠装饰（未领养时显示手账插画，参考图小熊看书同位） */}
      <div className="pointer-events-none flex select-none justify-center pb-4 pt-2">
        {petKind && petStage ? (
          <div className="drop-shadow-[0_6px_10px_rgba(74,60,42,0.18)]">
            <PetAvatar kind={petKind} stage={petStage} size={88} />
          </div>
        ) : (
          <img
            src="/illus/study-journal.webp"
            alt=""
            width={96}
            height={96}
            draggable={false}
            className="h-24 w-24 rounded-3xl bg-white p-1.5 shadow-[0_8px_18px_rgba(74,60,42,0.10)] ring-1 ring-[#E8EEF6]"
          />
        )}
      </div>
    </aside>
  )
}
