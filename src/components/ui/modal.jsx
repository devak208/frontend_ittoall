"use client"

import { XIcon } from "./icons"

export function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 transition-opacity"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative rounded-xl shadow-xl max-w-md w-full mx-auto transform transition-all"
             style={{
               backgroundColor: 'var(--color-white)',
               boxShadow: 'var(--shadow-lg)'
             }}>
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b"
               style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="text-lg font-semibold" style={{ color: 'var(--color-foreground)' }}>{title}</h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg transition-colors"
              style={{ color: 'var(--color-text-secondary)' }}
              onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--color-background-alt)'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
            >
              <XIcon size={20} />
            </button>
          </div>
          
          {/* Content */}
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
