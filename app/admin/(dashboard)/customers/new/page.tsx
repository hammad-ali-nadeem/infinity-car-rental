
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";

import { createCustomer } from "@/src/features/customers/actions";

async function NewCustomerContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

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
          Add Customer
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Add a customer to your rental business.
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

      <form
        action={createCustomer}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6"
        encType="multipart/form-data"
      >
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              placeholder="Enter customer name"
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              placeholder="03XX XXXXXXX"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email Address
              <span className="ml-1 text-xs text-slate-400">(Optional)</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              placeholder="customer@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="address"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Address
              <span className="ml-1 text-xs text-slate-400">(Optional)</span>
            </label>
            <textarea
              id="address"
              name="address"
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              placeholder="Enter customer address"
            />
          </div>

          <div>
            <label
              htmlFor="notes"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Notes
              <span className="ml-1 text-xs text-slate-400">(Optional)</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              placeholder="Additional customer information"
            />
          </div>
          
      <div className="border-t border-slate-200 pt-5">
        <h2 className="font-semibold text-slate-900">
          CNIC Documents
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Optional. Save the customer's CNIC details for future bookings.
          Documents are stored privately.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="cnicNumber"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              CNIC Number
            </label>
            <input
              id="cnicNumber"
              name="cnicNumber"
              type="text"
              placeholder="XXXXX-XXXXXXX-X"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="cnicFront"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              CNIC Front Image
            </label>
            <input
              id="cnicFront"
              name="cnicFront"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-medium"
            />
          </div>

          <div>
            <label
              htmlFor="cnicBack"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              CNIC Back Image
            </label>
            <input
              id="cnicBack"
              name="cnicBack"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-medium"
            />
          </div>

          <p className="text-xs text-slate-500">
            JPEG, PNG or WebP. Maximum 5 MB per image.
          </p>
        </div>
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
            Save Customer
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewCustomerPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading customer form...
        </div>
      }
    >
      <NewCustomerContent searchParams={searchParams} />
    </Suspense>
  );
}
