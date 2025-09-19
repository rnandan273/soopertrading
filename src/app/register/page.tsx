import React, { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="mx-auto max-w-md">
        <Suspense fallback={<div className="text-sm text-muted-foreground">Loading…</div>}>
          <RegisterForm />
        </Suspense>
      </div>
    </main>
  );
}