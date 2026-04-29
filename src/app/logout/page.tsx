"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { clearToken } from "@/lib/auth";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    clearToken();
    router.replace("/login");
  }, [router]);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl items-center justify-center p-6">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Logging out...</p>
    </div>
  );
}
