"use client"

import { useEffect, useState } from "react"
import { useDevices } from "../../contexts/DeviceContext"
import { SearchInput } from "../ui/search-input"

export function DisabledDevicesContent() {
  const { 
    disabledDevices, 
    loading, 
    error, 
    loadDisabledDevices,
    approveDisabledDevice,
    clearError 
  } = useDevices()

  const [searchTerm, setSearchTerm] = useState("")
  const [filteredDevices, setFilteredDevices] = useState([])

  // Filter devices based on search term
  const filterDevices = (devices, term) => {
    if (!term.trim()) return devices
    
    return devices.filter(device => 
      device.email?.toLowerCase().includes(term.toLowerCase()) ||
      device.androidId?.toLowerCase().includes(term.toLowerCase()) ||
      device.disabledBy?.toLowerCase().includes(term.toLowerCase()) ||
      device.disableReason?.toLowerCase().includes(term.toLowerCase())
    )
  }

  // Update filtered devices when search term or devices change
  useEffect(() => {
    setFilteredDevices(filterDevices(disabledDevices, searchTerm))
  }, [disabledDevices, searchTerm])

  const handleSearch = (term) => {
    setSearchTerm(term)
  }

  const handleClearSearch = () => {
    setSearchTerm("")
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

  // Refresh data on mount
  useEffect(() => {
    loadDisabledDevices()
  }, [])

  // Handle approving a disabled device
  const handleApproveDisabled = async (device) => {
    try {
      await approveDisabledDevice(device.androidId, {
        notes: `Re-approved disabled device for ${device.email}`
      })
      // Refresh the disabled devices list
      loadDisabledDevices()
    } catch (error) {
      console.error('Failed to approve disabled device:', error)
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Disabled Devices</h1>
        <p className="text-gray-600">View devices that have been disabled and cannot be re-registered.</p>
      </div>

      {/* Search Bar */}
      {!loading && disabledDevices.length > 0 && (
        <div className="mb-6">
          <SearchInput
            placeholder="Search by email, Android ID, disabled by, or reason..."
            onSearch={handleSearch}
            onClear={handleClearSearch}
            value={searchTerm}
            className="max-w-md"
          />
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
          <span className="ml-3 text-gray-600">Loading disabled devices...</span>
        </div>
      )}

      {/* Stats Summary */}
      {!loading && disabledDevices.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Disabled</p>
                <p className="text-3xl font-bold text-gray-900">{disabledDevices.length}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Filtered Results</p>
                <p className="text-3xl font-bold text-gray-900">{filteredDevices.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Previously Approved</p>
                <p className="text-3xl font-bold text-gray-900">
                  {disabledDevices.filter(d => d.wasApproved).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Devices List */}
      {!loading && (
        <div className="space-y-4">
          {filteredDevices.length > 0 ? (
            filteredDevices.map((device) => (
              <div key={device.id} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                {/* Header Section */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-red-50 rounded-xl flex items-center justify-center border border-red-200">
                      <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg mb-2">Disabled Device</h3>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                          Permanently Disabled
                        </span>
                        {device.wasApproved && (
                          <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded-full">
                            Was Previously Approved
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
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
                    <div className="h-10 w-10 bg-red-50 rounded-lg flex items-center justify-center border border-red-200">
                      <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 text-sm mb-1">Disabled At</p>
                      <p className="text-red-600 text-sm font-medium">{formatDate(device.disabledAt)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
                      <span className="text-gray-600 text-sm font-medium">✓</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 text-sm mb-1">Disabled By</p>
                      <p className="text-gray-600 text-sm">{device.disabledBy || 'System'}</p>
                    </div>
                  </div>

                  {device.disableReason && (
                    <div className="flex items-center gap-3 col-span-full">
                      <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 text-sm mb-1">Disable Reason</p>
                        <p className="text-gray-600 text-sm">{device.disableReason}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Approve Button - Only for previously approved devices */}
                {device.wasApproved && (
                  <div className="mt-6">
                    <button
                      onClick={() => handleApproveDisabled(device)}
                      className=" inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg text-white bg-green-800 hover:bg-green-600 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition duration-150"
                    >
                      <svg className="w-5 h-5 mr-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Approve Device Again
                    </button>
                  </div>
                )}
              </div>
            ))
          ) : searchTerm ? (
            <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
              <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No devices found</h3>
              <p className="text-gray-500">
                No disabled devices match your search criteria. Try adjusting your search terms.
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No disabled devices</h3>
              <p className="text-gray-500">
                No devices have been disabled yet.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
