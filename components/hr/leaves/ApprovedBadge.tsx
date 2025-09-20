import { Badge } from '@/components/ui/badge'
import { CheckCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import React from 'react'

export default function ApprovedBadge() {
    const t = useTranslations('hr.status')
    return (
        <Badge variant="default" className="flex items-center gap-1">
            <CheckCircle className="h-3 w-3" />
            {t('approved')}
          </Badge>
    )
}
