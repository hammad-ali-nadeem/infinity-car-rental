
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  CarFront,
  CalendarCheck,
  Clock,
  Wallet,
  ArrowUpRight,
  CheckCircle2,
  PlayCircle,
} from "lucide-react";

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

async function DashboardContent() {
  await connection();

  const [cars, bookings, payments] = await Promise.all([
    db.orm.public.Car.all(),
    db.orm.public.Booking.all(),
    db.orm.public.Payment.all(),
  ]);

  const availableCars = cars.filter(
    (car) => car.status === "AVAILABLE"
  ).length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const activeRentals = bookings.filter(
    (booking) => booking.status === "ACTIVE"
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const completedPayments = payments.filter(
    (payment) => payment.status === "COMPLETED"
  );

  const refundedPayments = payments.filter(
    (payment) => payment.status === "REFUNDED"
  );

  const totalRevenue =
    completedPayments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0
    ) -
    refundedPayments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0
    );

  const stats = [
    {
      label: "Total Cars",
      value: cars.length.toString(),
      description: `${availableCars} currently available`,
      icon: CarFront,
      href: "/admin/cars",
    },
    {
      label: "Total Bookings",
      value: bookings.length.toString(),
      description: "All booking records",
      icon: CalendarCheck,
      href: "/admin/bookings",
    },
    {
      label: "Pending Bookings",
      value: pendingBookings.toString(),
      description: "Awaiting confirmation",
      icon: Clock,
      href: "/admin/bookings",
    },
    {
      label: "Total Revenue",
      value: currency.format(totalRevenue),
      description: "Net recorded payments",
      icon: Wallet,
      href: "/admin/payments",
    },
  ];

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const recentBookingDetails = await Promise.all(
    recentBookings.map(async (booking) => {
      const [customer, car] = await Promise.all([
        db.orm.public.Customer
          .where({ id: booking.customerId })
          .first(),
        db.orm.public.Car
          .where({ id: booking.carId })
          .first(),
      ]);

      return { booking, customer, car };
    })
  );

  const upcomingBookings = bookings.filter(
    (booking) =>
      booking.status === "CONFIRMED" &&
      new Date(booking.startDate).getTime() >= Date.now()
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Here's an overview of your rental business.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                  <Icon size={22} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-slate-300"
                />
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                {stat.label}
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                {stat.description}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-3 text-green-600">
              <CheckCircle2 size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Available Cars
              </p>
              <p className="text-xl font-bold text-slate-900">
                {availableCars}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <PlayCircle size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Active Rentals
              </p>
              <p className="text-xl font-bold text-slate-900">
                {activeRentals}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-orange-50 p-3 text-orange-600">
              <CalendarCheck size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Upcoming Rentals
              </p>
              <p className="text-xl font-bold text-slate-900">
                {upcomingBookings}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Recent Bookings
            </h2>

            <Link
              href="/admin/bookings"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>
          </div>

          {recentBookingDetails.length === 0 ? (
            <div className="flex min-h-48 flex-col items-center justify-center px-5 text-center">
              <CalendarCheck size={32} className="text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-600">
                No bookings yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                New booking records will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentBookingDetails.map(
                ({ booking, customer, car }) => (
                  <div
                    key={booking.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">
                        {customer?.name ?? "Unknown customer"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {booking.bookingCode} ·{" "}
                        {car
                          ? `${car.make} ${car.model}`
                          : "Vehicle unavailable"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {dateFormat.format(
                          new Date(booking.startDate)
                        )}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-slate-900">
                        {currency.format(
                          Number(booking.totalAmount)
                        )}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {booking.status}
                      </span>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Fleet Overview
            </h2>
          </div>

          <div className="space-y-5 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">
                Total Vehicles
              </span>
              <span className="font-semibold text-slate-900">
                {cars.length}
              </span>
            </div>

            {[
              {
                label: "Available",
                count: availableCars,
                color: "bg-green-500",
              },
              {
                label: "Maintenance",
                count: cars.filter(
                  (car) => car.status === "MAINTENANCE"
                ).length,
                color: "bg-orange-500",
              },
              {
                label: "Inactive",
                count: cars.filter(
                  (car) => car.status === "INACTIVE"
                ).length,
                color: "bg-slate-400",
              },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    {item.label}
                  </span>
                  <span className="font-medium text-slate-900">
                    {item.count}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: `${
                        cars.length > 0
                          ? (item.count / cars.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}

            <div className="border-t border-slate-100 pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">
                  Confirmed Bookings
                </span>
                <span className="font-semibold text-slate-900">
                  {confirmedBookings}
                </span>
              </div>
            </div>

            <Link
              href="/admin/cars"
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Manage fleet
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
