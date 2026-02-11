'use client'

/**
 * T018: AuthForm Component
 * Reusable authentication form with mode prop for signin/signup
 * Uses react-hook-form with Zod validation
 */

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2, Mail, Lock, User, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signInSchema, signUpSchema } from '@/lib/schemas'
import { signIn, signUp } from '@/lib/auth-client'

type AuthMode = 'signin' | 'signup'

interface AuthFormProps {
  mode: AuthMode
}

type SignInFormData = z.infer<typeof signInSchema>
type SignUpFormData = z.infer<typeof signUpSchema>

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const isSignUp = mode === 'signup'

  // Use SignUpFormData as base type since it's a superset
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(isSignUp ? signUpSchema : signInSchema) as any,
    defaultValues: {
      email: '',
      password: '',
      name: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (data: SignInFormData | SignUpFormData) => {
    setIsLoading(true)

    try {
      if (isSignUp) {
        const signUpData = data as SignUpFormData
        const result = await signUp.email({
          email: signUpData.email,
          password: signUpData.password,
          name: signUpData.name,
        })

        if (result.error) {
          toast.error(result.error.message || 'Failed to create account')
          return
        }

        toast.success('Account created successfully!')
        router.push('/dashboard')
      } else {
        const signInData = data as SignInFormData
        const result = await signIn.email({
          email: signInData.email,
          password: signInData.password,
        })

        if (result.error) {
          toast.error(result.error.message || 'Invalid credentials')
          return
        }

        toast.success('Welcome back!')
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Auth error:', error)
      toast.error('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Name Field (Sign Up Only) */}
      {isSignUp && (
        <div className="space-y-2">
          <Label
            htmlFor="name"
            className="text-sm font-medium text-foreground"
          >
            Full Name
          </Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="name"
              type="text"
              placeholder="John Doe"
              className={cn(
                'pl-10 h-11 bg-muted/50 border-border focus:border-indigo-500 focus:ring-indigo-500 rounded-lg transition-all',
                errors.name && 'border-destructive focus:border-destructive focus:ring-destructive'
              )}
              {...register('name')}
              disabled={isLoading}
            />
          </div>
          {errors.name && (
            <p className="text-sm text-destructive bg-destructive/10 px-3 py-1.5 rounded-md">
              {errors.name.message}
            </p>
          )}
        </div>
      )}

      {/* Email Field */}
      <div className="space-y-2">
        <Label
          htmlFor="email"
          className="text-sm font-medium text-foreground"
        >
          Email Address
        </Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            className={cn(
              'pl-10 h-11 bg-muted/50 border-border focus:border-indigo-500 focus:ring-indigo-500 rounded-lg transition-all',
              errors.email && 'border-destructive focus:border-destructive focus:ring-destructive'
            )}
            {...register('email')}
            disabled={isLoading}
          />
        </div>
        {errors.email && (
          <p className="text-sm text-destructive bg-destructive/10 px-3 py-1.5 rounded-md">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password Field */}
      <div className="space-y-2">
        <Label
          htmlFor="password"
          className="text-sm font-medium text-foreground"
        >
          Password
        </Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            className={cn(
              'pl-10 pr-10 h-11 bg-muted/50 border-border focus:border-indigo-500 focus:ring-indigo-500 rounded-lg transition-all',
              errors.password && 'border-destructive focus:border-destructive focus:ring-destructive'
            )}
            {...register('password')}
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-sm text-destructive bg-destructive/10 px-3 py-1.5 rounded-md">
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Confirm Password Field (Sign Up Only) */}
      {isSignUp && (
        <div className="space-y-2">
          <Label
            htmlFor="confirmPassword"
            className="text-sm font-medium text-foreground"
          >
            Confirm Password
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm your password"
              className={cn(
                'pl-10 pr-10 h-11 bg-muted/50 border-border focus:border-indigo-500 focus:ring-indigo-500 rounded-lg transition-all',
                errors.confirmPassword && 'border-destructive focus:border-destructive focus:ring-destructive'
              )}
              {...register('confirmPassword')}
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-sm text-destructive bg-destructive/10 px-3 py-1.5 rounded-md">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
      )}

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:shadow-indigo-500/40"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            {isSignUp ? 'Creating Account...' : 'Signing In...'}
          </>
        ) : (
          isSignUp ? 'Create Account' : 'Sign In'
        )}
      </Button>

      {/* Mode Switch Link */}
      <div className="text-center pt-2">
        <p className="text-sm text-muted-foreground">
          {isSignUp ? (
            <>
              Already have an account?{' '}
              <Link
                href="/signin"
                className="font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
              >
                Sign in
              </Link>
            </>
          ) : (
            <>
              Don&apos;t have an account?{' '}
              <Link
                href="/signup"
                className="font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
              >
                Sign up
              </Link>
            </>
          )}
        </p>
      </div>
    </form>
  )
}
