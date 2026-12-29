    import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";

import { db } from "@/src/prisma/db";
import { updateCustomer } from "@/src/features/customers/actions";

async function EditCustomerContent({
  id,
  searchParams,
}: {
  id: string;
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  await connection();

  const customerId = Number(id);

  if (!Number.isInteger(customerId) || customerId <= 0) {
    return <p className="text-sm text-red-600">Invalid customer.</p>;
  }

  const customer = await db.orm.public.Customer
    .where({ id: customerId })
    .first();

  if (!customer) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">
          Customer Not Found
        </h1>
        <Link
          href="/admin/customers"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Back to Customers
        </Link>
      </div>
    );
  }

  const { error, updated } = await searchParams;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/customers"
          className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to Customers
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">
          Edit Customer
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Update customer information.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {updated === "1" && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          Customer updated successfully.
        </p>
      )}

      <form
        action={updateCustomer}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6"
      >
        <input
          type="hidden"
          name="customerId"
          value={customer.id}
        />

        <section className="space-y-4">
          <h2 className="font-semibold text-slate-900">
            Customer Information
          </h2>

          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              defaultValue={customer.name}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Phone Number
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              defaultValue={customer.phone}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email Address (Optional)
            </label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={customer.email ?? ""}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="address"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Address (Optional)
            </label>
            <textarea
              id="address"
              name="address"
              rows={3}
              defaultValue={customer.address ?? ""}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="notes"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              defaultValue={customer.notes ?? ""}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </section>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            href="/admin/customers"
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Update Customer
          </button>
        </div>
      </form>
    </div>
  );
}

export default async function EditCustomerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading customer...
        </div>
      }
    >
      <EditCustomerContent id={id} searchParams={searchParams} />
    </Suspense>
  );
}