import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '童学冒险岛 · 管理后台',
  robots: { index: false, follow: false },
}

// 独立布局：管理后台不继承游戏页样式，仅基础容器
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f6f7f9] text-gray-900">{children}</div>
}
