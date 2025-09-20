'use client'

import React, { useCallback, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Home, Users, Calendar, Menu, User as UserIcon, Globe, CircleX, Database, Loader2, UserCheck, Shield, Lock, FlaskConical, FileText } from 'lucide-react'
import clsx from 'clsx'
import ModuleLink from '@/components/layout/moduleLink'
import { useTranslations } from 'next-intl'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useAuthStore } from '@/providers/AuthProvider'
import { UserPermission, UserRole } from '@/types'
import { useRolePermissions } from '@/hooks/use-role-permissions'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const [collapsed, setCollapsed] = useState(true)

    return (
        <div className="flex h-screen overflow-hidden w-full">
            <Sidebar onNavigate={() => { setCollapsed(true); }} collapsed={collapsed} onToggleSidebar={() => setCollapsed(true)} />
            <div className="flex flex-1 flex-col w-full">
                <Header onToggleSidebar={() => setCollapsed(false)} collapsed={collapsed} />
                <main className="flex-1 overflow-y-auto p-6 w-full">
                    {children}
                </main>
            </div>
        </div>
    )
}

type NavItem = {
    label: string
    description: string
    href: string
    icon: React.ElementType
    colspan?: number
    rowspan?: number
    canAccess?: boolean
}

function Sidebar({
    collapsed,
    onToggleSidebar,
    onNavigate,
}: {
    collapsed: boolean
    onToggleSidebar: () => void
    onNavigate: (label: { label: string, icon: React.ElementType }) => void
}) {
    const t = useTranslations('sidebar');
    const hasRole = useAuthStore(state => state.hasRole);
    const { canAccessRoleManagement, canAccessPatients, canViewLabOrders, canAccessDoctors, canAccessBackOffice, canAccessUsers, canAccessHRManagement, canAccessTreatmentPlans } = useRolePermissions();

    const navItems: NavItem[] = [
        { label: t('dashboard'), description: t('dashboard_description'), href: '/dashboard', icon: Home },
        { label: t('patients'), description: t('patients_description'), href: '/dashboard/patients', icon: Users, canAccess: canAccessPatients() },
        { label: t('doctors'), description: t('doctors_description'), href: '/dashboard/doctors', icon: Users, canAccess: canAccessDoctors() },
        { label: 'My Leaves', description: 'Manage your leaves', href: '/dashboard/my-leaves', icon: Calendar },
        { label: 'HR Management', description: 'Manage staff, vacations, and payroll', href: '/dashboard/hr', icon: UserCheck, rowspan: 2, canAccess: canAccessHRManagement() },
        { label: t('data'), description: t('data_description'), href: '/dashboard/data', icon: Database, colspan: 2, canAccess: canAccessBackOffice() },
        { label: 'Security', description: 'Manage roles and permissions', href: '/dashboard/security', icon: Lock, canAccess: canAccessRoleManagement() },
        { label: 'Users', description: 'Manage users', href: '/dashboard/users', icon: Users, canAccess: canAccessUsers() },
        { label: 'Lab', description: 'Manage lab items, categories and orders', href: '/dashboard/lab', icon: FlaskConical, canAccess: canViewLabOrders() },
        { label: 'Treatment Plans', description: 'Manage patient treatment plans', href: '/dashboard/treatment-plans', icon: FileText, canAccess: canAccessTreatmentPlans() },
        // { label: t('calendar'), description: t('calendar_description'), href: '/dashboard/calendar', icon: Calendar },
        // { label: t('materials'), description: t('materials_description'), href: '/dashboard/materials', icon: FileIcon },
        // { label: t('laser'), description: t('laser_description'), href: '/dashboard/Laser', icon: Zap },
        // { label: t('skin_care'), description: t('skin_care_description'), href: '/dashboard/skin-care', icon: Droplet },
        // { label: t('rooms'), description: t('rooms_description'), href: '/dashboard/rooms', icon: Building },
        // { label: t('offers'), description: t('offers_description'), href: '/dashboard/offers', icon: Tag },
        // { label: t('payments'), description: t('payments_description'), rowspan: 2, href: '/dashboard/payments', icon: CreditCard },
        // { label: t('whatsapp'), description: t('whatsapp_description'), colspan: 2, href: '/dashboard/whatsapp', icon: MessageCircle },
        // { label: t('reports'), description: t('reports_description'), href: '/dashboard/reports', icon: BarChart },
        // { label: t('admins'), description: t('admins_description'), href: '/dashboard/admins', icon: UserCog },
        // { label: t('settings'), description: t('settings_description'), href: '/dashboard/settings', icon: Settings },
    ];

    const pathname = usePathname()

    return (
        <div className={
            clsx('fixed top-0 start-0 w-full h-screen overflow-hidden z-50 px-4 py-[0.85rem] duration-700 transition-all ease-in-out', collapsed ? 'bg-black/0 pointer-events-none' : 'bg-black/20 backdrop-blur-lg opacity-100')
        }>
            <aside
                className={clsx(
                    'bg-sidebar relative overflow-hidden rounded-lg text-sidebar-foreground transition-all duration-700 ease-in-out',
                    collapsed ? 'w-9 h-9' : 'w-full h-full'
                )}
            >
                <div className='w-full absolute top-0 start-0 z-50'>
                    <button
                        onClick={onToggleSidebar}
                        className="rounded-md p-2"
                    >
                        {collapsed ? <Menu className="h-5 w-5" /> : <CircleX className="h-5 w-5" />}
                    </button>
                </div>
                <div className={clsx('absolute w-[calc(100vw-2rem)] h-[calc(100vh-2rem)] flex flex-col top-0 start-0 py-8', collapsed ? 'hidden' : 'block')}>
                    <nav className="max-w-5xl w-full auto-rows-[9rem] mx-auto grid gap-3 grid-cols-1 md:grid-cols-5 flex-1 px-3 py-6 overflow-y-auto scrollbar">
                        {navItems.filter(({ canAccess }) => canAccess || typeof canAccess === 'undefined').map(({ label, href, icon: Icon, colspan = 1, rowspan = 1, description }) => {
                            const active = pathname === href
                            return (
                                <ModuleLink key={href} onNavigate={() => onNavigate({ label, icon: Icon })} href={href} rowspan={rowspan} colspan={colspan} icon={Icon} label={label} description={description} active={active} />
                            )
                        })}
                    </nav>
                </div>
            </aside>
        </div>
    )
}

function LocaleSwitcher() {
    const router = useRouter();

    const handleLocaleChange = (locale: string) => {
        document.cookie = `locale=${locale}; path=/; max-age=31536000; SameSite=Lax`;
        router.refresh();
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="rounded-md p-2 hover:bg-muted">
                    <Globe className="h-5 w-5" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem onClick={() => handleLocaleChange('en')}>
                    <Globe className="h-5 w-5" />
                    <span>English</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleLocaleChange('ar')}>
                    <Globe className="h-5 w-5" />
                    <span>العربية</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleLocaleChange('sv')}>
                    <Globe className="h-5 w-5" />
                    <span>Svenska</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

function Header({
    onToggleSidebar,
    collapsed,
}: {
    onToggleSidebar: () => void
    collapsed: boolean
}) {
    const pathname = usePathname()
    const [Icon, setIcon] = useState<React.ElementType>(Home)
    const [title, setTitle] = useState((() => {
        const slug = pathname?.split('/').filter(Boolean).pop() ?? 'dashboard'
        return slug.charAt(0).toUpperCase() + slug.slice(1)
    })())
    const user = useAuthStore(state => state.user)
    const logout = useAuthStore(state => state.logout)
    const getRoles = useAuthStore(state => state.getRoles)
    const roles = getRoles()
    const router = useRouter()
    const [loggingOut, setLoggingOut] = useState(false)
    const handleLogout = useCallback(async () => {
        setLoggingOut(true)
        await logout();
        router.push('/auth/login');
        setLoggingOut(false)
    }, [logout, router])
    const t = useTranslations('roles')
    return (
        <header className="flex h-16 items-center justify-between gap-4 border-b border-border bg-background px-4">
            <button
                onClick={onToggleSidebar}
                className="rounded-md p-2 hover:bg-muted"
            >
                {!collapsed ? <CircleX className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <h1 className="text-lg font-semibold flex items-center gap-2">
                {Icon && <Icon className="h-5 w-5" />}
                {title}
            </h1>
            <div className="ms-auto flex items-center gap-2">
                <LocaleSwitcher />
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="rounded-md p-2 hover:bg-muted">
                            {user ? (
                                <span className="flex items-center gap-2">
                                    {user.avatar ? (
                                        <img src={user.avatar} alt={user.name} className="w-6 h-6 rounded-full" />
                                    ) : (
                                        <UserIcon className="h-5 w-5" />
                                    )}
                                    <span className="hidden md:inline text-sm font-medium">{user.name}</span>
                                </span>
                            ) : (
                                <UserIcon className="h-5 w-5" />
                            )}
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <div className='p-2 w-2xs flex gap-1 flex-wrap'>
                            {roles.map((role) => (
                                <span key={role} className='text-xs px-3 py-1 rounded-full border border-border'>
                                    {t(role)}
                                </span>
                            ))}
                        </div>
                        <DropdownMenuItem onClick={handleLogout} disabled={loggingOut}>
                            {loggingOut ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Logout'}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    )
}
