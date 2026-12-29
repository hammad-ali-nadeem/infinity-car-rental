import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowLeft, Pencil } from "lucide-react";

import { db } from "@/src/prisma/db";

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
                        {booking.bookingCode}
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