import { Badge } from '@/components/ui/badge'
import { XCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import React from 'react'

export default function RejectedBadge() {
    const t = useTranslations('hr.status')
    return (
        <Badge variant="destructive" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            {t('rejected')}
        </Badge>
    )
}
