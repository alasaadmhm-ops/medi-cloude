'use client'

import { useFormik } from 'formik'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuthStore } from '@/providers/AuthProvider'
import { loginSchema } from '@/lib/schema'
import Link from 'next/link'

export default function DoctorLoginPage() {
  const router = useRouter()
  const login = useAuthStore(state => state.doctorLogin)
  const isLoading = useAuthStore(state => state.isLoading)
  const error = useAuthStore(state => state.error)

  const formik = useFormik({
    initialValues: {
      email: '',
      password: ''
    },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      const result = await login(values)
      if (result.success) {
        router.push('/dashboard')
      }
    },
    validateOnChange: false,
    validateOnBlur: false
  })

  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader >
          <CardTitle>Doctor Sign In</CardTitle>
          <CardDescription>
            Enter your credentials to access your doctor account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formik.values.email}
                onBlur={async (e) => {
                  formik.setFieldTouched('email', true)
                  await formik.validateField('email')
                }}
                onChange={formik.handleChange}
                disabled={isLoading}
                className={formik.errors.email ? 'border-red-500' : ''}
              />
              {formik.errors.email && (
                <p className="text-sm text-red-500">{formik.errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  name="password"
                  value={formik.values.password}
                  onBlur={async (e) => {
                    formik.setFieldTouched('password', true)
                    await formik.validateField('password')
                  }}
                  onChange={formik.handleChange}
                  disabled={isLoading}
                  className={formik.errors.password ? 'border-red-500 pr-10' : 'pr-10'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-500" />
                  )}
                </button>
              </div>
              {formik.errors.password && (
                <p className="text-sm text-red-500">{formik.errors.password}</p>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
          <Link href='/auth/login' className='block w-full'>
            <Button
              type="button"
              variant='outline'
              className="w-full mt-2"
              disabled={isLoading}
            >
              Sign In as Receptionist
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
