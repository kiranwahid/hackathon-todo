'use client'

/**
 * Category Badge Component
 * Displays task category with custom color
 */

import { cn } from '@/lib/utils'
import { Tag } from 'lucide-react'
import type { Category } from '@/types'

interface CategoryBadgeProps {
  category: Category
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  className?: string
}

const sizeConfig = {
  sm: 'px-1.5 py-0.5 text-xs',
  md: 'px-2 py-1 text-xs',
  lg: 'px-2.5 py-1.5 text-sm',
}

export function CategoryBadge({
  category,
  size = 'md',
  showIcon = false,
  className,
}: CategoryBadgeProps) {
  // Generate light background from category color
  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium border',
        sizeConfig[size],
        className
      )}
      style={{
        backgroundColor: hexToRgba(category.color, 0.15),
        borderColor: hexToRgba(category.color, 0.3),
        color: category.color,
      }}
    >
      {showIcon && <Tag className="h-3 w-3" />}
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: category.color }}
      />
      {category.name}
    </span>
  )
}

// Simple category indicator (just dot)
export function CategoryDot({
  color,
  name,
  className,
}: {
  color: string
  name?: string
  className?: string
}) {
  return (
    <span
      className={cn('inline-block h-2.5 w-2.5 rounded-full', className)}
      style={{ backgroundColor: color }}
      title={name}
    />
  )
}
