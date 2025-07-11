"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { BellIcon, MenuIcon } from "../ui/icons"
import { Avatar } from "../ui/avatar"
import { ThemeToggle } from "../ui/theme-toggle"
import { useAuth } from "../../contexts/AuthContext"
import { useToast } from "../../contexts/ToastContext"

export function Header({ activeItem, onSidebarToggle }) {
  const { user, signOut, loading } = useAuth()
  const { success } = useToast()
  const router = useRouter()
  const [showUserMenu, setShowUserMenu] = useState(false)

  const handleSignOut = async () => {
    try {
      // Clear the welcome message flag
      if (typeof window !== 'undefined' && window.sessionStorage) {
        sessionStorage.removeItem('admin_welcome_shown');
      }
      
      await signOut()
      success('You have been successfully signed out.')
      router.push('/login')
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  // Display loading state while user data is being fetched
  const displayName = loading ? "Loading..." : (user?.name || "User")
  const displayEmail = loading ? "Loading..." : (user?.email || "No email")

  return (
    <header className="header">
      <div className="flex items-center gap-4">
        <button
          onClick={onSidebarToggle}
          className="lg:hidden p-2 rounded-md hover:bg-gray-100 transition-colors"
        >
          <MenuIcon size={20} />
        </button>
        <h1 className="header-title">{activeItem}</h1>
      </div>
      
      <div className="header-actions">
       {/*  <ThemeToggle /> */}
        
        <button className="btn btn-ghost relative p-2">
          <BellIcon size={18} />
          <span className="notification-dot"></span>
        </button>
        
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Avatar name={displayName} size="sm" />
            <div className="hidden md:block text-right">
              <p className="text-sm font-medium text-gray-900">{displayName}</p>
              <p className="text-xs text-gray-500">{displayEmail}</p>
            </div>
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">{displayName}</p>
                <p className="text-xs text-gray-500">{displayEmail}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign out
              </button>
            </div>
          )}
          
          {/* Close menu when clicking outside */}
          {showUserMenu && (
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setShowUserMenu(false)}
            />
          )}
        </div>
      </div>
    </header>
  )
}
