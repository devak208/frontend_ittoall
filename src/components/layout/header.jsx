"use client"

import { BellIcon, MenuIcon } from "../ui/icons"
import { Avatar } from "../ui/avatar"
import { ThemeToggle } from "../ui/theme-toggle"

export function Header({ activeItem, onSidebarToggle }) {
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
        
        <div className="flex items-center gap-3">
          <Avatar name="John Doe" size="sm" />
          <div className="hidden md:block text-right">
            <p className="text-sm font-medium text-gray-900">John Doe</p>
            <p className="text-xs text-gray-500">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  )
}
