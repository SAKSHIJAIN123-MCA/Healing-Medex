// ✅ Server Component — No "use client"
import { Suspense } from "react";
import LoginPageClient from "@/components/login-page-client"; // new client wrapper

export const metadata = {
  title: "Login | E-commerce Admin",
  description: "Login to your admin account",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading login page...</div>}>
      <LoginPageClient />
    </Suspense>
  );
}
