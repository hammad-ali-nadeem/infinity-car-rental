
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import { defaultContractTemplates } from "@/src/features/contracts/defaults";
import PrintButton from "./print-button";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ language?: string }>;
};

export default function BookingContractPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-100 p-8">
          <div className="mx-auto max-w-4xl rounded-lg bg-white p-8">
            Loading contract...
          </div>
        </main>
      }
    >
      <ContractContent {...props} />
    </Suspense>
  );
}

async function ContractContent({
  params,
  searchParams,
}: PageProps) {
  await connection();

  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const { language: requestedLanguage } = await searchParams;

  const bookingId = Number(id);

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    notFound();
  }

  const language = requestedLanguage === "URDU" ? "URDU" : "ENGLISH";

  const booking = await db.orm.public.Booking
    .where({ id: bookingId })
    .first();

  if (!booking) {
    notFound();
  }

  if (booking.signedAgreementKey) {
    redirect(`/admin/bookings/${bookingId}`);
  }

  const customer = await db.orm.public.Customer
    .where({ id: booking.customerId })
    .first();

  const car = await db.orm.public.Car
    .where({ id: booking.carId })
    .first();

  if (!customer || !car) {
    notFound();
  }

  const businessSettings = await db.orm.public.BusinessSettings
    .where({ id: 1 })
    .first();

  const savedTemplate = await db.orm.public.ContractTemplate
    .where({ language })
    .first();

  const defaultTemplate = defaultContractTemplates[language];

  const templateTitle = savedTemplate?.title ?? defaultTemplate.title;
  const templateContent = savedTemplate?.content ?? defaultTemplate.content;

  const locale = language === "URDU" ? "ur-PK" : "en-PK";
  const currency = businessSettings?.currency || "PKR";
  const timezone = businessSettings?.timezone || "Asia/Karachi";

  const formatDate = (value: Date) =>
    new Intl.DateTimeFormat(locale, {
      dateStyle: "long",
      timeZone: timezone,
    }).format(new Date(value));

  const formatMoney = (value: unknown) =>
    new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(value));

  const carName = [
    car.make,
    car.model,
    car.year ? String(car.year) : "",
  ]
    .filter(Boolean)
    .join(" ");

  const replacements: Record<string, string> = {
    businessName: businessSettings?.businessName || "Infinity Car Rental",
    businessPhone: businessSettings?.phone || "Not provided",
    businessAddress: businessSettings?.address || "Not provided",

    customerName: customer.name,
    customerPhone: customer.phone,
    cnicNumber: customer.cnicNumber || "Not provided",

    car: carName,
    registrationNumber: car.registrationNumber,

    bookingCode: booking.bookingCode,
    startDate: formatDate(booking.startDate),
    endDate: formatDate(booking.endDate),

    pickupLocation: booking.pickupLocation || "Not specified",
    dropoffLocation: booking.dropoffLocation || "Not specified",

    dailyRate: formatMoney(booking.dailyRate),
    totalAmount: formatMoney(booking.totalAmount),

    notes: booking.notes || "None",
  };

  const contractContent = templateContent.replace(
    /\{\{(\w+)\}\}/g,
    (placeholder, key: string) => replacements[key] ?? placeholder,
  );

  const isUrdu = language === "URDU";

  return (
    <main
      className="min-h-screen bg-gray-100 px-4 py-8 text-gray-900"
      dir={isUrdu ? "rtl" : "ltr"}
    >
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href={`/admin/bookings/${bookingId}`}
            className="text-sm font-medium text-blue-700 hover:underline"
          >
            {isUrdu ? "واپس بکنگ پر جائیں" : "← Back to booking"}
          </Link>

          <PrintButton />
        </div>

        <article className="min-h-[1050px] bg-white p-8 shadow-sm sm:p-12 print:min-h-0 print:p-0 print:shadow-none">
          <header className="mb-8 border-b border-gray-300 pb-6 text-center">
            <h1 className="text-2xl font-bold">
              {businessSettings?.businessName || "Infinity Car Rental"}
            </h1>

            {businessSettings?.phone && (
              <p className="mt-2 text-sm text-gray-600">
                {businessSettings.phone}
              </p>
            )}

            {businessSettings?.address && (
              <p className="mt-1 text-sm text-gray-600">
                {businessSettings.address}
              </p>
            )}
          </header>

          <h2 className="mb-8 text-center text-xl font-bold">
            {templateTitle}
          </h2>

          <div
            className={`whitespace-pre-wrap text-sm leading-8 text-gray-800 ${
              isUrdu ? "text-right" : "text-left"
            }`}
            style={{
              fontFamily: isUrdu
                ? '"Noto Nastaliq Urdu", "Noto Naskh Arabic", serif'
                : "Arial, sans-serif",
              unicodeBidi: "plaintext",
            }}
          >
            {contractContent}
          </div>

          <footer className="mt-12 border-t border-gray-300 pt-5 text-center text-xs text-gray-500">
            {booking.bookingCode}
          </footer>
        </article>

        <div className="mt-5 text-center text-xs text-gray-500 print:hidden">
          Review the agreement before printing and obtaining signatures.
        </div>
      </div>
    </main>
  );
}
