"use client"

import { useEffect, useState } from 'react';
import { useDevices } from '../../contexts/DeviceContext';
import { ShieldIcon, UsersIcon, ClockIcon } from '../ui/icons';
import { SearchInput } from '../ui/search-input';

export function RejectedContent() {
  const { rejectedDevices, loadRejectedDevices, loading, error } = useDevices();

  const [searchTerm, setSearchTerm] = useState("")
  const [filteredDevices, setFilteredDevices] = useState([])

  // Filter devices based on search term
  const filterDevices = (devices, term) => {
    if (!term.trim()) return devices
    
    return devices.filter(device => 
      device.email?.toLowerCase().includes(term.toLowerCase()) ||
      device.androidId?.toLowerCase().includes(term.toLowerCase()) ||
      device.rejectedBy?.toLowerCase().includes(term.toLowerCase()) ||
      device.rejectionReason?.toLowerCase().includes(term.toLowerCase())
    )
  }

  // Update filtered devices when search term or devices change
  useEffect(() => {
    setFilteredDevices(filterDevices(rejectedDevices || [], searchTerm))
  }, [rejectedDevices, searchTerm])

  const handleSearch = (term) => {
    setSearchTerm(term)
  }

  const handleClearSearch = () => {
    setSearchTerm("")
  }

  useEffect(() => {
    loadRejectedDevices();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading rejected devices...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
            <ShieldIcon size={16} className="text-red-600" />
          </div>
          <div>
            <h3 className="font-medium text-red-800">Error Loading Rejected Devices</h3>
            <p className="text-red-600 text-sm mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Rejected Devices</h1>
        <p className="text-gray-600">View devices that have been rejected for access.</p>
      </div>

      {/* Search Bar */}
      {!loading && (rejectedDevices?.length || 0) > 0 && (
        <div className="mb-6">
          <SearchInput
            placeholder="Search by email, Android ID, rejected by, or reason..."
            onSearch={handleSearch}
            onClear={handleClearSearch}
            value={searchTerm}
            className="max-w-md"
          />
        </div>
      )}

      {/* Stats Summary */}
      {!loading && (rejectedDevices?.length || 0) > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Rejected</p>
                <p className="text-3xl font-bold text-gray-900">{rejectedDevices?.length || 0}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <ShieldIcon size={24} className="text-red-600" />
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
        </div>
      )}

    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-red-50 rounded-xl flex items-center justify-center border border-red-200">
            <ShieldIcon size={20} className="text-red-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Rejected Devices</h1>
            <p className="text-gray-600 mt-1">
              {(filteredDevices?.length || 0)} device{(filteredDevices?.length || 0) !== 1 ? 's' : ''} {searchTerm ? 'found' : 'rejected'}
            </p>
          </div>
        </div>
      </div>

      {/* Rejected Devices List */}
      {(!filteredDevices || filteredDevices.length === 0) ? (
        searchTerm ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-200">
              <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No devices found</h3>
            <p className="text-gray-600">No rejected devices match your search criteria. Try adjusting your search terms.</p>
            <button
              onClick={handleClearSearch}
              className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-200">
              <ShieldIcon size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Rejected Devices</h3>
            <p className="text-gray-600">No devices have been rejected yet.</p>
          </div>
        )
      ) : (
        <div className="grid gap-4">
          {(filteredDevices || []).map((device, index) => (
            <div
              key={`${device.id}-${device.androidId}-${index}`}
              className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
            >
              {/* Header Section */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-red-50 rounded-xl flex items-center justify-center border border-red-200">
                    <ShieldIcon size={20} className="text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg mb-2">Device Registration Rejected</h3>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                      Rejected
                    </span>
                  </div>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
                    <UsersIcon size={18} className="text-gray-600" />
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
                    <p className="font-medium text-gray-900 text-sm mb-1">Rejected Time</p>
                    <p className="text-gray-600 text-sm">{formatDate(device.rejectedAt)}</p>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              {(device.rejectedBy || device.rejectionReason) && (
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {device.rejectedBy && (
                      <div>
                        <p className="font-medium text-gray-900 text-sm mb-1">Rejected By</p>
                        <p className="text-gray-600 text-sm">{device.rejectedBy}</p>
                      </div>
                    )}
                    {device.rejectionReason && (
                      <div>
                        <p className="font-medium text-gray-900 text-sm mb-1">Reason</p>
                        <p className="text-gray-600 text-sm">{device.rejectionReason}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
    </div>
  );
}
