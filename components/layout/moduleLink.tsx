import clsx from 'clsx'
import Link from 'next/link'
import React from 'react'

interface ModuleLinkProps {
    icon: React.ElementType,
    label: string,
    active: boolean,
    colspan?: number,
    rowspan?: number,
    href: string,
    description?: string,
    onNavigate?: () => void
}

export default function ModuleLink({ icon: Icon, onNavigate, label, active, colspan = 1, rowspan = 1, href, description }: ModuleLinkProps) {
    return (
        <Link onClick={onNavigate} href={href} className={clsx('block', colspan == 2 ? 'md:col-span-2' : '', rowspan == 2 ? 'md:row-span-2' : 'max-h-36')}>
            <button className={clsx('bg-sidebar-primary relative overflow-hidden rounded-md w-full h-full gap-1 flex flex-col justify-between p-3 cursor-pointer hover:bg-white transition-all duration-300')}>
                <div className='p-2 bg-white h-fit w-fit rounded-sm text-sidebar-primary-foreground'>
                    <Icon className="h-5 w-5 shrink-0" />
                </div>
                <div className='mt-6'>
                    {description && <span className='w-full leading-tight text-xs font-light text-start block text-sidebar-primary-foreground'>{description}</span>}
                    <span className='w-full text-lg tracking-wider text-start block text-sidebar-primary-foreground'>{label}</span>
                </div>
                {/* <Icon className='absolute bottom-0 end-0 scale-200' /> */}
            </button>
        </Link>
    )
}
