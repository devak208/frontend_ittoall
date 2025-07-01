"use client"

import { useState } from "react"
import { Modal } from "./modal"
import { Button } from "./button"
import { XIcon, AlertTriangleIcon } from "./icons"

export function DisableDeviceModal({ isOpen, onClose, onConfirm, device }) {
  const [isLoading, setIsLoading] = useState(false)
  const [reason, setReason] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    setIsLoading(true)
    try {
      await onConfirm(reason.trim() || "No reason provided")
      onClose()
      setReason("") // Reset reason
    } catch (error) {
      console.error('Failed to disable device:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      onClose()
      setReason("") // Reset reason
    }
  }

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose}
      title="Disable Device Access"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Warning */}
        <div className="flex items-start gap-3 p-4 rounded-lg border" style={{
          backgroundColor: '#FEF2F2',
          borderColor: 'var(--color-danger)'
        }}>
          <div className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{
            backgroundColor: '#FEE2E2'
          }}>
            <AlertTriangleIcon size={20} style={{ color: 'var(--color-danger)' }} />
          </div>
          <div>
            <h4 className="font-medium mb-1" style={{ color: 'var(--color-danger)' }}>Warning</h4>
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              This action will immediately revoke access for this device. The user will no longer be able to use the application.
            </p>
          </div>
        </div>

        {/* Device Info */}
        <div className="rounded-lg p-4 border" style={{
          backgroundColor: 'var(--color-background-alt)',
          borderColor: 'var(--color-border)'
        }}>
          <h5 className="font-medium mb-3" style={{ color: 'var(--color-foreground)' }}>Device Details</h5>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span style={{ color: 'var(--color-text-secondary)' }}>Device ID:</span>
              <span className="font-mono" style={{ color: 'var(--color-foreground)' }}>{device?.androidId}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--color-text-secondary)' }}>Email:</span>
              <span style={{ color: 'var(--color-foreground)' }}>{device?.email}</span>
            </div>
            {device?.expiresAt && (
              <div className="flex justify-between">
                <span style={{ color: 'var(--color-text-secondary)' }}>Current Expiry:</span>
                <span style={{ color: 'var(--color-foreground)' }}>
                  {new Date(device.expiresAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>

       
  {/*       <div>
          <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
            Reason for disabling (optional)
          </label>
          <textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors resize-none"
            placeholder="Enter reason for disabling this device..."
            rows={3}
            maxLength={500}
            disabled={isLoading}
          />
          <p className="mt-1 text-xs text-gray-500">
            {reason.length}/500 characters
          </p>
        </div>

       
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Common reasons:</p>
          <div className="space-y-2">
            {[
              "Security violation",
              "Policy violation", 
              "Device lost or stolen",
              "Employee termination",
              "Access no longer needed"
            ].map((quickReason) => (
              <button
                key={quickReason}
                type="button"
                onClick={() => setReason(quickReason)}
                className="block w-full text-left px-3 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={isLoading}
              >
                {quickReason}
              </button>
            ))}
          </div>
        </div> */}

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 px-4 py-2.5 border hover:cursor-pointer font-medium rounded-lg transition-colors disabled:opacity-50"
            style={{
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
              backgroundColor: 'var(--color-white)'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--color-background-alt)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--color-white)'}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2.5 hover:cursor-pointer font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            style={{
              backgroundColor: 'var(--color-danger)',
              color: 'var(--color-white)'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--color-error)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--color-danger)'}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Disabling...
              </>
            ) : (
              <>
                <XIcon size={16} />
                Disable Device
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}
