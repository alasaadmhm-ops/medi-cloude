'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, User, DollarSign, Calendar, FileText, Settings, Plus, Link, Unlink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'

import { staffRepository } from '@/lib/repositories'
import { Staff } from '@/types'

import StaffGeneralInfo from '@/components/hr/staff/StaffGeneralInfo'
import StaffSalaryInfo from '@/components/hr/staff/StaffSalaryInfo'
import StaffPayrollList from '@/components/hr/staff/StaffPayrollList'
import StaffLeavesList from '@/components/hr/staff/StaffLeavesList'
import StaffLinkUserDialog from '@/components/hr/StaffLinkUserDialog'

export default function StaffDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const staffId = parseInt(params.staffId as string)

  const [staff, setStaff] = useState<Staff | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('general')
  const [linkDialogOpen, setLinkDialogOpen] = useState(false)

  
  const loadStaffData = async () => {
    try {
      setLoading(true)
      const staffData = await staffRepository.getStaffById(staffId)
      setStaff(staffData)
    } catch (error: any) {
      toast.error('Failed to load staff details')
      console.error('Error loading staff:', error)
    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    loadStaffData()
  }, [staffId, loadStaffData])

  const handleRefresh = () => {
    loadStaffData()
  }

  const handleLinkUser = () => {
    setLinkDialogOpen(true)
  }

  const handleLinkSuccess = () => {
    loadStaffData()
    setLinkDialogOpen(false)
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!staff) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <h3 className="text-lg font-medium">Staff not found</h3>
              <p className="text-muted-foreground">The staff member you're looking for doesn't exist.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{staff.first_name} {staff.last_name}</h1>
          <p className="text-muted-foreground">
            <span className='me-1'>
              {staff.job_title}
            </span>
            <Badge variant={staff.active_status ? 'default' : 'secondary'}>
              {staff.active_status ? 'Active' : 'Inactive'}
            </Badge>
            {staff.user_id && (
              <Badge variant="outline" className="ml-2">
                User Linked
              </Badge>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleLinkUser}
            className="flex items-center gap-2"
          >
            {staff.user_id ? (
              <>
                <Unlink className="h-4 w-4" />
                Manage User Link
              </>
            ) : (
              <>
                <Link className="h-4 w-4" />
                Link User
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="general">
            <User className="h-4 w-4" />
            General Info
          </TabsTrigger>
          <TabsTrigger value="salary">
            <DollarSign className="h-4 w-4" />
            Salary & Payroll
          </TabsTrigger>
          <TabsTrigger value="leaves">
            <Calendar className="h-4 w-4" />
            Leaves
          </TabsTrigger>
          <TabsTrigger value="documents">
            <FileText className="h-4 w-4" />
            Documents
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-0">
          <StaffGeneralInfo staff={staff} onUpdate={handleRefresh} />
        </TabsContent>

        <TabsContent value="salary" className="mt-0">
          <div className="space-y-4">
            <StaffSalaryInfo staffId={staffId} />
            <StaffPayrollList staffId={staffId} />
          </div>
        </TabsContent>

        <TabsContent value="leaves" className="mt-0">
          <StaffLeavesList staffId={staffId} />
        </TabsContent>

        <TabsContent value="documents" className="mt-0">
          <div className="text-center py-12">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Documents & Certificates</h3>
            <p className="text-muted-foreground">Document management will be implemented here.</p>
          </div>
        </TabsContent>
      </Tabs>

      <StaffLinkUserDialog
        open={linkDialogOpen}
        onOpenChange={setLinkDialogOpen}
        staff={staff}
        onSuccess={handleLinkSuccess}
      />
    </div>
  )
}
