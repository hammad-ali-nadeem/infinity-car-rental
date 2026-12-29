
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CarFront,
  UserRound,
} from "lucide-react";

import { db } from "@/src/prisma/db";
import InspectionGallery from "@/src/features/bookings/components/inspection-gallery";
import { updateBookingStatus } from "@/src/features/bookings/actions";
import PaymentSection from "@/src/features/payments/components/payment-section";

type PageProps = {
  params: Promise<{ id: string }>;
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

async function BookingDetailsContent({ params }: PageProps) {
  await connection();

  const { id } = await params;
  const bookingId = Number(id);

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    notFound();
  }

  const booking = await db.orm.public.Booking
    .where({ id: bookingId })
    .first();

  if (!booking) {
    notFound();
  }

  const [customer, car] = await Promise.all([
    db.orm.public.Customer.where({ id: booking.customerId }).first(),
    db.orm.public.Car.where({ id: booking.carId }).first(),
  ]);
  const allPayments = await db.orm.public.Payment.all();

const bookingPayments = allPayments
  .filter((payment) => payment.bookingId === bookingId)
  .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
const [allInspections, allUsers] = await Promise.all([
  db.orm.public.BookingInspection.all(),
  db.orm.public.User.all(),
]);

const bookingInspections = allInspections.filter(
  (inspection) => inspection.bookingId === bookingId
);

const inspectionIds = bookingInspections.map(
  (inspection) => inspection.id
);

const allInspectionImages =
  await db.orm.public.BookingInspectionImage.all();

const pickupRecord = bookingInspections.find(
  (inspection) => inspection.type === "PICKUP"
);

const returnRecord = bookingInspections.find(
  (inspection) => inspection.type === "RETURN"
);

function prepareInspection(
  inspection: (typeof bookingInspections)[number] | undefined
) {
  if (!inspection) return null;

  const staff = allUsers.find(
    (user) => user.id === inspection.inspectedById
  );

  return {
    id: inspection.id,
    notes: inspection.notes,
    inspectedAt: inspection.inspectedAt,
    inspectedByName: staff?.name ?? null,
    images: allInspectionImages
      .filter((image) => image.inspectionId === inspection.id)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((image) => ({
        id: image.id,
        imageUrl: image.imageUrl,
        altText: image.altText,
      })),
  };
}

const pickupInspection = prepareInspection(pickupRecord);
const returnInspection = prepareInspection(returnRecord);
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to bookings
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {booking.bookingCode}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
            Booking details and vehicle information.
            </p>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
            <span
            className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[booking.status as BookingStatus]}`}
            >
            {booking.status}
            </span>

            {booking.status === "PENDING" && (
            <form action={updateBookingStatus} className="flex flex-wrap gap-2">
                <input type="hidden" name="bookingId" value={booking.id} />
                <button
                type="submit"
                name="status"
                value="CONFIRMED"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                Confirm booking
                </button>
                <button
                type="submit"
                name="status"
                value="CANCELLED"
                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                Cancel booking
                </button>
            </form>
            )}

            {booking.status === "CONFIRMED" && (
            <form action={updateBookingStatus} className="flex flex-wrap gap-2">
                <input type="hidden" name="bookingId" value={booking.id} />
                <button
                type="submit"
                name="status"
                value="ACTIVE"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                Start rental
                </button>
                <button
                type="submit"
                name="status"
                value="CANCELLED"
                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                Cancel booking
                </button>
            </form>
            )}

            {booking.status === "ACTIVE" && (
            <form action={updateBookingStatus} className="flex flex-wrap gap-2">
                <input type="hidden" name="bookingId" value={booking.id} />
                <button
                type="submit"
                name="status"
                value="COMPLETED"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
                >
                Complete rental
                </button>
            </form>
            )}
        </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <UserRound size={19} className="text-slate-500" />
            <h2 className="font-semibold text-slate-900">
              Customer Information
            </h2>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <p className="text-xs text-slate-500">Customer Name</p>
              <p className="mt-1 font-medium text-slate-900">
                {customer?.name ?? "Customer unavailable"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Phone</p>
              <p className="mt-1 font-medium text-slate-900">
                {customer?.phone ?? "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Email</p>
              <p className="mt-1 font-medium text-slate-900">
                {customer?.email || "—"}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <CarFront size={20} className="text-slate-500" />
            <h2 className="font-semibold text-slate-900">
              Vehicle Information
            </h2>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <p className="text-xs text-slate-500">Vehicle</p>
              <p className="mt-1 font-medium text-slate-900">
                {car ? `${car.make} ${car.model} (${car.year})` : "Vehicle unavailable"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Registration Number</p>
              <p className="mt-1 font-medium text-slate-900">
                {car?.registrationNumber ?? "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Daily Rate</p>
              <p className="mt-1 font-medium text-slate-900">
                {formatCurrency(booking.dailyRate)}
              </p>
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <CalendarDays size={19} className="text-slate-500" />
          <h2 className="font-semibold text-slate-900">
            Rental Information
          </h2>
        </div>

        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">Pickup Date</p>
            <p className="mt-1 font-medium text-slate-900">
              {formatDate(new Date(booking.startDate))}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Return Date</p>
            <p className="mt-1 font-medium text-slate-900">
              {formatDate(new Date(booking.endDate))}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Total Amount</p>
            <p className="mt-1 font-semibold text-slate-900">
              {formatCurrency(booking.totalAmount)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Pickup Location</p>
            <p className="mt-1 font-medium text-slate-900">
              {booking.pickupLocation || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Drop-off Location</p>
            <p className="mt-1 font-medium text-slate-900">
              {booking.dropoffLocation || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Created</p>
            <p className="mt-1 font-medium text-slate-900">
              {formatDate(new Date(booking.createdAt))}
            </p>
          </div>
        </div>

        {booking.notes && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">Booking Notes</p>
            <p className="mt-1 text-sm text-slate-700">
              {booking.notes}
            </p>
          </div>
        )}
      </section>
        <PaymentSection
        bookingId={bookingId}
        totalAmount={booking.totalAmount}
        payments={bookingPayments}
        />
      <section className="space-y-4">
        <div>
            <h2 className="text-xl font-semibold text-slate-900">
            Vehicle Inspections
            </h2>
            <p className="mt-1 text-sm text-slate-500">
            Optional pickup and return inspections. You can save photos and
            notes separately or skip either inspection entirely.
            </p>
        </div>

        <InspectionGallery
            bookingId={bookingId}
            pickupInspection={pickupInspection}
            returnInspection={returnInspection}
        />
        </section>
    </div>
  );
}

export default function BookingDetailsPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading booking details...
        </div>
      }
    >
      <BookingDetailsContent params={props.params} />
    </Suspense>
  );
}
