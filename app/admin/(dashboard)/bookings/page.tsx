
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  CalendarDays,
  Plus,
  CarFront,
  UserRound,
} from "lucide-react";

import { db } from "@/src/prisma/db";

type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";

const statusStyles: Record<BookingStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  ACTIVE: "bg-emerald-100 text-emerald-700",
  COMPLETED: "bg-slate-100 text-slate-700",
  CANCELLED: "bg-red-100 text-red-700",
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatCurrency(amount: unknown) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

async function BookingsContent() {
  await connection();

  const [bookings, customers, cars] = await Promise.all([
    db.orm.public.Booking.all(),
    db.orm.public.Customer.all(),
    db.orm.public.Car.all(),
  ]);

  const sortedBookings = [...bookings].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const activeBookings = bookings.filter(
    (booking) => booking.status === "ACTIVE"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage reservations and rental schedules.
          </p>
        </div>

        <Link
          href="/admin/bookings/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Booking
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Bookings", value: bookings.length },
          { label: "Pending", value: pendingBookings },
          { label: "Confirmed", value: confirmedBookings },
          { label: "Active Rentals", value: activeBookings },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900">
            All Bookings
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {bookings.length} booking records
          </p>
        </div>

        {sortedBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <CalendarDays size={36} className="text-slate-300" />

            <h3 className="mt-4 font-semibold text-slate-900">
              No bookings yet
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Your reservations will appear here once you create
              your first booking.
            </p>

            <Link
              href="/admin/bookings/new"
              className="mt-5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Create your first booking
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Booking</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Vehicle</th>
                  <th className="px-5 py-4">Rental Period</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {sortedBookings.map((booking) => {
                  const customer = customers.find(
                    (item) => item.id === booking.customerId
                  );

                  const car = cars.find(
                    (item) => item.id === booking.carId
                  );

                  return (
                    <tr key={booking.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <Link
                        href={`/admin/bookings/${booking.id}`}
                        className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                        >
                        {booking.bookingCode}
                        </Link>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatDate(new Date(booking.createdAt))}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <UserRound
                            size={17}
                            className="shrink-0 text-slate-400"
                          />
                          <div>
                            <p className="font-medium text-slate-900">
                              {customer?.name ?? `Customer #${booking.customerId}`}
                            </p>
                            <p className="text-xs text-slate-500">
                              {customer?.phone ?? "No phone available"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <CarFront
                            size={19}
                            className="shrink-0 text-slate-400"
                          />
                          <div>
                            <p className="font-medium text-slate-900">
                              {car
                                ? `${car.make} ${car.model}`
                                : `Car #${booking.carId}`}
                            </p>
                            <p className="text-xs text-slate-500">
                              {car?.registrationNumber ?? "Vehicle unavailable"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(new Date(booking.startDate))}
                        <span className="mx-1 text-slate-400">–</span>
                        {formatDate(new Date(booking.endDate))}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">
                        {formatCurrency(booking.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[booking.status as BookingStatus]}`}
                        >
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading bookings...
        </div>
      }
    >
      <BookingsContent />
    </Suspense>
  );
}
