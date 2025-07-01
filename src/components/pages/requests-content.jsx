"use client"

import { useEffect, useState } from "react"
import { RequestCard } from "../ui/request-card/request-card"
import { useDevices } from "../../contexts/DeviceContext"

export function RequestsContent() {
  const { 
    pendingRequests, 
    loading, 
    error, 
    approveDevice, 
    rejectDevice, 
    loadPendingRequests,
    clearError 
  } = useDevices()
  
  const [approvalData, setApprovalData] = useState({
    approvedBy: 'Admin',
    expiresIn: '30d',
    permissions: ['basic_access']
  })

  const handleApprove = async (request) => {
    try {
      await approveDevice(request.androidId, {
        actionBy: 'Admin',
        notes: 'Approved via admin panel'
      })
      // Request will be automatically removed from UI by context
    } catch (error) {
      console.error('Failed to approve device:', error)
    }
  }

  const handleReject = async (request) => {
    try {
      await rejectDevice(request.androidId, {
        actionBy: 'Admin',
        notes: 'Rejected via admin panel'
      })
      // Request will be automatically removed from UI by context
    } catch (error) {
      console.error('Failed to reject device:', error)
    }
  }

  // Refresh data on mount
  useEffect(() => {
    loadPendingRequests()
  }, [])

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
       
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
          <span className="ml-3 text-gray-600">Loading requests...</span>
        </div>
      )}

      {/* Requests List */}
      {!loading && (
        <div className="space-y-4">
          {pendingRequests.length > 0 ? (
            pendingRequests.map((request) => (
              <RequestCard
                key={request.androidId || request.id}
                request={request}
                onApprove={() => handleApprove(request)}
                onReject={() => handleReject(request)}
                showPendingActions={true}
              />
            ))
          ) : (
            <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
              <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No pending requests</h3>
              <p className="text-gray-500">
                All device requests have been processed or no new requests are available.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
