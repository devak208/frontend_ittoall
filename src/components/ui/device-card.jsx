import { useState } from "react"
import { Button } from "../ui/button"
import { StatusBadge } from "../ui/status-badge"
import { ExtendDeviceModal } from "../ui/extend-device-modal"
import { DisableDeviceModal } from "../ui/disable-device-modal"
import { 
  ShieldIcon, 
  SmartphoneIcon, 
  ClockIcon, 
  XIcon 
} from "../ui/icons"

export function DeviceCard({ device, onDisable, onExtend }) {
  const [showExtendModal, setShowExtendModal] = useState(false)
  const [showDisableModal, setShowDisableModal] = useState(false)

  const handleExtendClick = () => setShowExtendModal(true)
  const handleDisableClick = () => setShowDisableModal(true)

  const handleExtendConfirm = async (days) => {
    await onExtend?.(days)
    setShowExtendModal(false)
  }

  const handleDisableConfirm = async (reason) => {
    await onDisable?.(device, reason)
    setShowDisableModal(false)
  }

  // Check if device is expiring tomorrow
  const isExpiringTomorrow = () => {
    if (!device.expiresAt) return false
    const expiresAt = new Date(device.expiresAt)
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(23, 59, 59, 999) // End of tomorrow
    
    const today = new Date()
    today.setHours(23, 59, 59, 999) // End of today
    
    return expiresAt <= tomorrow && expiresAt > today
  }

  // Check if device is expired
  const isExpired = () => {
    if (!device.expiresAt) return false
    return new Date(device.expiresAt) <= new Date()
  }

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
          <div className="h-12 w-12 bg-green-50 rounded-xl flex items-center justify-center border border-green-200">
            <ShieldIcon size={20} className="text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-lg mb-2">Approved Device</h3>
            <div className="flex items-center gap-2">
              {isExpired() ? (
                <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                  Expired
                </span>
              ) : isExpiringTomorrow() ? (
                <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                  Expires Tomorrow
                </span>
              ) : (
                <StatusBadge status="approved" />
              )}
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-start gap-3">
          <button 
            onClick={handleExtendClick}
            className="inline-flex items-center hover:cursor-pointer gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors duration-200 shadow-sm"
          >
            <ClockIcon size={16} />
            Extend
          </button>
          <button 
            onClick={handleDisableClick}
            className="inline-flex items-center  hover:cursor-pointer gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium text-sm rounded-lg transition-colors duration-200 shadow-sm"
          >
            <XIcon size={16} />
            Disable
          </button>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
            <SmartphoneIcon size={18} className="text-gray-600" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-gray-900 text-sm mb-1">Android ID</p>
            <p className="text-gray-600 text-sm font-mono break-all">{device.androidId}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
            <span className="text-gray-600 text-lg font-medium">@</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-gray-900 text-sm mb-1">Email</p>
            <p className="text-gray-600 text-sm break-all">{device.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
            <ClockIcon size={18} className="text-gray-600" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-gray-900 text-sm mb-1">Approved At</p>
            <p className="text-gray-600 text-sm">{formatDate(device.approvedAt)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={`h-10 w-10 rounded-lg flex items-center justify-center border ${
            isExpired() 
              ? 'bg-red-50 border-red-200' 
              : isExpiringTomorrow() 
                ? 'bg-yellow-50 border-yellow-200' 
                : 'bg-green-50 border-green-200'
          }`}>
            <ClockIcon size={18} className={
              isExpired() 
                ? 'text-red-600' 
                : isExpiringTomorrow() 
                  ? 'text-yellow-600' 
                  : 'text-green-600'
            } />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-gray-900 text-sm mb-1">Expires At</p>
            <p className={`text-sm ${
              isExpired() 
                ? 'text-red-600 font-medium' 
                : isExpiringTomorrow() 
                  ? 'text-yellow-600 font-medium' 
                  : 'text-gray-600'
            }`}>
              {formatDate(device.expiresAt)}
            </p>
          </div>
        </div>

        {device.approvedBy && (
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
              <span className="text-gray-600 text-sm font-medium">✓</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-gray-900 text-sm mb-1">Approved By</p>
              <p className="text-gray-600 text-sm">{device.approvedBy}</p>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <ExtendDeviceModal
        isOpen={showExtendModal}
        onClose={() => setShowExtendModal(false)}
        onConfirm={handleExtendConfirm}
        deviceId={device.androidId}
      />

      <DisableDeviceModal
        isOpen={showDisableModal}
        onClose={() => setShowDisableModal(false)}
        onConfirm={handleDisableConfirm}
        device={device}
      />
    </div>
  )
}
