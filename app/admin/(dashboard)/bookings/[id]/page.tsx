
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CarFront,
  UserRound,
  FileText,
  Upload,
  CheckCircle2,
} from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import InspectionGallery from "@/src/features/bookings/components/inspection-gallery";
import {
  updateBookingStatus,
  uploadSignedAgreement,
} from "@/src/features/bookings/actions";
import PaymentSection from "@/src/features/payments/components/payment-section";
import { getPrivateDocumentUrl } from "@/src/lib/storage";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{
    agreementUploaded?: string;
    agreementError?: string;
  }>;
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

const agreementErrorMessages: Record<string, string> = {
  alreadyUploaded: "A signed agreement has already been uploaded.",
  missingFile: "Please select a signed agreement file.",
  invalidFile: "Only PDF, JPG, PNG and WebP files are allowed.",
  fileTooLarge: "The file must not exceed 10 MB.",
  uploadFailed: "The agreement could not be saved. Please try again.",
};

async function BookingDetailsContent({
  params,
  searchParams,
}: PageProps) {
  await connection();

  const { id } = await params;
  const query = searchParams ? await searchParams : {};

  const bookingId = Number(id);

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    notFound();
  }

  const session = await auth();

  if (!session?.user) {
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

  const isAdmin = session.user.role === "ADMIN";
  const hasSignedAgreement = Boolean(booking.signedAgreementKey);

  const signedAgreementUrl = hasSignedAgreement
    ? await getPrivateDocumentUrl(booking.signedAgreementKey!)
    : null;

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
              <form
                action={updateBookingStatus}
                className="flex flex-wrap gap-2"
              >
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
              <form
                action={updateBookingStatus}
                className="flex flex-wrap gap-2"
              >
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
              <form
                action={updateBookingStatus}
                className="flex flex-wrap gap-2"
              >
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

            <div>
              <p className="text-xs text-slate-500">CNIC Number</p>
              <p className="mt-1 font-medium text-slate-900">
                {customer?.cnicNumber || "—"}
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
                {car
                  ? `${car.make} ${car.model} (${car.year})`
                  : "Vehicle unavailable"}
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

      {/* Rental Agreement */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <FileText size={19} className="text-slate-500" />
          <h2 className="font-semibold text-slate-900">
            Rental Agreement
          </h2>
        </div>

        {hasSignedAgreement ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3 rounded-lg bg-emerald-50 p-4">
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0 text-emerald-600"
              />
              <div>
                <p className="font-medium text-emerald-800">
                  Signed agreement uploaded
                </p>
                <p className="mt-1 text-sm text-emerald-700">
                  {booking.signedAgreementFileName}
                </p>
              </div>
            </div>

            {signedAgreementUrl && (
              <a
                href={signedAgreementUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
              >
                <FileText size={16} />
                View signed agreement
              </a>
            )}

            <p className="text-xs text-slate-500">
              The generated agreement and upload controls are unavailable
              because the signed document has been saved.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            <div>
              <p className="text-sm font-medium text-slate-900">
                Generate rental agreement
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Choose the contract language. You can print the agreement
                and get it signed by the customer.
              </p>

              <div className="mt-3 flex flex-wrap gap-3">
                <Link
                  href={`/admin/bookings/${bookingId}/contract?language=ENGLISH`}
                  target="_blank"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <FileText size={16} />
                  English contract
                </Link>

                <Link
                  href={`/admin/bookings/${bookingId}/contract?language=URDU`}
                  target="_blank"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <FileText size={16} />
                  Urdu contract
                </Link>
              </div>
            </div>

            {isAdmin && (
              <div className="border-t border-slate-100 pt-5">
                <p className="text-sm font-medium text-slate-900">
                  Upload signed agreement
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Upload the signed scan or photograph after printing the
                  agreement. Accepted formats: PDF, JPG, PNG and WebP.
                  Maximum size: 10 MB.
                </p>

                <form
                  action={uploadSignedAgreement}
                  className="mt-4 space-y-3"
                >
                  <input
                    type="hidden"
                    name="bookingId"
                    value={bookingId}
                  />

                  <input
                    type="file"
                    name="signedAgreement"
                    accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                    required
                    className="block w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-700"
                  />

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    <Upload size={16} />
                    Upload signed agreement
                  </button>
                </form>

                {query.agreementUploaded === "1" && (
                  <p className="mt-3 text-sm font-medium text-emerald-700">
                    Signed agreement uploaded successfully.
                  </p>
                )}

                {query.agreementError &&
                  agreementErrorMessages[query.agreementError] && (
                    <p className="mt-3 text-sm font-medium text-red-600">
                      {agreementErrorMessages[query.agreementError]}
                    </p>
                  )}
              </div>
            )}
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
      <BookingDetailsContent
        params={props.params}
        searchParams={props.searchParams}
      />
    </Suspense>
  );
}
