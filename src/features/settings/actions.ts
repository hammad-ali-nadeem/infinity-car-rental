
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import { defaultContractTemplates } from "@/src/features/contracts/defaults";

const settingsSchema = z.object({
  businessName: z.string().trim().min(1, "Business name is required.").max(150),
  phone: z.string().trim().max(50),
  email: z.string().trim().refine(
    (value) => !value || z.email().safeParse(value).success,
    "Please enter a valid email address."
  ),
  address: z.string().trim().max(500),
  currency: z.string().trim().min(3).max(3),
  timezone: z.string().trim().min(1).max(100),
  websiteTitle: z.string().trim().max(150),
  websiteDescription: z.string().trim().max(500),
});

export async function updateBusinessSettings(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/admin/dashboard");
  }

  const parsed = settingsSchema.safeParse({
    businessName: formData.get("businessName"),
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    address: formData.get("address") ?? "",
    currency: formData.get("currency"),
    timezone: formData.get("timezone"),
    websiteTitle: formData.get("websiteTitle") ?? "",
    websiteDescription: formData.get("websiteDescription") ?? "",
  });

  if (!parsed.success) {
    redirect("/admin/settings?error=invalid");
  }

  const data = parsed.data;

  const existingSettings = await db.orm.public.BusinessSettings
    .where({ id: 1 })
    .first();

  const settingsData = {
    businessName: data.businessName,
    phone: data.phone || null,
    email: data.email || null,
    address: data.address || null,
    currency: data.currency.toUpperCase(),
    timezone: data.timezone,
    websiteTitle: data.websiteTitle || null,
    websiteDescription: data.websiteDescription || null,
  };

  if (existingSettings) {
    await db.orm.public.BusinessSettings
      .where({ id: 1 })
      .updateFirst(settingsData);
  } else {
    await db.orm.public.BusinessSettings.create(settingsData);
  }

  revalidatePath("/admin/settings");
  redirect("/admin/settings?updated=1");
}


const contractTemplateSchema = z.object({
  language: z.enum(["ENGLISH", "URDU"]),
  title: z.string().trim().min(1, "Title is required.").max(200),
  content: z.string().trim().min(1, "Contract content is required.").max(20000),
});

export async function updateContractTemplate(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/admin/dashboard");
  }

  const parsed = contractTemplateSchema.safeParse({
    language: formData.get("language"),
    title: formData.get("title"),
    content: formData.get("content"),
  });

  if (!parsed.success) {
    redirect("/admin/settings?contractError=invalid");
  }

  const { language, title, content } = parsed.data;

  const existingTemplate = await db.orm.public.ContractTemplate
    .where({ language })
    .first();

  if (existingTemplate) {
    await db.orm.public.ContractTemplate
      .where({ id: existingTemplate.id })
      .updateFirst({
        title,
        content,
      });
  } else {
    await db.orm.public.ContractTemplate.create({
      language,
      title,
      content,
    });
  }

  revalidatePath("/admin/settings");
  revalidatePath("/admin/bookings");

  redirect(`/admin/settings?contractSaved=${language}`);
}
