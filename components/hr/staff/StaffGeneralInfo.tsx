'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, Mail, Phone, MapPin, User, Briefcase, Hash, Heart } from 'lucide-react'
import { Staff } from '@/types'

interface StaffGeneralInfoProps {
  staff: Staff
  onUpdate: () => void
}

export default function StaffGeneralInfo({ staff, onUpdate }: StaffGeneralInfoProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getGenderLabel = (gender: string) => {
    return gender === 'M' ? 'Male' : gender === 'F' ? 'Female' : gender
  }

  const getMaritalStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  return (
    <div className="space-y-4">
      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Personal Information
          </CardTitle>
          <CardDescription>
            Basic personal details and demographics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Full Name</label>
              <p className="text-sm">{staff.first_name} {staff.last_name}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Age</label>
              <p className="text-sm">{staff.age} years old</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Gender</label>
              <p className="text-sm">{getGenderLabel(staff.gender)}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Marital Status</label>
              <p className="text-sm">{getMaritalStatusLabel(staff.marital_status)}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Hash className="h-3 w-3" />
                National ID
              </label>
              <p className="text-sm font-mono">{staff.national_id}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Contact Information
          </CardTitle>
          <CardDescription>
            How to reach this staff member
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Mail className="h-3 w-3" />
                Email Address
              </label>
              <p className="text-sm">{staff.email}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Phone className="h-3 w-3" />
                Phone Number
              </label>
              <p className="text-sm">{staff.phone}</p>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                Address
              </label>
              <p className="text-sm">{staff.address}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Employment Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Employment Details
          </CardTitle>
          <CardDescription>
            Job-related information and employment status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Job Title</label>
              <p className="text-sm font-medium">{staff.job_title}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Join Date
              </label>
              <p className="text-sm">{formatDate(staff.join_date)}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Employment Status</label>
              <div>
                <Badge variant={staff.active_status ? 'default' : 'secondary'}>
                  {staff.active_status ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Annual Leave Balance</label>
              <p className="text-sm">{staff.annual_leave_balance} days</p>
            </div>
            {staff.user_id && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Linked User ID</label>
                <p className="text-sm font-mono">#{staff.user_id}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* System Information */}
      {(staff.created_at || staff.updated_at) && (
        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
            <CardDescription>
              Record creation and modification details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {staff.created_at && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Created At</label>
                  <p className="text-sm">{formatDate(staff.created_at)}</p>
                </div>
              )}
              {staff.updated_at && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
                  <p className="text-sm">{formatDate(staff.updated_at)}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
