import { useState, useCallback } from 'react'

export interface UseSelectionReturn {
  selectedIds: Set<string>
  isSelecting: boolean
  toggle: (id: string) => void
  selectAll: (ids: string[]) => void
  clear: () => void
}

export function useSelection(): UseSelectionReturn {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const isSelecting = selectedIds.size > 0

  const toggle = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  const selectAll = useCallback((ids: string[]) => {
    setSelectedIds(new Set(ids))
  }, [])

  const clear = useCallback(() => {
    setSelectedIds(new Set())
  }, [])

  return { selectedIds, isSelecting, toggle, selectAll, clear }
}
