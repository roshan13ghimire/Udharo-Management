function Button({
  children,
  type = "button",
  loading = false,
  disabled = false,
  className = "",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center
        rounded-md bg-[#0F172A] px-4 py-2.5
        text-sm font-medium text-white
        transition-colors hover:bg-[#1E293B]
        disabled:cursor-not-allowed disabled:opacity-60
        focus:outline-none focus:ring-2
        focus:ring-slate-400 focus:ring-offset-2
        ${className}
      `}
      {...props}
    >
      {loading ? "Please wait..." : children}
    </button>
  )
}

export default Button