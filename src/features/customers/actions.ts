
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

const customerSchema = z.object({
  name: z.string().trim().min(1, "Customer name is required."),
  phone: z.string().trim().min(1, "Phone number is required."),
  email: z.string().trim(),
  address: z.string().trim(),
  notes: z.string().trim(),
});

function customerError(message: string): never {
  redirect(`/admin/customers/new?error=${encodeURIComponent(message)}`);
}

export async function createCustomer(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const parsed = customerSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? "",
    address: formData.get("address") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    customerError("Please enter a valid name and phone number.");
  }

  const data = parsed.data;

  const existingCustomer = await db.orm.public.Customer
    .where({ phone: data.phone })
    .first();

  if (existingCustomer) {
    customerError(
      "A customer with this phone number already exists. Please use the existing customer."
    );
  }

  await db.orm.public.Customer.create({
    name: data.name,
    phone: data.phone,
    email: data.email || null,
    address: data.address || null,
    notes: data.notes || null,
  });

  revalidatePath("/admin/customers");

  redirect("/admin/customers?created=1");
}
export async function updateCustomer(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const customerId = Number(formData.get("customerId"));

  if (!Number.isInteger(customerId) || customerId <= 0) {
    redirect("/admin/customers");
  }

  const parsed = customerSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? "",
    address: formData.get("address") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    redirect(
      `/admin/customers/${customerId}/edit?error=${encodeURIComponent(
        "Please enter a valid name and phone number."
      )}`
    );
  }

  const data = parsed.data;

  const customer = await db.orm.public.Customer
    .where({ id: customerId })
    .first();

  if (!customer) {
    redirect("/admin/customers");
  }

  const existingCustomer = await db.orm.public.Customer
    .where({ phone: data.phone })
    .first();

  if (existingCustomer && existingCustomer.id !== customerId) {
    redirect(
      `/admin/customers/${customerId}/edit?error=${encodeURIComponent(
        "Another customer already uses this phone number."
      )}`
    );
  }

  await db.orm.public.Customer
    .where({ id: customerId })
    .updateFirst({
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      address: data.address || null,
      notes: data.notes || null,
    });

  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${customerId}/edit`);

  redirect(`/admin/customers/${customerId}/edit?updated=1`);
}