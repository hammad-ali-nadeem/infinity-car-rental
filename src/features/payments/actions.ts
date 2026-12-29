
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { BigNumber } from "@prisma/orm-postgres/runtime";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

const paymentSchema = z.object({
  bookingId: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive(),
  method: z.enum(["CASH", "BANK_TRANSFER", "ONLINE"]),
  transactionReference: z.string().trim().max(150).optional(),
  notes: z.string().trim().max(1000).optional(),
});


export async function createPayment(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const parsed = paymentSchema.safeParse({
    bookingId: formData.get("bookingId"),
    amount: formData.get("amount"),
    method: formData.get("method"),
    transactionReference: formData.get("transactionReference") || undefined,
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    redirect("/admin/bookings");
  }

  const {
    bookingId,
    amount,
    method,
    transactionReference,
    notes,
  } = parsed.data;

  const booking = await db.orm.public.Booking
    .where({ id: bookingId })
    .first();

  if (!booking || booking.status === "CANCELLED") {
    redirect("/admin/bookings");
  }

  const allPayments = await db.orm.public.Payment.all();

  const completedPayments = allPayments.filter(
    (payment) =>
      payment.bookingId === bookingId &&
      payment.status === "COMPLETED"
  );

  // Work in paisa (integer cents) to avoid floating-point errors.
  const totalAmount = Math.round(Number(booking.totalAmount) * 100);

  const paidAmount = completedPayments.reduce(
    (total, payment) =>
      total + Math.round(Number(payment.amount) * 100),
    0
  );

  const paymentAmount = Math.round(amount * 100);

  if (
    !Number.isFinite(totalAmount) ||
    !Number.isFinite(paymentAmount) ||
    paymentAmount <= 0 ||
    Math.abs(amount * 100 - paymentAmount) > 0.000001 ||
    paymentAmount > totalAmount - paidAmount
  ) {
    redirect(`/admin/bookings/${bookingId}`);
  }

  await db.orm.public.Payment.create({
    bookingId,
    amount: new BigNumber(paymentAmount / 100),
    method,
    status: "COMPLETED",
    transactionReference: transactionReference || null,
    notes: notes || null,
    paidAt: new Date(),
  });

  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");

  redirect(`/admin/bookings/${bookingId}`);
}


type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";

const allowedPaymentTransitions: Record<
  PaymentStatus,
  readonly PaymentStatus[]
> = {
  PENDING: ["COMPLETED", "FAILED"],
  COMPLETED: ["REFUNDED"],
  FAILED: [],
  REFUNDED: [],
};

export async function updatePaymentStatus(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const paymentId = Number(formData.get("paymentId"));
  const nextStatus = String(formData.get("status")) as PaymentStatus;

  if (!Number.isInteger(paymentId) || paymentId <= 0) {
    redirect("/admin/bookings");
  }

  const validStatuses: PaymentStatus[] = [
    "PENDING",
    "COMPLETED",
    "FAILED",
    "REFUNDED",
  ];

  if (!validStatuses.includes(nextStatus)) {
    redirect("/admin/bookings");
  }

  const payment = await db.orm.public.Payment
    .where({ id: paymentId })
    .first();

  if (!payment) {
    redirect("/admin/bookings");
  }

  const currentStatus = payment.status as PaymentStatus;

  if (!allowedPaymentTransitions[currentStatus].includes(nextStatus)) {
    redirect(`/admin/bookings/${payment.bookingId}`);
  }

  const updated = await db.orm.public.Payment
    .where({ id: paymentId })
    .updateFirst({
      status: nextStatus,
    });

  if (!updated) {
    redirect(`/admin/bookings/${payment.bookingId}`);
  }

  revalidatePath(`/admin/bookings/${payment.bookingId}`);
  revalidatePath("/admin/bookings");

  redirect(`/admin/bookings/${payment.bookingId}`);
}
