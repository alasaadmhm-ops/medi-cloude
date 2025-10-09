import React from 'react'
import { useStaffLeaves } from '@/hooks/use-staff-leaves'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useTranslations } from 'next-intl'

export default function LeaveBalance() {
    const { leaveBalance, loadingBalance, refreshLeaveBalance } = useStaffLeaves()
    const t = useTranslations('hr.my_leaves.balance')
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {loadingBalance ? (
                Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="animate-pulse">
                        <CardHeader className="pb-2">
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
                            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                        </CardContent>
                    </Card>
                ))
            ) : leaveBalance ? (
                <>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {t('annual_leave')}
                            </CardTitle>
                            <CardDescription>
                                Paid Leave
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm font-semibold">
                                    <span>{t('remaining')}:</span>
                                    <span className={leaveBalance.annual_leave_balance > 0 ? 'text-green-600' : 'text-red-600'}>
                                        {leaveBalance.annual_leave_balance} days
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm text-muted-foreground">
                                    <span>{t('used')}:</span>
                                    <span>
                                        {leaveBalance.used_annual_leave || 0} days
                                    </span>
                                </div>
                                <Progress
                                    value={Math.min((Math.max(leaveBalance.annual_leave_balance - leaveBalance.used_annual_leave, 0) / leaveBalance.annual_leave_balance) * 100, 100)}
                                    className="mt-2"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {t('sick_leave')}
                            </CardTitle>
                            <CardDescription>
                                Medical Leave
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm font-semibold">
                                    <span>{t('remaining')}:</span>
                                    <span className={leaveBalance.sick_leave_balance > 0 ? 'text-green-600' : 'text-red-600'}>
                                        {leaveBalance.sick_leave_balance} days
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm text-muted-foreground">
                                    <span>{t('used')}:</span>
                                    <span>
                                        {leaveBalance.used_sick_leave || 0} days
                                    </span>
                                </div>
                                <Progress
                                    value={Math.min((Math.max(leaveBalance.sick_leave_balance - leaveBalance.used_sick_leave, 0) / leaveBalance.sick_leave_balance) * 100, 100)}
                                    className="mt-2"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {t('personal_leave')}
                            </CardTitle>
                            <CardDescription>
                                Personal Time
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm font-semibold">
                                    <span>{t('remaining')}:</span>
                                    <span className={leaveBalance.personal_leave_balance > 0 ? 'text-green-600' : 'text-red-600'}>
                                        {leaveBalance.personal_leave_balance} days
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm text-muted-foreground">
                                    <span>{t('used')}:</span>
                                    <span>
                                        {leaveBalance.used_personal_leave || 0} days
                                    </span>
                                </div>
                                <Progress
                                    value={Math.min((Math.max(leaveBalance.personal_leave_balance - leaveBalance.used_personal_leave, 0) / leaveBalance.personal_leave_balance) * 100, 100)}
                                    className="mt-2"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </>
            ) : (
                <Card className="col-span-full">
                    <CardContent className="pt-6">
                        <div className="text-center text-muted-foreground">
                            <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                            <p>{t('no_balance')}</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
