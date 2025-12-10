"use client"

import { LoginForm } from "@/components/login-form"

export default function LoginPageClient() {
  return (
    <div
      className="relative flex h-screen flex-col items-center justify-center p-4"
      style={{ backgroundImage: "url('/vec.jpg')", backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div className="absolute inset-0 bg-black/20" />

      <div className="relative z-10">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-white">Login to your account</h1>
            <p className="text-sm text-white/80">Enter your email and password to login to your account</p>
          </div>

          <LoginForm />
        </div>
      </div>
    </div>
  )
}
