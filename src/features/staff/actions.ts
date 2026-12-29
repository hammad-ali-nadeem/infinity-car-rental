
"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

const staffSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z.email().trim().toLowerCase(),
  phone: z.string().trim(),
  role: z.enum(["ADMIN", "EMPLOYEE"]),
});

async function requireAdmin() {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/admin/dashboard");
  }

  return session.user;
}

function staffError(message: string): never {
  redirect(
    `/admin/staff/new?error=${encodeURIComponent(message)}`
  );
}

export async function createStaff(formData: FormData) {
  await requireAdmin();

  const parsed = staffSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    role: formData.get("role"),
  });

  const password = formData.get("password");

  if (!parsed.success) {
    staffError("Please provide valid staff details.");
  }

  if (typeof password !== "string" || password.length < 8) {
    staffError("Password must contain at least 8 characters.");
  }

  const data = parsed.data;

  const existingUser = await db.orm.public.User
    .where({ email: data.email })
    .first();

  if (existingUser) {
    staffError("An account with this email already exists.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await db.orm.public.User.create({
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    passwordHash,
    role: data.role,
    isActive: true,
  });

  revalidatePath("/admin/staff");

  redirect("/admin/staff?created=1");
}

export async function updateStaff(formData: FormData) {
  const admin = await requireAdmin();

  const staffId = Number(formData.get("staffId"));

  if (!Number.isInteger(staffId) || staffId <= 0) {
    redirect("/admin/staff");
  }

  const parsed = staffSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    role: formData.get("role"),
  });

  if (!parsed.success) {
    redirect(
      `/admin/staff/${staffId}/edit?error=${encodeURIComponent(
        "Please provide valid staff details."
      )}`
    );
  }

  const data = parsed.data;

  const staff = await db.orm.public.User
    .where({ id: staffId })
    .first();

  if (!staff) {
    redirect("/admin/staff");
  }

  const isActive = formData.get("isActive") === "true";
  const password = formData.get("password");

  if (
    password !== null &&
    (typeof password !== "string" ||
      (password.length > 0 && password.length < 8))
  ) {
    redirect(
      `/admin/staff/${staffId}/edit?error=${encodeURIComponent(
        "New password must contain at least 8 characters."
      )}`
    );
  }

  if (
    staffId === Number(admin.id) &&
    (data.role !== "ADMIN" || !isActive)
  ) {
    redirect(
      `/admin/staff/${staffId}/edit?error=${encodeURIComponent(
        "You cannot change your own administrator role or deactivate your account."
      )}`
    );
  }

  const existingUser = await db.orm.public.User
    .where({ email: data.email })
    .first();

  if (existingUser && existingUser.id !== staffId) {
    redirect(
      `/admin/staff/${staffId}/edit?error=${encodeURIComponent(
        "Another account already uses this email."
      )}`
    );
  }

  const users = await db.orm.public.User.all();

  const activeAdmins = users.filter(
    (user) => user.role === "ADMIN" && user.isActive
  );

  const removingAdminAccess =
    staff.role === "ADMIN" &&
    (data.role !== "ADMIN" || !isActive);

  if (removingAdminAccess && activeAdmins.length <= 1) {
    redirect(
      `/admin/staff/${staffId}/edit?error=${encodeURIComponent(
        "You cannot deactivate or demote the last active administrator."
      )}`
    );
  }

  const passwordHash =
    typeof password === "string" && password.length > 0
      ? await bcrypt.hash(password, 12)
      : undefined;

  await db.orm.public.User
    .where({ id: staffId })
    .updateFirst({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      role: data.role,
      isActive,
      ...(passwordHash ? { passwordHash } : {}),
    });

  revalidatePath("/admin/staff");
  revalidatePath(`/admin/staff/${staffId}/edit`);

  redirect(`/admin/staff/${staffId}/edit?updated=1`);
}
