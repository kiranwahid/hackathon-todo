'use client'

/**
 * Due Date Picker Component
 * Simple date input with visual styling for task due dates
 */

import { useState } from 'react'
import { format, isToday, isTomorrow, isPast, differenceInDays } from 'date-fns'
import { CalendarDays, Clock, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface DueDatePickerProps {
  value?: string
  onChange: (date: string | undefined) => void
  className?: string
}

export function DueDatePicker({ value, onChange, className }: DueDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleClear = () => {
    onChange(undefined)
    setIsOpen(false)
  }

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value
    onChange(date ? new Date(date).toISOString() : undefined)
  }

  const currentDate = value ? new Date(value) : undefined

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            'justify-start text-left font-normal',
            !value && 'text-muted-foreground',
            className
          )}
        >
          <CalendarDays className="mr-2 h-4 w-4" />
          {value ? (
            <DueDateDisplay date={currentDate!} />
          ) : (
            'Set due date'
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-4" align="start">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Due Date</Label>
            <Input
              type="date"
              value={value ? format(new Date(value), 'yyyy-MM-dd') : ''}
              onChange={handleDateChange}
              className="w-full"
            />
          </div>
          <div className="flex justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              disabled={!value}
            >
              Clear
            </Button>
            <Button
              size="sm"
              onClick={() => setIsOpen(false)}
            >
              Done
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

// Component to display due date with smart formatting
export function DueDateDisplay({
  date,
  showIcon = false,
  className,
}: {
  date: Date
  showIcon?: boolean
  className?: string
}) {
  const isOverdue = isPast(date) && !isToday(date)
  const daysDiff = differenceInDays(date, new Date())

  let displayText = format(date, 'MMM d')
  let variant: 'default' | 'warning' | 'danger' = 'default'

  if (isToday(date)) {
    displayText = 'Today'
    variant = 'warning'
  } else if (isTomorrow(date)) {
    displayText = 'Tomorrow'
    variant = 'warning'
  } else if (isOverdue) {
    displayText = `${Math.abs(daysDiff)} days overdue`
    variant = 'danger'
  } else if (daysDiff <= 7) {
    displayText = format(date, 'EEEE')
  }

  const colorClasses = {
    default: 'text-muted-foreground',
    warning: 'text-amber-600 dark:text-amber-400',
    danger: 'text-red-600 dark:text-red-400',
  }

  const Icon = isOverdue ? AlertCircle : Clock

  return (
    <span className={cn('inline-flex items-center gap-1', colorClasses[variant], className)}>
      {showIcon && <Icon className="h-3.5 w-3.5" />}
      <span>{displayText}</span>
    </span>
  )
}

// Badge version for task cards
export function DueDateBadge({
  date,
  className,
}: {
  date: Date
  className?: string
}) {
  const isOverdue = isPast(date) && !isToday(date)
  const isDueToday = isToday(date)
  const isDueTomorrow = isTomorrow(date)

  let bgColor = 'bg-muted'
  let textColor = 'text-muted-foreground'
  let borderColor = 'border-transparent'

  if (isOverdue) {
    bgColor = 'bg-red-100 dark:bg-red-900/30'
    textColor = 'text-red-700 dark:text-red-300'
    borderColor = 'border-red-200 dark:border-red-800'
  } else if (isDueToday) {
    bgColor = 'bg-amber-100 dark:bg-amber-900/30'
    textColor = 'text-amber-700 dark:text-amber-300'
    borderColor = 'border-amber-200 dark:border-amber-800'
  } else if (isDueTomorrow) {
    bgColor = 'bg-orange-100 dark:bg-orange-900/30'
    textColor = 'text-orange-700 dark:text-orange-300'
    borderColor = 'border-orange-200 dark:border-orange-800'
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border',
        bgColor,
        textColor,
        borderColor,
        className
      )}
    >
      <CalendarDays className="h-3 w-3" />
      <DueDateDisplay date={date} />
    </span>
  )
}
