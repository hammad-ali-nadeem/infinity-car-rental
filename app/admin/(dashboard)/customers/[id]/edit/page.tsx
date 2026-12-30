
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ArrowLeft, FileImage } from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import { getPrivateDocumentUrl } from "@/src/lib/storage";
import { updateCustomer } from "@/src/features/customers/actions";

async function EditCustomerContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  await connection();

  const { id } = await params;
  const { error, updated } = await searchParams;

  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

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

  // Generate temporary URLs only for authenticated admin users.
  const [frontUrl, backUrl] = await Promise.all([
    customer.cnicFrontKey
      ? getPrivateDocumentUrl(customer.cnicFrontKey)
      : Promise.resolve(null),
    customer.cnicBackKey
      ? getPrivateDocumentUrl(customer.cnicBackKey)
      : Promise.resolve(null),
  ]);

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
          Update customer information and CNIC documents.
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

        <section className="space-y-5 border-t border-slate-200 pt-5">
          <div>
            <h2 className="font-semibold text-slate-900">
              CNIC Documents
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View, replace or remove the customer's saved CNIC documents.
              New uploads are optional.
            </p>
          </div>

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
              defaultValue={customer.cnicNumber ?? ""}
              placeholder="XXXXX-XXXXXXX-X"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* CNIC Front */}
          <div className="space-y-3 rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-800">
              CNIC Front
            </h3>

            {frontUrl ? (
              <div className="space-y-3">
                <a
                  href={frontUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
                >
                  <FileImage size={16} />
                  View current front image
                </a>

                <img
                  src={frontUrl}
                  alt="Customer CNIC front"
                  className="max-h-56 w-auto rounded-lg border border-slate-200 object-contain"
                />

                <label className="flex items-center gap-2 text-sm text-red-600">
                  <input
                    type="checkbox"
                    name="removeCnicFront"
                    value="true"
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Delete current front image
                </label>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No front image uploaded.
              </p>
            )}

            <div>
              <label
                htmlFor="cnicFront"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                {frontUrl ? "Replace front image" : "Upload front image"}
              </label>
              <input
                id="cnicFront"
                name="cnicFront"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-medium"
              />
            </div>
          </div>

          {/* CNIC Back */}
          <div className="space-y-3 rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-800">
              CNIC Back
            </h3>

            {backUrl ? (
              <div className="space-y-3">
                <a
                  href={backUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
                >
                  <FileImage size={16} />
                  View current back image
                </a>

                <img
                  src={backUrl}
                  alt="Customer CNIC back"
                  className="max-h-56 w-auto rounded-lg border border-slate-200 object-contain"
                />

                <label className="flex items-center gap-2 text-sm text-red-600">
                  <input
                    type="checkbox"
                    name="removeCnicBack"
                    value="true"
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Delete current back image
                </label>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No back image uploaded.
              </p>
            )}

            <div>
              <label
                htmlFor="cnicBack"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                {backUrl ? "Replace back image" : "Upload back image"}
              </label>
              <input
                id="cnicBack"
                name="cnicBack"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-medium"
              />
            </div>
          </div>

          <p className="text-xs text-slate-500">
            JPEG, PNG or WebP. Maximum 5 MB per image.
          </p>
          <p className="text-xs text-slate-500">
            Selecting a replacement image takes priority over the delete
            checkbox for that side.
          </p>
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

export default function EditCustomerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading customer...
        </div>
      }
    >
      <EditCustomerContent
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}