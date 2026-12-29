
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Users, UserPlus, Pencil, Eye  } from "lucide-react";

import { db } from "@/src/prisma/db";

async function CustomersContent() {
  await connection();

  const customers = await db.orm.public.Customer.all();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Customers
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage customer information and booking relationships.
          </p>
        </div>

        <Link
          href="/admin/customers/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <UserPlus size={18} />
          Add Customer
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Customers</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {customers.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">With Email</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {customers.filter((customer) => customer.email).length}
          </p>
        </div>

       
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">
            Customer Directory
          </h2>
        </div>

        {customers.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="mb-4 rounded-full bg-slate-100 p-4">
              <Users size={28} className="text-slate-500" />
            </div>

            <h3 className="font-semibold text-slate-900">
              No customers added yet
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Customers will also be added when you create bookings.
            </p>

            <Link
              href="/admin/customers/new"
              className="mt-5 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Add your first customer
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Email</th>  
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {customer.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {customer.address || "No address provided"}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      {customer.phone}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {customer.email || "—"}
                    </td>
                    <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                        <Link
                        href={`/admin/customers/${customer.id}`}
                        aria-label={`View ${customer.name}`}
                        title="View customer"
                        className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                        prefetch={false}
                        >
                        <Eye size={17} />
                        </Link>

                        <Link
                        href={`/admin/customers/${customer.id}/edit`}
                        aria-label={`Edit ${customer.name}`}
                        title="Edit customer"
                        className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                        prefetch={false}
                        >
                        <Pencil size={17} />
                        </Link>
                    </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading customers...
        </div>
      }
    >
      <CustomersContent />
    </Suspense>
  );
}
