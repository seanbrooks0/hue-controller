import type { ReactNode } from 'react'

export interface LightGridProps {
  children: ReactNode
}

export function LightGrid({ children }: LightGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 px-4 pb-24 pt-4 md:grid-cols-3 lg:grid-cols-4">
      {children}
    </div>
  )
}
