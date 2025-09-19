import React from "react";
import { AdminApprovals } from "@/components/admin/admin-approvals";

export const metadata = {
  title: "Admin — Approvals",
};

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">User Approvals</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review pending registrations and approve users. An approval email will be sent automatically.
        </p>
      </div>
      <AdminApprovals />
    </main>
  );
}