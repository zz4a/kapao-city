import React from "react";
import { requireAdmin } from "@/lib/auth/guard";
import { listAdminsAndAuditLogs } from "@/services/settings.service";
import { UsersAndAuditManager } from "@/components/admin/users-manager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Manajemen Admin & Audit Log",
};

export default async function AdminUsersPage() {
  const [session, data] = await Promise.all([
    requireAdmin(),
    listAdminsAndAuditLogs(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wider text-[var(--primary)] uppercase">
          Keamanan & Tata Kelola
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
          Manajemen Administrator & Audit Log
        </h1>
      </div>

      <UsersAndAuditManager
        isSuperAdmin={session.role === "super_admin"}
        admins={data.admins}
        logs={data.logs}
      />
    </div>
  );
}
