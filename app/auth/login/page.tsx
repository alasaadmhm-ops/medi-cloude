'use client'

import { useFormik } from 'formik'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Eye, EyeOff, Loader2, Target, Mountain, Eye as EyeIcon, Globe } from 'lucide-react'
import Image from 'next/image'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useAuthStore } from '@/providers/AuthProvider'
import { loginSchema } from '@/lib/schema'
import { LocaleSwitcher } from '@/components/layout/LocaleSwitch'

export default function LoginPage() {
  const router = useRouter()
  const login = useAuthStore(state => state.login)
  const isLoading = useAuthStore(state => state.isLoading)
  const error = useAuthStore(state => state.error)
  const t = useTranslations('auth.login')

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

  const handleLocaleChange = (locale: string) => {
    document.cookie = `locale=${locale}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Main Content */}
      <div className="flex min-h-screen">
        {/* Left Side - Login Section */}
        <div className="flex-1 flex items-center justify-center flex-col p-8">
          {/* <LocaleSwitcher /> */}
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <Image
                src="/logo/logo-horizontal-light-bg.png"
                alt="MediCloud Logo"
                width={200}
                height={60}
                className="object-contain mx-auto mb-4"
              />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('title')}</h1>
              <p className="text-gray-600">{t('subtitle')}</p>
            </div>

            <form onSubmit={formik.handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  {t('email')}
                </Label>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  placeholder={t('email_placeholder')}
                  value={formik.values.email}
                  onBlur={async (e) => {
                    formik.setFieldTouched('email', true)
                    await formik.validateField('email')
                  }}
                  onChange={formik.handleChange}
                  disabled={isLoading}
                  className={`h-12 ${formik.errors.email ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formik.errors.email && (
                  <p className="text-sm text-red-500">{formik.errors.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                  {t('password')}
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t('password_placeholder')}
                    name="password"
                    value={formik.values.password}
                    onBlur={async (e) => {
                      formik.setFieldTouched('password', true)
                      await formik.validateField('password')
                    }}
                    onChange={formik.handleChange}
                    disabled={isLoading}
                    className={`h-12 pr-10 ${formik.errors.password ? 'border-red-500' : 'border-gray-300'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2"
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-500" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-500" />
                    )}
                  </button>
                </div>
                {formik.errors.password && (
                  <p className="text-sm text-red-500">{formik.errors.password}</p>
                )}
              </div>

              {error && (
                <div className="p-4 rounded-lg bg-red-50 border border-red-200">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {t('logging_in')}
                  </>
                ) : (
                  t('login_button')
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Right Side - Values Section */}
        <div className="flex-1 bg-white flex flex-col items-center justify-center p-8">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Target className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('our_values')}</h2>
              <p className="text-gray-600">{t('our_values_subtitle')}</p>
            </div>

            <div className="space-y-4">
              {[
                t('values.teamwork'),
                t('values.respect'),
                t('values.up_to_standards'),
                t('values.social_responsibility'),
                t('values.truth')
              ].map((value, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  <span className="text-gray-700 font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
            {/* Vision Section */}
            <div className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-lg">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <EyeIcon className="h-5 w-5 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">{t('our_vision')}</h3>
              </div>
              <p className="text-gray-700 font-medium">{t('vision_text')}</p>
            </div>

            {/* Mission Section */}
            <div className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-lg">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Mountain className="h-5 w-5 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">{t('our_mission')}</h3>
              </div>
              <p className="text-gray-700 font-medium">{t('mission_text')}</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
