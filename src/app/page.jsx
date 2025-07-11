"use client"

import { useState } from "react"
import { DeviceProvider } from "../contexts/DeviceContext"
import { ProductProvider } from "../contexts/ProductContext"
import { Sidebar } from "../components/layout/sidebar"
import { Header } from "../components/layout/header"
import { DashboardContent } from "../components/pages/dashboard-content"
import { RequestsContent } from "../components/pages/requests-content"
import { DevicesContent } from "../components/pages/devices-content"
import { DisabledDevicesContent } from "../components/pages/disabled-devices-content"
import { RejectedContent } from "../components/pages/rejected-content"
import { ProductsContent } from "../components/pages/products-content"
import { PlaceholderContent } from "../components/pages/placeholder-content"
import ProtectedRoute from "../components/auth/ProtectedRoute"

export default function Dashboard() {
  const [activeItem, setActiveItem] = useState("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const renderContent = () => {
    switch (activeItem) {
      case "requests":
        return <RequestsContent />
      case "devices":
        return <DevicesContent />
      case "disabled-devices":
        return <DisabledDevicesContent />
      case "rejected-devices":
        return <RejectedContent />
      case "products":
        return <ProductsContent />
      case "history":
        return <PlaceholderContent title="History" />
      default:
        return <DashboardContent />
    }
  }

  return (
    <ProtectedRoute>
      <DeviceProvider>
        <ProductProvider>
          <div className="app-container">
            <Sidebar 
              activeItem={activeItem} 
              setActiveItem={setActiveItem}
              isOpen={sidebarOpen}
              onToggle={toggleSidebar}
            />
            <div className="main-content">
              <Header 
                activeItem={activeItem} 
                onSidebarToggle={toggleSidebar}
              />
              <main className="flex-1 bg-gray-50">
                {renderContent()}
              </main>
            </div>
          </div>
        </ProductProvider>
      </DeviceProvider>
    </ProtectedRoute>
  )
}
