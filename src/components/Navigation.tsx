export type Tab = 'lights' | 'lightshow' | 'settings'

export interface NavigationProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const tabs: { id: Tab; label: string }[] = [
    { id: 'lights', label: 'Lights' },
    { id: 'lightshow', label: 'Light Show' },
    { id: 'settings', label: 'Settings' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-[#0a0a0f]/90 backdrop-blur-xl safe-bottom">
      <div className="flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex-1 py-4 text-sm font-medium ${
              activeTab === tab.id ? 'text-white' : 'text-white/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  )
}
