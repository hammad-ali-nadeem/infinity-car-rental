
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  FileImage,
} from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import { getPrivateDocumentUrl } from "@/src/lib/storage";

const currency = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

const dateFormat = new Intl.DateTimeFormat("en-PK", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

async function CustomerDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const { id } = await params;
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
          className="text-sm text-blue-600 hover:underline"
        >
          Back to Customers
        </Link>
      </div>
    );
  }

  // Generate temporary URLs for authenticated viewing.
  const [frontUrl, backUrl] = await Promise.all([
    customer.cnicFrontKey
      ? getPrivateDocumentUrl(customer.cnicFrontKey)
      : Promise.resolve(null),
    customer.cnicBackKey
      ? getPrivateDocumentUrl(customer.cnicBackKey)
      : Promise.resolve(null),
  ]);

  const bookings = await db.orm.public.Booking
    .where({ customerId: customer.id })
    .all();

  const bookingHistory = await Promise.all(
    bookings.map(async (booking) => {
      const [car, payments] = await Promise.all([
        db.orm.public.Car.where({ id: booking.carId }).first(),
        db.orm.public.Payment.where({ bookingId: booking.id }).all(),
      ]);

      const totalPaid = payments
        .filter((payment) => payment.status === "COMPLETED")
        .reduce((sum, payment) => sum + Number(payment.amount), 0);

      return {
        booking,
        car,
        totalPaid,
        remaining: Math.max(
          0,
          Number(booking.totalAmount) - totalPaid
        ),
      };
    })
  );

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/customers"
          className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to Customers
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {customer.name}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Customer details and rental history
            </p>
          </div>

          <Link
            href={`/admin/customers/${customer.id}/edit`}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Pencil size={16} />
            Edit Customer
          </Link>
        </div>
      </div>

      {/* Customer Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 font-semibold text-slate-900">
          Customer Information
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Phone Number</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {customer.phone}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Email</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {customer.email || "Not provided"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Address</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {customer.address || "Not provided"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Notes</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {customer.notes || "No notes"}
            </p>
          </div>
        </div>
      </section>

      {/* CNIC Documents */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="font-semibold text-slate-900">
            CNIC Documents
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Customer identity documents stored privately.
          </p>
        </div>

        <div className="mb-5">
          <p className="text-xs text-slate-500">CNIC Number</p>
          <p className="mt-1 text-sm font-medium text-slate-900">
            {customer.cnicNumber || "Not provided"}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Front Image */}
          <div className="rounded-lg border border-slate-200 p-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              CNIC Front
            </h3>

            {frontUrl ? (
              <div className="space-y-3">
                <img
                  src={frontUrl}
                  alt="Customer CNIC front"
                  className="max-h-64 w-full rounded-lg border border-slate-100 object-contain"
                />

                <a
                  href={frontUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
                >
                  <FileImage size={16} />
                  Open full image
                </a>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No front image uploaded.
              </p>
            )}
          </div>

          {/* Back Image */}
          <div className="rounded-lg border border-slate-200 p-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              CNIC Back
            </h3>

            {backUrl ? (
              <div className="space-y-3">
                <img
                  src={backUrl}
                  alt="Customer CNIC back"
                  className="max-h-64 w-full rounded-lg border border-slate-100 object-contain"
                />

                <a
                  href={backUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
                >
                  <FileImage size={16} />
                  Open full image
                </a>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No back image uploaded.
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <Link
            href={`/admin/customers/${customer.id}/edit`}
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
          >
            <Pencil size={15} />
            Manage CNIC Documents
          </Link>
        </div>
      </section>

      {/* Booking Statistics */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Bookings</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {bookings.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Paid</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {currency.format(
              bookingHistory.reduce(
                (sum, item) => sum + item.totalPaid,
                0
              )
            )}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Outstanding Balance</p>
          <p className="mt-2 text-2xl font-bold text-orange-600">
            {currency.format(
              bookingHistory.reduce(
                (sum, item) => sum + item.remaining,
                0
              )
            )}
          </p>
        </div>
      </section>

      {/* Booking History */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Booking History
          </h2>
          <p className="text-sm text-slate-500">
            All bookings associated with this customer.
          </p>
        </div>

        {bookingHistory.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="font-medium text-slate-700">
              No bookings found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              This customer has no rental history yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Rental Period</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Paid</th>
                  <th className="px-5 py-3">Balance</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {bookingHistory.map(
                  ({ booking, car, totalPaid, remaining }) => (
                    <tr key={booking.id}>
                      <td className="px-5 py-4 font-medium text-blue-600">
                        <Link
                          href={`/admin/bookings/${booking.id}`}
                          className="hover:underline"
                        >
                          {booking.bookingCode}
                        </Link>
                      </td>

                      <td className="px-5 py-4">
                        {car
                          ? `${car.make} ${car.model} (${car.registrationNumber})`
                          : "Vehicle unavailable"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {dateFormat.format(new Date(booking.startDate))}
                        {" – "}
                        {dateFormat.format(new Date(booking.endDate))}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {currency.format(Number(booking.totalAmount))}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-green-700">
                        {currency.format(totalPaid)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {currency.format(remaining)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function CustomerDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading customer details...
        </div>
      }
    >
      <CustomerDetailsContent params={params} />
    </Suspense>
  );
}
