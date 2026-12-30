
"use server";

import { z } from "zod";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

export type GlobalSearchResult = {
  id: string;
  type: "Car" | "Customer" | "Booking" | "Payment";
  title: string;
  subtitle: string;
  href: string;
};

const searchSchema = z.string().trim().min(2).max(80);

export async function searchAdminRecords(
  input: string
): Promise<GlobalSearchResult[]> {
  const session = await auth();

  if (!session?.user) {
    return [];
  }

  const parsed = searchSchema.safeParse(input);

  if (!parsed.success) {
    return [];
  }

  const query = parsed.data.toLowerCase();

  const [cars, customers, bookings, payments] = await Promise.all([
    db.orm.public.Car.all(),
    db.orm.public.Customer.all(),
    db.orm.public.Booking.all(),
    db.orm.public.Payment.all(),
  ]);

  const customerMap = new Map(
    customers.map((customer) => [customer.id, customer])
  );

  const carMap = new Map(
    cars.map((car) => [car.id, car])
  );

  const bookingMap = new Map(
    bookings.map((booking) => [booking.id, booking])
  );

  const matches = (values: unknown[]) =>
    values.some(
      (value) =>
        value != null &&
        String(value).toLowerCase().includes(query)
    );

  const results: GlobalSearchResult[] = [];

  for (const car of cars) {
    if (
      matches([
        car.make,
        car.model,
        car.registrationNumber,
        car.year,
      ])
    ) {
      results.push({
        id: `car-${car.id}`,
        type: "Car",
        title: `${car.make} ${car.model}`,
        subtitle: car.registrationNumber,
        href: `/admin/cars/${car.id}/edit`,
      });
    }
  }

  for (const customer of customers) {
    if (
      matches([
        customer.name,
        customer.phone,
        customer.email,
      ])
    ) {
      results.push({
        id: `customer-${customer.id}`,
        type: "Customer",
        title: customer.name,
        subtitle: customer.phone,
        href: `/admin/customers/${customer.id}`,
      });
    }
  }

  for (const booking of bookings) {
    const customer = customerMap.get(booking.customerId);
    const car = carMap.get(booking.carId);

    if (
      matches([
        booking.bookingCode,
        booking.status,
        customer?.name,
        customer?.phone,
        car?.make,
        car?.model,
        car?.registrationNumber,
      ])
    ) {
      results.push({
        id: `booking-${booking.id}`,
        type: "Booking",
        title: booking.bookingCode,
        subtitle: `${customer?.name ?? "Unknown customer"} · ${car ? `${car.make} ${car.model}` : "Vehicle unavailable"}`,
        href: `/admin/bookings/${booking.id}`,
      });
    }
  }

  for (const payment of payments) {
    const booking = bookingMap.get(payment.bookingId);

    if (
      matches([
        payment.id,
        payment.transactionReference,
        payment.method,
        payment.status,
        booking?.bookingCode,
      ])
    ) {
      results.push({
        id: `payment-${payment.id}`,
        type: "Payment",
        title: `Payment #${payment.id}`,
        subtitle: `${booking?.bookingCode ?? `Booking #${payment.bookingId}`} · ${payment.method.replaceAll("_", " ")}`,
        href: booking
          ? `/admin/bookings/${booking.id}`
          : "/admin/payments",
      });
    }
  }

  return results.slice(0, 12);
}
