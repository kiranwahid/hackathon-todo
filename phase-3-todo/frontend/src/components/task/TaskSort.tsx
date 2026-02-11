'use client'

/**
 * T036: TaskSort Component
 * Sort dropdown and direction toggle for task sorting
 *
 * Features:
 * - Dropdown using Select from shadcn/ui
 * - Options: Date Created, Title, Last Updated
 * - Direction toggle (asc/desc)
 * - Props: sortField, sortDirection, onChange
 */

import { ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SORT_OPTIONS } from '@/lib/constants'
import type { SortField, SortDirection } from '@/types'

interface TaskSortProps {
  /** Current sort field */
  sortField: SortField
  /** Current sort direction */
  sortDirection: SortDirection
  /** Callback when sort field changes */
  onFieldChange: (field: SortField) => void
  /** Callback when sort direction changes */
  onDirectionChange: (direction: SortDirection) => void
  /** Additional CSS classes */
  className?: string
}

export function TaskSort({
  sortField,
  sortDirection,
  onFieldChange,
  onDirectionChange,
  className,
}: TaskSortProps) {
  const toggleDirection = () => {
    onDirectionChange(sortDirection === 'asc' ? 'desc' : 'asc')
  }

  const DirectionIcon = sortDirection === 'asc' ? ArrowUp : ArrowDown

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Sort field dropdown */}
      <Select
        value={sortField}
        onValueChange={(value) => onFieldChange(value as SortField)}
      >
        <SelectTrigger
          className={cn(
            'w-[160px] rounded-lg',
            'border-border/50 bg-background',
            'focus:ring-indigo-500/50'
          )}
        >
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="Sort by" />
          </div>
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Direction toggle button */}
      <Button
        variant="outline"
        size="icon"
        onClick={toggleDirection}
        className={cn(
          'rounded-lg shrink-0',
          'border-border/50',
          'hover:bg-muted',
          'focus:ring-indigo-500/50'
        )}
        aria-label={`Sort ${sortDirection === 'asc' ? 'ascending' : 'descending'}`}
        title={sortDirection === 'asc' ? 'Ascending' : 'Descending'}
      >
        <DirectionIcon
          className={cn(
            'h-4 w-4 text-muted-foreground',
            'transition-transform duration-200'
          )}
        />
      </Button>
    </div>
  )
}

export default TaskSort
