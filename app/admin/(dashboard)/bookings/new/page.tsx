
import { connection } from "next/server";
import { Suspense } from "react";

import { db } from "@/src/prisma/db";
import { BookingForm } from "@/src/features/bookings/components/booking-form";

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

async function NewBookingContent({
  searchParams,
}: PageProps) {
  await connection();

  const [{ error }, cars, customers] = await Promise.all([
    searchParams,
    db.orm.public.Car.all(),
    db.orm.public.Customer.all(),
  ]);

  const availableCars = cars
    .filter((car) => car.status === "AVAILABLE")
    .map((car) => ({
      id: car.id,
      make: car.make,
      model: car.model,
      registrationNumber: car.registrationNumber,
      dailyRate: String(car.dailyRate),
    }));

  const existingCustomers = customers.map((customer) => ({
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    email: customer.email ?? "",
  }));

  return (
    <BookingForm
      cars={availableCars}
      customers={existingCustomers}
      error={error}
    />
  );
}

export default function NewBookingPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading booking form...
        </div>
      }
    >
      <NewBookingContent searchParams={props.searchParams} />
    </Suspense>
  );
}
