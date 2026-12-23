function AuthLayout({ children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9FAFB] px-4 py-10">
      <div className="w-full max-w-[400px]">
        {children}
      </div>
    </main>
  )
}

export default AuthLayout