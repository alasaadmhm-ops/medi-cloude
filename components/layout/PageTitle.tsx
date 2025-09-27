'use client'

import { useEffect, useState } from 'react'
import { useHeader } from '@/providers/HeaderProvider'

export default function PageTitle() {
    const [mounted, setMounted] = useState(false)
    const { icon: Icon, title } = useHeader()
    
    useEffect(() => {
        setMounted(true)
    }, [])
    
    if (!mounted) {
        return (
            <h1 className="text-lg font-semibold flex items-center gap-2">
                <div className="size-5 bg-muted rounded-md animate-pulse"></div>
                <div className="h-5 w-24 bg-muted rounded animate-pulse"></div>
            </h1>
        )
    }
    
    return (
        <h1 className="text-lg font-semibold flex items-center gap-2">
            {Icon ? <Icon className="h-5 w-5" /> : <div className="size-5 bg-muted rounded-md"></div>}
            <span className='truncate'>{title}</span>
        </h1>
    )
}
