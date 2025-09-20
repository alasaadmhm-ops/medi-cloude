import { Badge } from '@/components/ui/badge'
import { AlertCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import React from 'react'

export default function PendingBadge() {
    const t = useTranslations('hr.status')
    return (
        <Badge variant="secondary" className="flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {t('pending')}
        </Badge>
    )
}
