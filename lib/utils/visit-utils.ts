export const getAvailableStatusTransitions = (currentStatus: string): string[] => {
  switch (currentStatus) {
    case 'scheduled':
      return ['in_progress', 'cancelled']
    case 'in_progress':
      return ['completed', 'cancelled']
    case 'completed':
    case 'cancelled':
      return []
    default:
      return []
  }
}

export const canUpdateStatus = (status: string): boolean => {
  return getAvailableStatusTransitions(status).length > 0
}

export const getStatusDisplayName = (status: string): string => {
  switch (status) {
    case 'in_progress':
      return 'In Progress'
    case 'completed':
      return 'Completed'
    case 'cancelled':
      return 'Cancelled'
    case 'scheduled':
      return 'Scheduled'
    default:
      return status
  }
}

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800'
    case 'in_progress':
      return 'bg-yellow-100 text-yellow-800'
    case 'cancelled':
      return 'bg-red-100 text-red-800'
    case 'scheduled':
      return 'bg-blue-100 text-blue-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}
