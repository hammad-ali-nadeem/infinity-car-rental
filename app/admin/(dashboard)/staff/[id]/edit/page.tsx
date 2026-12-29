
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import { updateStaff } from "@/src/features/staff/actions";

type EditStaffPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    error?: string;
    updated?: string;
  }>;
};

async function EditStaffContent({
  params,
  searchParams,
}: EditStaffPageProps) {
  await connection();

  const session = await auth();

  if (!session?.user) redirect("/admin/login");
  if (session.user.role !== "ADMIN") redirect("/admin/dashboard");

  const { id } = await params;
  const { error, updated } = await searchParams;

  const staffId = Number(id);

  if (!Number.isInteger(staffId) || staffId <= 0) {
    redirect("/admin/staff");
  }

  const staff = await db.orm.public.User
    .where({ id: staffId })
    .first();

  if (!staff) redirect("/admin/staff");

  const isCurrentUser = Number(session.user.id) === staff.id;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/staff"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to Staff
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">
          Edit Staff Member
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update account information and access.
        </p>
      </div>

      <form
        action={updateStaff}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6"
      >
        <input type="hidden" name="staffId" value={staff.id} />

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {updated === "1" && (
          <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            Staff account updated successfully.
          </div>
        )}

        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">
            Full Name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            defaultValue={staff.name}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
            Email Address *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            defaultValue={staff.email}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label htmlFor="phone" className="mb-2 block text-sm font-medium text-slate-700">
            Phone Number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={staff.phone ?? ""}
            placeholder="03XX XXXXXXX"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label htmlFor="role" className="mb-2 block text-sm font-medium text-slate-700">
            Account Role *
          </label>
          <select
            id="role"
            name="role"
            required
            defaultValue={staff.role}
            disabled={isCurrentUser}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
          >
            <option value="EMPLOYEE">Employee</option>
            <option value="ADMIN">Administrator</option>
          </select>

          {isCurrentUser && (
            <>
              <input type="hidden" name="role" value="ADMIN" />
              <p className="mt-2 text-xs text-slate-500">
                You cannot change your own administrator role.
              </p>
            </>
          )}
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
            New Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={8}
            autoComplete="new-password"
            placeholder="Leave blank to keep current password"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
          <p className="mt-2 text-xs text-slate-500">
            Only enter a password if you want to reset it.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 p-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              name="isActive"
              value="true"
              defaultChecked={staff.isActive}
              disabled={isCurrentUser}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            <span>
              <span className="block text-sm font-semibold text-slate-800">
                Active Account
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                Inactive staff members cannot sign in.
              </span>
            </span>
          </label>

          {isCurrentUser && (
            <>
              <input type="hidden" name="isActive" value="true" />
              <p className="mt-2 text-xs text-slate-500">
                You cannot deactivate your own account.
              </p>
            </>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <Link
            href="/admin/staff"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

export default function EditStaffPage(props: EditStaffPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading staff details...
        </div>
      }
    >
      <EditStaffContent {...props} />
    </Suspense>
  );
}
