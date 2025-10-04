export const getAvailableStatusTransitions = (currentStatus: string): string[] => {
  switch (currentStatus) {
    case 'scheduled':
      return ['in_progress', 'cancelled', 'no_answer']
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
    case 'no_answer':
      return 'No Answer'
    case 'no_show':
      return 'No Show'
    default:
      return status
  }
}

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'scheduled':
      return 'bg-blue-100 text-blue-800'
    case 'confirmed':
      return 'bg-green-100 text-green-800'
    case 'in_progress':
      return 'bg-yellow-100 text-yellow-800'
    case 'completed':
      return 'bg-emerald-100 text-emerald-800'
    case 'cancelled':
      return 'bg-red-100 text-red-800'
    case 'no_show':
      return 'bg-orange-100 text-orange-800'
    case 'no_answer':
      return 'bg-purple-100 text-purple-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export const getAppointmentBlockColor = (status: string) => {
  switch (status) {
    case 'scheduled':
      return 'bg-orange-500/30 border border-orange-600 hover:bg-orange-500/40'
    case 'confirmed': // approved
      return 'bg-blue-500/30 border border-blue-600 hover:bg-blue-500/40'
    case 'in_progress': // in-progress
      return 'bg-yellow-500/30 border border-yellow-600 hover:bg-yellow-500/40'
    case 'completed': // completed
      return 'bg-emerald-500/30 border border-emerald-600 hover:bg-emerald-500/40'
    case 'cancelled': // cancelled
      return 'bg-red-500/30 border border-red-600 hover:bg-red-500/40'
    case 'no_show':
      return 'bg-gray-500/30 border border-gray-600 hover:bg-gray-500/40'
    case 'no_answer':
      return 'bg-purple-500/30 border border-purple-600 hover:bg-purple-500/40'
    default:
      return 'bg-gray-500/30 border border-gray-600 hover:bg-gray-500/40'
  }
}

