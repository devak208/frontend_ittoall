"use client"

import { Avatar } from "../ui/avatar"
import {
  LayoutDashboardIcon,
  FileTextIcon,
  SmartphoneIcon,
  SmartphoneOffIcon,
  ShieldXIcon,
  HistoryIcon,
  UsersIcon,
  MenuIcon,
  ProductIcon
} from "../ui/icons"

import BrandData from "../../Data/BrandData";

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboardIcon, id: "dashboard" },
  { title: "Requests", icon: FileTextIcon, id: "requests" },
  { title: "All Devices", icon: SmartphoneIcon, id: "devices" },
  { title: "Disabled Devices", icon: SmartphoneOffIcon, id: "disabled-devices" },
  { title: "Rejected Devices", icon: ShieldXIcon, id: "rejected-devices" },
  { title: "Products", icon: ProductIcon, id: "products" },
  { title: "History", icon: HistoryIcon, id: "history" },
]

export function Sidebar({ activeItem, setActiveItem, isOpen, onToggle }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed left-0 top-0 z-40 h-screen w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>

        {/* Header with User Info */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-orange-50 to-orange-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              {BrandData[0].logo}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-900">{BrandData[0].name}</p>
              <p className="text-xs text-gray-600">{BrandData[0].contactEmail}</p>
            </div>
          </div>
          <button
            onClick={onToggle}
            className="lg:hidden p-2 rounded-lg hover:bg-orange-200 transition-colors"
          >
            <MenuIcon size={18} className="text-gray-600" />
          </button>
        </div>

        {/* Navigation Menu */}
        <div className="px-4 py-6">
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const IconComponent = item.icon
              const isActive = activeItem === item.id

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveItem(item.id)
                    if (window.innerWidth < 1024) {
                      onToggle()
                    }
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium transition-all duration-200 group hover:cursor-pointer ${isActive
                      ? 'bg-orange-100 text-orange-700 shadow-sm border border-orange-200'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                >
                  <div className={`flex items-center justify-center w-5 h-5 ${isActive ? 'text-orange-600' : 'text-gray-500 group-hover:text-gray-700'
                    }`}>
                    <IconComponent size={20} />
                  </div>
                  <span className="text-sm">{item.title}</span>
                </button>
              )
            })}
          </nav>
        </div>


      </div>
    </>
  )
}
