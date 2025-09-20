'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import RoleSelect from '@/components/form/roleSelect'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { CreateRoleDialog } from '@/components/security/CreateRoleDialog'
import { SecurityPageSkeleton } from '@/components/security/SecurityPageSkeleton'
import { securityRepository } from '@/lib/repositories'
import { Role, Permission, PermissionModule, CreateRoleRequest } from '@/types/security'
import { useRolePermissions } from '@/hooks/use-role-permissions'
import { toast } from 'sonner'

// Group permissions by module
const groupPermissionsByModule = (permissions: Permission[]): PermissionModule[] => {
  const modules: { [key: string]: Permission[] } = {}

  permissions.forEach(permission => {
    const module = permission.name.split('.')[0]
    if (!modules[module]) {
      modules[module] = []
    }
    modules[module].push(permission)
  })

  return Object.entries(modules).map(([module, perms]) => ({
    module,
    permissions: perms
  }))
}

// Get module display name
const getModuleDisplayName = (module: string): string => {
  const moduleNames: { [key: string]: string } = {
    'user': 'User Management',
    'role': 'Role Management',
    'permission': 'Permission Management',
    'auth': 'Authentication',
    'users': 'Users',
    'patients': 'Patients',
    'doctors': 'Doctors',
    'appointments': 'Appointments',
    'visits': 'Visits',
    'procedures': 'Procedures',
    'documents': 'Documents',
    'backoffice': 'Backoffice',
    'billing': 'Billing',
    'system': 'System',
    'manage': 'Management'
  }

  return moduleNames[module] || module.charAt(0).toUpperCase() + module.slice(1)
}

export default function SecurityPage() {
  const { canCreateRole, canUpdateRole, canDeleteRole, canReadPermission, canAccessRoleManagement } = useRolePermissions()

  // Check if user has permission to access this page
  if (!canAccessRoleManagement()) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
            <p className="text-muted-foreground">You don't have permission to access this page.</p>
          </div>
        </div>
      </div>
    )
  }

  const [roles, setRoles] = useState<Role[]>([])
  const [permissionModules, setPermissionModules] = useState<PermissionModule[]>([])
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [selectedPermissions, setSelectedPermissions] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Dialog states
  const [createRoleDialog, setCreateRoleDialog] = useState(false)
  const [deleteRoleDialog, setDeleteRoleDialog] = useState(false)

  // Load initial data
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [rolesResponse, permissionsResponse] = await Promise.all([
        securityRepository.getRoles(),
        securityRepository.getPermissions()
      ])

      setRoles(rolesResponse || [])
      setPermissionModules(groupPermissionsByModule(permissionsResponse as Permission[] || []))
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleRoleSelect = async (roleId: string) => {
    if (roleId === 'new' || roleId === '' || roleId === '__none__') {
      setSelectedRole(null)
      setSelectedPermissions(new Set())
      return
    }

    try {
      const roleIdNum = parseInt(roleId)
      const role = roles.find(r => r.id === roleIdNum)
      if (role) {
        setSelectedRole(role)

        // Load role permissions
        const permissionsResponse = await securityRepository.getRolePermissions(roleIdNum)
        const rolePermissions = new Set(permissionsResponse.map(p => p.id))
        setSelectedPermissions(rolePermissions)
      }
    } catch (error) {
      console.error('Error loading role permissions:', error)
      toast.error('Failed to load role permissions')
    }
  }

  const handlePermissionToggle = (permissionId: number) => {
    const newSelected = new Set(selectedPermissions)
    if (newSelected.has(permissionId)) {
      newSelected.delete(permissionId)
    } else {
      newSelected.add(permissionId)
    }
    setSelectedPermissions(newSelected)
  }

  const handleModuleSelectAll = (module: PermissionModule) => {
    const modulePermissionIds = module.permissions.map(p => p.id)
    const allSelected = modulePermissionIds.every(id => selectedPermissions.has(id))
    
    const newSelected = new Set(selectedPermissions)
    
    if (allSelected) {
      // Deselect all permissions in this module
      modulePermissionIds.forEach(id => newSelected.delete(id))
    } else {
      // Select all permissions in this module
      modulePermissionIds.forEach(id => newSelected.add(id))
    }
    
    setSelectedPermissions(newSelected)
  }

  const isModuleAllSelected = (module: PermissionModule): boolean => {
    const modulePermissionIds = module.permissions.map(p => p.id)
    return modulePermissionIds.length > 0 && modulePermissionIds.every(id => selectedPermissions.has(id))
  }

  const isModulePartiallySelected = (module: PermissionModule): boolean => {
    const modulePermissionIds = module.permissions.map(p => p.id)
    const selectedCount = modulePermissionIds.filter(id => selectedPermissions.has(id)).length
    return selectedCount > 0 && selectedCount < modulePermissionIds.length
  }

  const handleSaveRole = async () => {
    if (!selectedRole) {
      toast.error('Please select a role or create a new one')
      return
    }

    try {
      setSaving(true)

      if (selectedRole) {
        // Update existing role
        await securityRepository.updateRole(selectedRole.id, {
          display_name: selectedRole.display_name,
          description: selectedRole.description,
        })
        await securityRepository.assignPermissionsToRole(selectedRole.id, Array.from(selectedPermissions))
        await loadData()
        toast.success('Role updated successfully')
      }

      // Reload data
      await loadData()
      setSelectedRole(null)
      setSelectedPermissions(new Set())
    } catch (error) {
      console.error('Error saving role:', error)
      toast.error('Failed to save role')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteRole = async () => {
    if (!selectedRole) return

    try {
      await securityRepository.deleteRole(selectedRole.id)
      toast.success('Role deleted successfully')
      setDeleteRoleDialog(false)
      setSelectedRole(null)
      setSelectedPermissions(new Set())
      await loadData()
    } catch (error) {
      console.error('Error deleting role:', error)
      toast.error('Failed to delete role')
    }
  }

  const handleCreateNewRole = () => {
    setSelectedRole(null)
    setSelectedPermissions(new Set())
    setCreateRoleDialog(true)
  }

  const handleContinueCreateRole = async (role: CreateRoleRequest) => {
    await securityRepository.createRole(role)
    await loadData()
    toast.success('Role created successfully')
    setCreateRoleDialog(false)
  }

  if (loading) {
    return <SecurityPageSkeleton />
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Role Management</h1>
          <p className="text-muted-foreground">
            <span className='me-1'>
              Select or manage roles
            </span>
            <Badge variant="secondary">
              {roles.length} roles
            </Badge>
          </p>
        </div>
      </div>

      <div className="w-full flex gap-2">
        {/* Left Side - Role Management */}
        <div className="w-sm h-full sticky top-0 flex-shrink-0">
          <Card>
            <CardHeader>
              <CardTitle>Role Management</CardTitle>
              <CardDescription>Select or manage roles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="role-select" className='mb-1'>Select Role</Label>
                <RoleSelect
                  value={selectedRole?.id.toString() || ''}
                  onChange={handleRoleSelect}
                  placeholder="Select a role"
                  className="w-full"
                  onAddRole={handleCreateNewRole}
                  disabled={!canCreateRole() || !canUpdateRole()}
                />
              </div>

              {selectedRole && (
                <>
                  <div>
                    <Label className='mb-1'>Role Name</Label>
                    <Input value={selectedRole.name} disabled />
                  </div>
                  <div>
                    <Label className='mb-1'>Display Name</Label>
                    <Input
                      value={selectedRole.display_name}
                      onChange={(e) => setSelectedRole({ ...selectedRole, display_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label className='mb-1'>Description</Label>
                    <Textarea
                      value={selectedRole.description || ''}
                      onChange={(e) => setSelectedRole({ ...selectedRole, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                </>
              )}

              {selectedRole && canDeleteRole() && (
                <AlertDialog open={deleteRoleDialog} onOpenChange={setDeleteRoleDialog}>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      Delete Role
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Role</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete the role "{selectedRole.display_name}"?
                        This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteRole} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Side - Permissions */}
        <div className='flex-1 min-w-0 space-y-2'>
          {permissionModules.length === 0 ? (
            <div>
              <Card>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No permissions available</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            permissionModules.map((module) => (
              <div key={module.module}>
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">
                        <span className='me-1'>
                          {getModuleDisplayName(module.module)}
                        </span>
                      </h3>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`module-${module.module}`}
                          checked={isModuleAllSelected(module)}
                          onCheckedChange={() => handleModuleSelectAll(module)}
                          disabled={!selectedRole && !createRoleDialog}
                          className='inline'
                        />
                        <Label
                          htmlFor={`module-${module.module}`}
                          className="text-sm font-medium cursor-pointer"
                        >
                          Select All
                        </Label>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {module.permissions.map((permission) => (
                        <div key={permission.id} className="flex items-center gap-2">
                          <Checkbox
                            id={`permission-${permission.id}`}
                            checked={selectedPermissions.has(permission.id)}
                            onCheckedChange={() => handlePermissionToggle(permission.id)}
                            disabled={!selectedRole && !createRoleDialog}
                          />
                          <Label
                            htmlFor={`permission-${permission.id}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {permission.display_name}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))
          )}

          <div className="flex justify-end mt-4">
            <Button
              onClick={handleSaveRole}
              disabled={saving || (!selectedRole && !createRoleDialog)}
              className="min-w-[120px]"
            >
              {saving ? 'Saving...' : selectedRole ? 'Update Role' : 'Create Role'}
            </Button>
          </div>
        </div>
      </div>

      {/* Create Role Dialog */}
      <CreateRoleDialog
        open={createRoleDialog}
        onOpenChange={setCreateRoleDialog}
        onContinue={handleContinueCreateRole}
      />
    </div>
  )
}
