
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { z } from "zod";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import {
  uploadPrivateDocument,
  deletePrivateDocument,
} from "@/src/lib/storage";

const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;

const ALLOWED_DOCUMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const customerSchema = z.object({
  name: z.string().trim().min(1, "Customer name is required."),
  phone: z.string().trim().min(1, "Phone number is required."),
  email: z.string().trim(),
  address: z.string().trim(),
  notes: z.string().trim(),
  cnicNumber: z.string().trim(),
});

function customerError(message: string): never {
  redirect(`/admin/customers/new?error=${encodeURIComponent(message)}`);
}

function editCustomerError(customerId: number, message: string): never {
  redirect(
    `/admin/customers/${customerId}/edit?error=${encodeURIComponent(message)}`
  );
}

async function validateCnicImage(
  value: FormDataEntryValue | null
): Promise<File | null> {
  if (!(value instanceof File) || value.size === 0) {
    return null;
  }

  if (!ALLOWED_DOCUMENT_TYPES.includes(value.type)) {
    throw new Error("CNIC images must be JPEG, PNG or WebP.");
  }

  if (value.size > MAX_DOCUMENT_SIZE) {
    throw new Error("Each CNIC image must not exceed 5 MB.");
  }

  return value;
}

async function cleanupPrivateFiles(keys: string[]) {
  for (const key of keys) {
    try {
      await deletePrivateDocument(key);
    } catch (error) {
      console.error("Private document cleanup failed:", error);
    }
  }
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
    cnicNumber: formData.get("cnicNumber") ?? "",
  });

  if (!parsed.success) {
    customerError("Please enter valid customer information.");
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

  let frontImage: File | null;
  let backImage: File | null;

  try {
    frontImage = await validateCnicImage(formData.get("cnicFront"));
    backImage = await validateCnicImage(formData.get("cnicBack"));
  } catch (error) {
    customerError(
      error instanceof Error ? error.message : "Invalid CNIC image."
    );
  }

  const uploadedKeys: string[] = [];

  let frontKey: string | null = null;
  let backKey: string | null = null;

  try {
    if (frontImage) {
      frontKey = `customers/${randomUUID()}/cnic-front`;
      await uploadPrivateDocument(frontKey, frontImage);
      uploadedKeys.push(frontKey);
    }

    if (backImage) {
      backKey = `customers/${randomUUID()}/cnic-back`;
      await uploadPrivateDocument(backKey, backImage);
      uploadedKeys.push(backKey);
    }

    await db.orm.public.Customer.create({
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      address: data.address || null,
      notes: data.notes || null,
      cnicNumber: data.cnicNumber || null,
      cnicFrontKey: frontKey,
      cnicBackKey: backKey,
    });
  } catch (error) {
    await cleanupPrivateFiles(uploadedKeys);

    console.error("Create customer error:", error);

    customerError("Could not save customer or CNIC documents.");
  }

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
    cnicNumber: formData.get("cnicNumber") ?? "",
  });

  if (!parsed.success) {
    editCustomerError(
      customerId,
      "Please enter valid customer information."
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
    editCustomerError(
      customerId,
      "Another customer already uses this phone number."
    );
  }

  let frontImage: File | null;
  let backImage: File | null;

  try {
    frontImage = await validateCnicImage(formData.get("cnicFront"));
    backImage = await validateCnicImage(formData.get("cnicBack"));
  } catch (error) {
    editCustomerError(
      customerId,
      error instanceof Error ? error.message : "Invalid CNIC image."
    );
  }

  const removeFront = formData.get("removeCnicFront") === "true";
  const removeBack = formData.get("removeCnicBack") === "true";

  let frontKey = customer.cnicFrontKey;
  let backKey = customer.cnicBackKey;

  const uploadedKeys: string[] = [];

  try {
    if (frontImage) {
      frontKey = `customers/${customerId}/cnic-front/${randomUUID()}`;
      await uploadPrivateDocument(frontKey, frontImage);
      uploadedKeys.push(frontKey);
    } else if (removeFront) {
      frontKey = null;
    }

    if (backImage) {
      backKey = `customers/${customerId}/cnic-back/${randomUUID()}`;
      await uploadPrivateDocument(backKey, backImage);
      uploadedKeys.push(backKey);
    } else if (removeBack) {
      backKey = null;
    }

    const updated = await db.orm.public.Customer
      .where({ id: customerId })
      .updateFirst({
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        address: data.address || null,
        notes: data.notes || null,
        cnicNumber: data.cnicNumber || null,
        cnicFrontKey: frontKey,
        cnicBackKey: backKey,
      });

    if (!updated) {
      throw new Error("Customer could not be updated.");
    }
  } catch (error) {
    await cleanupPrivateFiles(uploadedKeys);

    console.error("Update customer error:", error);

    editCustomerError(
      customerId,
      "Could not update customer or CNIC documents."
    );
  }

  // Delete replaced or removed files only after the database update succeeds.
  const oldKeysToDelete: string[] = [];

  if (
    customer.cnicFrontKey &&
    customer.cnicFrontKey !== frontKey
  ) {
    oldKeysToDelete.push(customer.cnicFrontKey);
  }

  if (
    customer.cnicBackKey &&
    customer.cnicBackKey !== backKey
  ) {
    oldKeysToDelete.push(customer.cnicBackKey);
  }

  await cleanupPrivateFiles(oldKeysToDelete);

  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${customerId}`);
  revalidatePath(`/admin/customers/${customerId}/edit`);

  redirect(`/admin/customers/${customerId}/edit?updated=1`);
}
