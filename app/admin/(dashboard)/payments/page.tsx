
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  CreditCard,
  Receipt,
  RotateCcw,
  Clock,
} from "lucide-react";

import { db } from "@/src/prisma/db";

type PaymentStatus =
  | "PENDING"
  | "COMPLETED"
  | "FAILED"
  | "REFUNDED";

const statusStyles: Record<PaymentStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  FAILED: "bg-red-100 text-red-700",
  REFUNDED: "bg-slate-100 text-slate-700",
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

async function PaymentsContent() {
  await connection();

  const [payments, bookings, customers, cars] = await Promise.all([
    db.orm.public.Payment.all(),
    db.orm.public.Booking.all(),
    db.orm.public.Customer.all(),
    db.orm.public.Car.all(),
  ]);

  const sortedPayments = [...payments].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );

  const completedPayments = payments.filter(
    (payment) => payment.status === "COMPLETED"
  );

  const refundedPayments = payments.filter(
    (payment) => payment.status === "REFUNDED"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "PENDING"
  );

  const totalReceived = completedPayments.reduce(
    (total, payment) => total + Number(payment.amount),
    0
  );

  const totalRefunded = refundedPayments.reduce(
    (total, payment) => total + Number(payment.amount),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Payments
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track payments, received amounts, and refunds across bookings.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Payment Records",
            value: payments.length,
            icon: Receipt,
          },
          {
            label: "Total Received",
            value: formatCurrency(totalReceived),
            icon: CreditCard,
          },
          {
            label: "Total Refunded",
            value: formatCurrency(totalRefunded),
            icon: RotateCcw,
          },
          {
            label: "Pending Payments",
            value: pendingPayments.length,
            icon: Clock,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {item.label}
                </p>
                <Icon size={19} className="text-slate-400" />
              </div>

              <p className="mt-3 text-2xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900">
            All Payments
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {payments.length} payment records
          </p>
        </div>

        {sortedPayments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <CreditCard size={36} className="text-slate-300" />

            <h3 className="mt-4 font-semibold text-slate-900">
              No payments yet
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Payments recorded against bookings will appear here.
            </p>

            <Link
              href="/admin/bookings"
              className="mt-5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              View Bookings
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Booking</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Method</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {sortedPayments.map((payment) => {
                  const booking = bookings.find(
                    (item) => item.id === payment.bookingId
                  );

                  const customer = booking
                    ? customers.find(
                        (item) => item.id === booking.customerId
                      )
                    : undefined;

                  const paymentStatus =
                    payment.status as PaymentStatus;

                  return (
                    <tr
                      key={payment.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          #{payment.id}
                        </p>
                        {payment.transactionReference && (
                          <p className="mt-1 text-xs text-slate-500">
                            Ref: {payment.transactionReference}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {booking ? (
                          <Link
                            href={`/admin/bookings/${booking.id}`}
                            className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            {booking.bookingCode}
                          </Link>
                        ) : (
                          <span className="text-slate-500">
                            Booking #{payment.bookingId}
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">
                          {customer?.name ?? "Unknown customer"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {customer?.phone ?? "No phone available"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {payment.method.replaceAll("_", " ")}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">
                        {formatCurrency(payment.amount)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(
                          new Date(payment.paidAt ?? payment.createdAt)
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[paymentStatus]}`}
                        >
                          {paymentStatus}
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

export default function PaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading payments...
        </div>
      }
    >
      <PaymentsContent />
    </Suspense>
  );
}
