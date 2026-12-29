
"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { BigNumber } from "@prisma/orm-postgres/runtime";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

const bookingSchema = z.object({
  carId: z.coerce.number().int().positive(),
  customerId: z.string(),
  customerName: z.string().trim(),
  customerPhone: z.string().trim(),
  customerEmail: z.string().trim(),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  pickupLocation: z.string().trim(),
  dropoffLocation: z.string().trim(),
  notes: z.string().trim(),
});

function bookingError(message: string): never {
  redirect(`/admin/bookings/new?error=${encodeURIComponent(message)}`);
}

export async function createBooking(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const parsed = bookingSchema.safeParse({
    carId: formData.get("carId"),
    customerId: formData.get("customerId") ?? "",
    customerName: formData.get("customerName") ?? "",
    customerPhone: formData.get("customerPhone") ?? "",
    customerEmail: formData.get("customerEmail") ?? "",
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    pickupLocation: formData.get("pickupLocation") ?? "",
    dropoffLocation: formData.get("dropoffLocation") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    bookingError("Please check the booking details.");
  }

  const data = parsed.data;

  const startDate = new Date(`${data.startDate}T00:00:00.000Z`);
  const endDate = new Date(`${data.endDate}T00:00:00.000Z`);

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime()) ||
    endDate <= startDate
  ) {
    bookingError("Return date must be after pickup date.");
  }

  const rentalDays = Math.ceil(
    (endDate.getTime() - startDate.getTime()) / 86400000
  );

  if (rentalDays < 1) {
    bookingError("Rental must be at least one day.");
  }

  // Verify the selected car using the database.
  const car = await db.orm.public.Car
    .where({ id: data.carId })
    .first();

  if (!car || car.status !== "AVAILABLE") {
    bookingError("This vehicle is no longer available.");
  }

  // Check all bookings that block vehicle availability.
  const existingBookings = await db.orm.public.Booking.all();

  const blockingStatuses = [
    "PENDING",
    "CONFIRMED",
    "ACTIVE",
  ];

  const hasConflict = existingBookings.some((booking) => {
    if (
      booking.carId !== car.id ||
      !blockingStatuses.includes(booking.status)
    ) {
      return false;
    }

    return (
      new Date(booking.startDate) < endDate &&
      new Date(booking.endDate) > startDate
    );
  });

  if (hasConflict) {
    bookingError("This vehicle is already booked for the selected dates.");
  }

  // Find an existing customer or create a new one.
  let customer;

  if (data.customerId) {
    const customerId = Number(data.customerId);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      bookingError("Please select a valid customer.");
    }

    customer = await db.orm.public.Customer
      .where({ id: customerId })
      .first();

    if (!customer) {
      bookingError("Selected customer was not found.");
    }
  } else {
    if (!data.customerName || !data.customerPhone) {
      bookingError("Customer name and phone are required.");
    }

    customer = await db.orm.public.Customer
      .where({ phone: data.customerPhone })
      .first();

    if (!customer) {
      customer = await db.orm.public.Customer.create({
        name: data.customerName,
        phone: data.customerPhone,
        email: data.customerEmail || null,
      });
    }
  }

  const dailyRate = new BigNumber(String(car.dailyRate));
  const totalAmount = new BigNumber(
    String(Number(car.dailyRate) * rentalDays)
  );

  const bookingCode = `ICR-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`;

  await db.orm.public.Booking.create({
    bookingCode,
    customerId: customer.id,
    carId: car.id,
    status: "PENDING",
    startDate,
    endDate,
    dailyRate,
    totalAmount,
    pickupLocation: data.pickupLocation || null,
    dropoffLocation: data.dropoffLocation || null,
    notes: data.notes || null,
  });

  revalidatePath("/admin/bookings");
  revalidatePath("/admin/cars");

  redirect("/admin/bookings");
}


type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";

const allowedStatusTransitions: Record<
  BookingStatus,
  readonly BookingStatus[]
> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["ACTIVE", "CANCELLED"],
  ACTIVE: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export async function updateBookingStatus(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const bookingId = Number(formData.get("bookingId"));
  const nextStatus = String(formData.get("status")) as BookingStatus;

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    redirect("/admin/bookings");
  }

  const validStatuses: BookingStatus[] = [
    "PENDING",
    "CONFIRMED",
    "ACTIVE",
    "COMPLETED",
    "CANCELLED",
  ];

  if (!validStatuses.includes(nextStatus)) {
    redirect(`/admin/bookings/${bookingId}`);
  }

  const booking = await db.orm.public.Booking
    .where({ id: bookingId })
    .first();

  if (!booking) {
    redirect("/admin/bookings");
  }

  const currentStatus = booking.status as BookingStatus;

  if (!allowedStatusTransitions[currentStatus].includes(nextStatus)) {
    redirect(`/admin/bookings/${bookingId}`);
  }

  const updated = await db.orm.public.Booking
    .where({ id: bookingId })
    .updateFirst({ status: nextStatus });

  if (!updated) {
    redirect(`/admin/bookings/${bookingId}`);
  }

  revalidatePath("/admin/bookings");
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/cars");

  redirect(`/admin/bookings/${bookingId}`);
}
