'use client'

/**
 * useCategories Hook
 * Custom hook for managing categories state and API interactions
 */

import { useState, useEffect, useCallback } from 'react'
import { categoriesApi } from '@/lib/api'
import type { Category, CreateCategoryInput, UpdateCategoryInput } from '@/types'

// Default categories for new users
const DEFAULT_CATEGORIES: Omit<Category, 'id' | 'userId' | 'createdAt'>[] = [
  { name: 'Work', color: '#3b82f6' },
  { name: 'Personal', color: '#10b981' },
  { name: 'Shopping', color: '#f59e0b' },
  { name: 'Health', color: '#ef4444' },
]

interface UseCategoriesReturn {
  categories: Category[]
  isLoading: boolean
  error: string | null
  fetchCategories: () => Promise<void>
  createCategory: (data: CreateCategoryInput) => Promise<Category | null>
  updateCategory: (id: number, data: UpdateCategoryInput) => Promise<Category | null>
  deleteCategory: (id: number) => Promise<boolean>
  getCategoryById: (id: number) => Category | undefined
}

export function useCategories(): UseCategoriesReturn {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch categories from API
  const fetchCategories = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await categoriesApi.list()
      setCategories(response.categories || [])
    } catch (err) {
      console.error('Failed to fetch categories:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch categories')
      setCategories([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Create a new category
  const createCategory = useCallback(async (data: CreateCategoryInput): Promise<Category | null> => {
    setError(null)

    try {
      const newCategory = await categoriesApi.create(data)
      setCategories((prev) => [...prev, newCategory])
      return newCategory
    } catch (err) {
      console.error('Failed to create category:', err)
      setError(err instanceof Error ? err.message : 'Failed to create category')
      return null
    }
  }, [])

  // Update a category
  const updateCategory = useCallback(async (
    id: number,
    data: UpdateCategoryInput
  ): Promise<Category | null> => {
    setError(null)

    try {
      const updatedCategory = await categoriesApi.update(id, data)
      setCategories((prev) =>
        prev.map((cat) => (cat.id === id ? updatedCategory : cat))
      )
      return updatedCategory
    } catch (err) {
      console.error('Failed to update category:', err)
      setError(err instanceof Error ? err.message : 'Failed to update category')
      return null
    }
  }, [])

  // Delete a category
  const deleteCategory = useCallback(async (id: number): Promise<boolean> => {
    setError(null)

    try {
      await categoriesApi.delete(id)
      setCategories((prev) => prev.filter((cat) => cat.id !== id))
      return true
    } catch (err) {
      console.error('Failed to delete category:', err)
      setError(err instanceof Error ? err.message : 'Failed to delete category')
      return false
    }
  }, [])

  // Get category by ID
  const getCategoryById = useCallback((id: number): Category | undefined => {
    return categories.find((cat) => cat.id === id)
  }, [categories])

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  return {
    categories,
    isLoading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
  }
}
