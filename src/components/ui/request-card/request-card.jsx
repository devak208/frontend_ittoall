import { Button } from "../button"
import { StatusBadge } from "../status-badge"
import { 
  ShieldIcon, 
  SmartphoneIcon, 
  ClockIcon, 
  CheckIcon, 
  XIcon 
} from "../icons"

export function RequestCard({ request, onApprove, onReject, showPendingActions = true }) {
  const handleApprove = () => onApprove?.(request)
  const handleReject = () => onReject?.(request)

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-200">
      {/* Header Section */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-yellow-50 rounded-xl flex items-center justify-center border border-yellow-200">
            <ShieldIcon size={20} className="text-yellow-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-lg mb-2">Device Access Request</h3>
            <StatusBadge status="pending" />
          </div>
        </div>
        
        {/* Action Buttons for Pending Requests */}
        {showPendingActions && (
          <div className="flex items-start gap-3">
            <button 
              onClick={handleApprove}
              className="inline-flex items-center hover:cursor-pointer gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium text-sm rounded-lg transition-colors duration-200 shadow-sm"
            >
              <CheckIcon size={16} />
              Approve
            </button>
            <button 
              onClick={handleReject}
              className="inline-flex items-center hover:cursor-pointer  gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium text-sm rounded-lg transition-colors duration-200 shadow-sm"
            >
              <XIcon size={16} />
              Reject
            </button>
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
            <SmartphoneIcon size={18} className="text-gray-600" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-gray-900 text-sm mb-1">Android ID</p>
            <p className="text-gray-600 text-sm font-mono break-all">{request.androidId || request.deviceId}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
            <span className="text-gray-600 text-lg font-medium">@</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-gray-900 text-sm mb-1">Email</p>
            <p className="text-gray-600 text-sm break-all">{request.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
            <ClockIcon size={18} className="text-gray-600" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-gray-900 text-sm mb-1">Request Time</p>
            <p className="text-gray-600 text-sm">{formatDate(request.createdAt || request.requestTime)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
