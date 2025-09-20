'use client'

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CreateRoleRequest } from '@/types/security'
import { useState, useEffect } from 'react'

interface CreateRoleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onContinue: (role: CreateRoleRequest) => void
}

export function CreateRoleDialog({
  open,
  onOpenChange,
  onContinue
}: CreateRoleDialogProps) {
  const [roleName, setRoleName] = useState('')
  const [roleDisplayName, setRoleDisplayName] = useState('')
  const [roleDescription, setRoleDescription] = useState('')

  useEffect(() => {
    if (open) {
      setRoleName('')
      setRoleDisplayName('')
      setRoleDescription('')
    }
  }, [open])

  const handleCancel = () => {
    onOpenChange(false)
  }

  const formatRoleName = (input: string): string => {
    return input
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z_]/g, '')
      .replace(/^_+|_+$/g, '_')
  }

  const handleRoleNameChange = (value: string) => {
    const formatted = formatRoleName(value)
    setRoleName(formatted)
  }

  const handleContinue = () => {
    const roleData: CreateRoleRequest = {
      name: roleName,
      display_name: roleDisplayName,
      description: roleDescription
    }
    onContinue(roleData)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Role</DialogTitle>
          <DialogDescription>
            Create a new role with specific permissions
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className='mb-1' htmlFor="role-name">Role Name</Label>
            <Input
              id="role-name"
              value={roleName}
              onChange={(e) => handleRoleNameChange(e.target.value)}
              placeholder="e.g., lab_technician"
            />
          </div>
          <div>
            <Label className='mb-1' htmlFor="role-display-name">Display Name</Label>
            <Input
              id="role-display-name"
              value={roleDisplayName}
              onChange={(e) => setRoleDisplayName(e.target.value)}
              placeholder="e.g., Lab Technician"
            />
          </div>
          <div>
            <Label className='mb-1' htmlFor="role-description">Description</Label>
            <Textarea
              id="role-description"
              value={roleDescription}
              onChange={(e) => setRoleDescription(e.target.value)}
              placeholder="Describe the role's responsibilities"
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleContinue}>
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
