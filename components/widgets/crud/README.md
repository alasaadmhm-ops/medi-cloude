# CRUD Component

A comprehensive CRUD (Create, Read, Update, Delete) component for managing data with forms, tables, pagination, and translations.

## Features

- ✅ **Data Table with Actions** - View, edit, delete operations
- ✅ **Modal Forms** - Create and edit forms in modal dialogs
- ✅ **Pagination** - Built-in pagination support
- ✅ **Translation Support** - Uses next-intl for internationalization
- ✅ **Custom Field Types** - Support for various field types and custom components
- ✅ **Form Validation** - Yup schema validation
- ✅ **Loading States** - Loading indicators for better UX
- ✅ **Delete Confirmation** - Safe delete operations with confirmation dialogs

## Basic Usage

```tsx
import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'

const schema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  age: yup.number().min(0, 'Age must be positive').required('Age is required'),
  isActive: yup.boolean(),
})

const fieldConfigs = [
  {
    name: 'name',
    label: 'Full Name',
    type: 'text' as const,
    placeholder: 'Enter full name',
    required: true,
  },
  {
    name: 'email',
    label: 'Email Address',
    type: 'text' as const,
    placeholder: 'Enter email address',
    required: true,
  },
  {
    name: 'age',
    label: 'Age',
    type: 'number' as const,
    placeholder: 'Enter age',
    min: 0,
    max: 120,
    required: true,
  },
  {
    name: 'isActive',
    label: 'Active Status',
    type: 'boolean' as const,
    description: 'Enable or disable user access',
  },
]

function UsersPage() {
  return (
    <CRUD
      resourceEndpoint="/api/users"
      schema={schema}
      fieldConfigs={fieldConfigs}
      title="Users Management"
      createButtonText="Add New User"
      hasPagination={true}
    />
  )
}
```

## Custom Field Types

### Patient Select Example
```tsx
const fieldConfigs = [
  {
    name: 'patientId',
    label: 'Select Patient',
    type: 'patient-select' as const,
    placeholder: 'Choose a patient',
    required: true,
  },
  // ... other fields
]
```

### Select Field Example
```tsx
const fieldConfigs = [
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    options: [
      { label: 'Active', value: 'active' },
      { label: 'Inactive', value: 'inactive' },
      { label: 'Pending', value: 'pending' },
    ],
    placeholder: 'Select status',
    required: true,
  },
]
```

### Textarea Example
```tsx
const fieldConfigs = [
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter description',
    rows: 4,
  },
]
```

## Custom Table Columns

```tsx
import { ColumnDef } from '@tanstack/react-table'

const customColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ getValue }) => {
      return new Date(getValue() as string).toLocaleDateString()
    },
  },
]

<CRUD
  resourceEndpoint="/api/users"
  schema={schema}
  fieldConfigs={fieldConfigs}
  tableColumns={customColumns}
  title="Users"
/>
```

## Invoice with Patient Select Example

```tsx
import * as yup from 'yup'

const invoiceSchema = yup.object({
  patientId: yup.string().required('Patient is required'),
  amount: yup.number().min(0, 'Amount must be positive').required('Amount is required'),
  description: yup.string().required('Description is required'),
  dueDate: yup.date().required('Due date is required'),
  status: yup.string().oneOf(['pending', 'paid', 'overdue']).required('Status is required'),
})

const invoiceFieldConfigs = [
  {
    name: 'patientId',
    label: 'Patient',
    type: 'patient-select' as const,
    placeholder: 'Select a patient',
    required: true,
  },
  {
    name: 'amount',
    label: 'Amount',
    type: 'number' as const,
    placeholder: 'Enter amount',
    min: 0,
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter invoice description',
    rows: 3,
    required: true,
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    options: [
      { label: 'Pending', value: 'pending' },
      { label: 'Paid', value: 'paid' },
      { label: 'Overdue', value: 'overdue' },
    ],
    required: true,
  },
]

function InvoicesPage() {
  return (
    <CRUD
      resourceEndpoint="/api/invoices"
      schema={invoiceSchema}
      fieldConfigs={invoiceFieldConfigs}
      title="Invoices Management"
      createButtonText="Create Invoice"
    />
  )
}
```

## Field Types

- **text** - Text input field
- **number** - Number input field with min/max support
- **boolean** - Checkbox field with optional description
- **textarea** - Textarea for longer text with configurable rows
- **select** - Dropdown select with options
- **patient-select** - Custom patient selector component

## API Requirements

The CRUD component expects your API endpoints to follow these patterns:

- **GET** `/api/resource` - List items (with pagination support)
- **POST** `/api/resource` - Create new item
- **PUT** `/api/resource/:id` - Update existing item
- **DELETE** `/api/resource/:id` - Delete item

### Pagination Response Format
```json
{
  "data": [...],
  "total": 100
}
```

## Translation Keys

Add these keys to your translation files:

```json
{
  "crud": {
    "title": "Data Management",
    "description": "Manage your data with create, read, update, and delete operations",
    "create_new": "Create New",
    "create_item": "Create Item",
    "edit_item": "Edit Item",
    "delete_confirmation": "Are you sure?",
    "delete_description": "This action cannot be undone. This will permanently delete the item."
  },
  "common": {
    "actions": "Actions",
    "cancel": "Cancel",
    "create": "Create",
    "update": "Update",
    "delete": "Delete",
    "edit": "Edit",
    "save": "Save",
    "saving": "Saving...",
    "loading": "Loading...",
    "no_results": "No results found"
  },
  "pagination": {
    "showing": "Showing",
    "of": "of",
    "results": "results"
  }
}
```
