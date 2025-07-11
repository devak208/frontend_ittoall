"use client"

import { useEffect, useState } from "react"
import { RequestCard } from "../ui/request-card/request-card"
import { useDevices } from "../../contexts/DeviceContext"
import { SearchInput } from "../ui/search-input"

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
  
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredRequests, setFilteredRequests] = useState([])
  
  const [approvalData, setApprovalData] = useState({
    approvedBy: 'Admin',
    expiresIn: '30d',
    permissions: ['basic_access']
  })

  // Filter requests based on search term
  const filterRequests = (requests, term) => {
    if (!term.trim()) return requests
    
    return requests.filter(request => 
      request.email?.toLowerCase().includes(term.toLowerCase()) ||
      request.androidId?.toLowerCase().includes(term.toLowerCase()) ||
      request.deviceId?.toLowerCase().includes(term.toLowerCase())
    )
  }

  // Update filtered requests when search term or requests change
  useEffect(() => {
    setFilteredRequests(filterRequests(pendingRequests, searchTerm))
  }, [pendingRequests, searchTerm])

  const handleSearch = (term) => {
    setSearchTerm(term)
  }

  const handleClearSearch = () => {
    setSearchTerm("")
  }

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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Device Requests</h1>
        <p className="text-gray-600">Review and manage pending device access requests.</p>
      </div>

      {/* Search Bar */}
      {!loading && pendingRequests.length > 0 && (
        <div className="mb-6">
          <SearchInput
            placeholder="Search by email, Android ID, or device ID..."
            onSearch={handleSearch}
            onClear={handleClearSearch}
            value={searchTerm}
            className="max-w-md"
          />
        </div>
      )}

      {/* Stats Summary */}
      {!loading && pendingRequests.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Requests</p>
                <p className="text-3xl font-bold text-gray-900">{pendingRequests.length}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Filtered Results</p>
                <p className="text-3xl font-bold text-gray-900">{filteredRequests.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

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
          {filteredRequests.length > 0 ? (
            filteredRequests.map((request) => (
              <RequestCard
                key={request.androidId || request.id}
                request={request}
                onApprove={() => handleApprove(request)}
                onReject={() => handleReject(request)}
                showPendingActions={true}
              />
            ))
          ) : searchTerm ? (
            <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
              <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No requests found</h3>
              <p className="text-gray-500">
                No requests match your search criteria. Try adjusting your search terms.
              </p>
              <button
                onClick={handleClearSearch}
                className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                Clear Search
              </button>
            </div>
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
