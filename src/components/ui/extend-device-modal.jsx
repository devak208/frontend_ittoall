"use client"

import { useState } from "react"
import { Modal } from "./modal"
import { Button } from "./button"
import { ClockIcon } from "./icons"

export function ExtendDeviceModal({ isOpen, onClose, onConfirm, deviceId }) {
  const [days, setDays] = useState(3)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (days < 1 || days > 365) return

    setIsLoading(true)
    try {
      await onConfirm(days)
      onClose()
      setDays(3) // Reset to default
    } catch (error) {
      console.error('Failed to extend device:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      onClose()
      setDays(3) // Reset to default
    }
  }

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose}
      title="Extend Device Access"
    >
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Days Input */}
        <div>
          <label htmlFor="days" className="block text-sm font-medium mb-2" style={{ color: 'var(--color-foreground)' }}>
            Number of days to extend
          </label>
          <input
            type="number"
            id="days"
            min="1"
            max="365"
            value={days}
            onChange={(e) => setDays(Math.max(1, Math.min(365, parseInt(e.target.value) || 1)))}
            className="w-full px-4 py-3 border rounded-lg transition-colors focus:outline-none focus:ring-2"
            style={{
              borderColor: 'var(--color-border)',
              backgroundColor: 'var(--color-white)',
              color: 'var(--color-foreground)'
            }}
           /*  onFocus={(e) => {
              e.target.style.borderColor = 'var(--color-orange-500)'
              e.target.style.boxShadow = '0 0 0 2px rgba(249, 115, 22, 0.2)'
            }} */
            /* onBlur={(e) => {
              e.target.style.borderColor = 'var(--color-border)'
              e.target.style.boxShadow = 'none'
            }} */
            placeholder="Enter number of days"
            disabled={isLoading}
          />
          <p className="mt-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            You can extend access for 1 to 365 days
          </p>
        </div>

        
        

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 px-4 py-2.5 border font-medium hover:cursor-pointer rounded-lg transition-colors disabled:opacity-50"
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
              backgroundColor: 'var(--color-orange-600)',
              color: 'var(--color-white)'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--color-orange-700)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--color-orange-600)'}
            disabled={isLoading || days < 1 || days > 365}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Extending...
              </>
            ) : (
              <>
                <ClockIcon size={16} />
                Extend Access
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}
