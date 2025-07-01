"use client"

import { useEffect } from "react"
import { useDevices } from "../../contexts/DeviceContext"
import { DeviceCard } from "../ui/device-card"

export function DevicesContent() {
  const { 
    approvedDevices, 
    loading, 
    error, 
    disableDevice, 
    extendDevice, 
    loadApprovedDevices,
    clearError 
  } = useDevices()

  const handleDisable = async (device) => {
    try {
      await disableDevice(device.androidId, 'Disabled via admin panel')
      // Device will be automatically removed from UI by context
    } catch (error) {
      console.error('Failed to disable device:', error)
    }
  }

  const handleExtend = async (device, days) => {
    try {
      const extensionData = {
        additionalDays: days, // Extend by 30 days
        actionBy: 'Admin',
        notes: 'Extended via admin panel'
      }
      await extendDevice(device.androidId, extensionData)
      // Device will be automatically updated in UI by context
    } catch (error) {
      console.error('Failed to extend device approval:', error)
    }
  }

  // Refresh data on mount
  useEffect(() => {
    loadApprovedDevices()
  }, [])

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Approved Devices</h1>
        <p className="text-gray-600">Manage approved devices and their access permissions.</p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center justify-between">
            <p className="text-red-800">{error}</p>
            <button 
              onClick={clearError}
              className="text-red-600 hover:text-red-800"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          <span className="ml-3 text-gray-600">Loading devices...</span>
        </div>
      )}

      {/* Stats Summary */}
      {!loading && approvedDevices.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Approved</p>
                <p className="text-3xl font-bold text-gray-900">{approvedDevices.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Devices</p>
                <p className="text-3xl font-bold text-gray-900">
                  {approvedDevices.filter(d => new Date(d.expiresAt) > new Date()).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Expiring Soon</p>
                <p className="text-3xl font-bold text-gray-900">
                  {approvedDevices.filter(d => {
                    const expiresAt = new Date(d.expiresAt);
                    const threeDaysFromNow = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
                    return expiresAt <= threeDaysFromNow && expiresAt > new Date();
                  }).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Devices List */}
      {!loading && (
        <div className="space-y-4">
          {approvedDevices.length > 0 ? (
            approvedDevices.map((device) => (
              <DeviceCard
                key={device.androidId || device.id}
                device={device}
                onDisable={() => handleDisable(device)}
                onExtend={(days) => handleExtend(device, days)}
              />
            ))
          ) : (
            <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
              <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No approved devices</h3>
              <p className="text-gray-500">
                No devices have been approved yet or all approved devices have been removed.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
