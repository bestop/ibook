'use client'

/**
 * 偏好设置页（Task 39 网页版布局改版，参考家长提供的 App 布局截图中的「偏好设置」菜单）
 * 把顶栏已有的音效开关、使用指南、账号与云端同步、教材切换收纳成独立设置页，
 * 全部复用现有能力，不新增任何后端功能；窄屏同样可达（顶栏功能不变，二者共用同一状态）。
 */
import TextbookPicker from '@/components/game/textbook-picker'
import IconChip from '@/components/game/icon-chip'
import { Button } from '@/components/ui/button'

interface SettingsViewProps {
  soundOn: boolean
  onToggleSound: () => void
  onOpenGuide: () => void
  onOpenAccount: () => void
}

export default function SettingsView({ soundOn, onToggleSound, onOpenGuide, onOpenAccount }: SettingsViewProps) {
  return (
    <div className="mx-auto w-full max-w-5xl px-3 pb-28 pt-4 sm:px-5 lg:px-6">
      {/* 页头（与截图「图标 + 标题 + 副标题」页头同构） */}
      <div className="mb-4 flex items-center gap-3 rounded-3xl border-2 border-[#E3EAF3] bg-white/90 p-4 dl-shadow-lift">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sage-50 text-2xl">⚙️</span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-black text-[#3E4A5C]">偏好设置</h2>
          <p className="mt-0.5 text-xs font-bold text-gray-500">教材、音效和账号，都从这里调整</p>
        </div>
      </div>

      <div className="space-y-3">
        {/* 学习内容：教材切换（全局状态，与顶栏/首页筛选药丸共用） */}
        <section className="rounded-3xl border-2 border-[#E3EAF3] bg-white/90 p-4 dl-shadow-lift">
          <p className="flex items-center gap-2 text-sm font-black text-[#3E4A5C]">
            <IconChip tone="sky" size="sm">📚</IconChip> 学习内容
          </p>
          <p className="mt-1 text-xs font-bold text-gray-500">切换年级、册别和版本，科目岛会跟着变化</p>
          <div className="mt-3">
            <TextbookPicker />
          </div>
        </section>

        {/* 音效 */}
        <section className="flex items-center justify-between gap-3 rounded-3xl border-2 border-[#E3EAF3] bg-white/90 p-4 dl-shadow-lift">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-black text-[#3E4A5C]">
              <IconChip tone="violet" size="sm">🔊</IconChip> 答题音效
            </p>
            <p className="mt-1 text-xs font-bold text-gray-500">{soundOn ? '当前开启：答对、金币和庆祝都有声音' : '当前关闭：安静学习不打扰'}</p>
          </div>
          <button
            onClick={onToggleSound}
            role="switch"
            aria-checked={soundOn}
            aria-label="音效开关"
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${soundOn ? 'bg-[#6B8DAB]' : 'bg-gray-300'}`}
          >
            <span
              className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${soundOn ? 'left-7' : 'left-1'}`}
            />
          </button>
        </section>

        {/* 家长：使用指南 */}
        <section className="flex items-center justify-between gap-3 rounded-3xl border-2 border-[#E3EAF3] bg-white/90 p-4 dl-shadow-lift">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-black text-[#3E4A5C]">
              <IconChip tone="amber" size="sm">👨‍👩‍👧</IconChip> 家长指南
            </p>
            <p className="mt-1 text-xs font-bold text-gray-500">每天玩多久、奖励怎么用，看这一篇就够了</p>
          </div>
          <Button
            onClick={onOpenGuide}
            className="shrink-0 rounded-2xl bg-apricot-400 px-4 py-2 text-sm font-black text-white shadow-[0_4px_0_0_rgba(125,85,39,0.4)] hover:bg-apricot-500"
          >
            打开指南
          </Button>
        </section>

        {/* 账号与云端同步 */}
        <section className="flex items-center justify-between gap-3 rounded-3xl border-2 border-[#E3EAF3] bg-white/90 p-4 dl-shadow-lift">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-black text-[#3E4A5C]">
              <IconChip tone="green" size="sm">👤</IconChip> 账号与云端同步
            </p>
            <p className="mt-1 text-xs font-bold text-gray-500">登录后进度云端保存，网页与小程序同一账号互通</p>
          </div>
          <Button
            onClick={onOpenAccount}
            className="shrink-0 rounded-2xl bg-[#6B8DAB] px-4 py-2 text-sm font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]"
          >
            前往管理
          </Button>
        </section>
      </div>
    </div>
  )
}
