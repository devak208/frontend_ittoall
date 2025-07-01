export function Button({ 
  children, 
  variant = "primary", 
  size = "md", 
  disabled = false,
  onClick,
  className = "",
  ...props 
}) {
  const baseClasses = "btn"
  const variantClasses = {
    primary: "btn-primary",
    success: "btn-success",
    danger: "btn-danger",
    outline: "btn-outline",
    ghost: "btn-ghost"
  }
  
  const sizeClasses = {
    sm: "h-8 px-3 text-xs",
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-base"
  }

  const classes = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    className
  ].filter(Boolean).join(" ")

  return (
    <button
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  )
}
