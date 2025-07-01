export function StatusBadge({ status, children }) {
  const statusConfig = {
    pending: {
      text: "Pending Approval",
      className: "bg-orange-100 text-orange-800 border border-orange-200"
    },
    approved: {
      text: "Expires Soon", 
      className: "bg-green-100 text-green-800 border border-green-200"
    },
    rejected: {
      text: "Rejected",
      className: "bg-red-100 text-red-800 border border-red-200"
    },
    expired: {
      text: "Expired",
      className: "bg-red-100 text-red-800 border border-red-200"
    }
  }

  const config = statusConfig[status] || statusConfig.pending

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.className}`}>
      {children || config.text}
    </span>
  )
}
