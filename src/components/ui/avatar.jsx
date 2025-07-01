export function Avatar({ name = "User", size = "md", className = "" }) {
  const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base"
  }

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className={`avatar ${sizeClasses[size]} ${className}`}>
      <div className="avatar-fallback">
        {getInitials(name)}
      </div>
    </div>
  )
}
