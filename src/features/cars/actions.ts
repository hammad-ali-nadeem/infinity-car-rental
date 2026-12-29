
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { BigNumber } from "@prisma/orm-postgres/runtime";
import { randomUUID } from "node:crypto";

import { db } from "@/src/prisma/db";
import { auth } from "@/auth";

import {
  uploadCarImage,
  deleteStoredImage,
  getPublicCarImageUrl,
} from "@/src/lib/storage";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

async function validateCarImage(
  value: FormDataEntryValue | null
): Promise<File | null> {
  if (!(value instanceof File) || value.size === 0) {
    return null;
  }

  if (!ALLOWED_IMAGE_TYPES.includes(value.type)) {
    throw new Error("Only JPEG, PNG and WebP images are allowed.");
  }

  if (value.size > MAX_IMAGE_SIZE) {
    throw new Error("Image size must not exceed 5 MB.");
  }

  return value;
}

function getStorageKeyFromPublicUrl(imageUrl: string) {
  const pathname = new URL(imageUrl).pathname;
  const prefix = "/images/";

  if (!pathname.startsWith(prefix)) {
    throw new Error("Invalid stored car image URL.");
  }

  return pathname
    .slice(prefix.length)
    .split("/")
    .map(decodeURIComponent)
    .join("/");
}

function isRedirectError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_REDIRECT")
  );
}

const carSchema = z.object({
  make: z.string().trim().min(1, "Make is required."),
  model: z.string().trim().min(1, "Model is required."),
  year: z.coerce.number().int().min(1950).max(2100),
  registrationNumber: z.string().trim().min(1, "Registration number is required."),
  color: z.string().trim(),
  seats: z.coerce.number().int().min(1).max(100),
  fuelType: z.string().trim(),
  transmission: z.string().trim(),
  dailyRate: z.string().trim().regex(/^\d+(\.\d{1,2})?$/, "Enter a valid daily rate."),
  description: z.string().trim(),
});

const carStatusSchema = z.enum([
  "AVAILABLE",
  "MAINTENANCE",
  "INACTIVE",
]);

export async function createCar(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const parsed = carSchema.safeParse({
    make: formData.get("make"),
    model: formData.get("model"),
    year: formData.get("year"),
    registrationNumber: formData.get("registrationNumber"),
    color: formData.get("color") ?? "",
    seats: formData.get("seats"),
    fuelType: formData.get("fuelType") ?? "",
    transmission: formData.get("transmission") ?? "",
    dailyRate: formData.get("dailyRate"),
    description: formData.get("description") ?? "",
  });

  if (!parsed.success) {
    redirect("/admin/cars/new?error=Please%20check%20the%20required%20fields");
  }

  let image: File | null;

  try {
    image = await validateCarImage(formData.get("image"));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Invalid image.";

    redirect(`/admin/cars/new?error=${encodeURIComponent(message)}`);
  }

  const data = parsed.data;
  const registrationNumber = data.registrationNumber.toUpperCase();

  let uploadedKey: string | null = null;

  try {
    const existingCar = await db.orm.public.Car
      .where({ registrationNumber })
      .first();

    if (existingCar) {
      redirect("/admin/cars/new?error=This%20registration%20number%20is%20already%20registered");
    }

    const car = await db.orm.public.Car.create({
      make: data.make,
      model: data.model,
      year: data.year,
      registrationNumber,
      color: data.color || null,
      seats: data.seats,
      fuelType: data.fuelType || null,
      transmission: data.transmission || null,
      dailyRate: new BigNumber(data.dailyRate),
      description: data.description || null,
      status: "AVAILABLE",
    });

    if (image) {
      uploadedKey = `cars/${car.id}/${randomUUID()}`;

      await uploadCarImage(uploadedKey, image);

      await db.orm.public.CarImage.create({
        carId: car.id,
        imageUrl: getPublicCarImageUrl(uploadedKey),
        altText: `${data.make} ${data.model}`,
        sortOrder: 0,
      });
    }
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    if (uploadedKey) {
      try {
        await deleteStoredImage(uploadedKey);
      } catch (cleanupError) {
        console.error("Image cleanup failed:", cleanupError);
      }
    }

    console.error("Create car error:", error);

    redirect(
      "/admin/cars/new?error=Could%20not%20save%20car%20or%20its%20image"
    );
  }

  revalidatePath("/admin/cars");
  redirect("/admin/cars");
}

export async function updateCar(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const id = Number(formData.get("id"));

  if (!Number.isInteger(id) || id <= 0) {
    redirect("/admin/cars?error=Invalid%20car");
  }

  const parsed = carSchema.safeParse({
    make: formData.get("make"),
    model: formData.get("model"),
    year: formData.get("year"),
    registrationNumber: formData.get("registrationNumber"),
    color: formData.get("color") ?? "",
    seats: formData.get("seats"),
    fuelType: formData.get("fuelType") ?? "",
    transmission: formData.get("transmission") ?? "",
    dailyRate: formData.get("dailyRate"),
    description: formData.get("description") ?? "",
  });

  if (!parsed.success) {
    redirect(
      `/admin/cars/${id}/edit?error=Please%20check%20the%20required%20fields`
    );
  }

  const data = parsed.data;
  const price = new BigNumber(data.dailyRate);
  const registrationNumber = data.registrationNumber.toUpperCase();

  const status = carStatusSchema.safeParse(formData.get("status"));

  if (!status.success) {
    redirect(`/admin/cars/${id}/edit?error=Invalid%20status`);
  }

  let image: File | null;

  try {
    image = await validateCarImage(formData.get("image"));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Invalid image.";

    redirect(
      `/admin/cars/${id}/edit?error=${encodeURIComponent(message)}`
    );
  }

  let uploadedKey: string | null = null;
  let carUpdated = false;

  try {
    const duplicate = await db.orm.public.Car
      .where({ registrationNumber })
      .first();

    if (duplicate && duplicate.id !== id) {
      redirect(
        `/admin/cars/${id}/edit?error=Registration%20number%20already%20exists`
      );
    }

    // Upload the replacement first, without disturbing the old image.
    if (image) {
      uploadedKey = `cars/${id}/${randomUUID()}`;

      await uploadCarImage(uploadedKey, image);
    }

    const updated = await db.orm.public.Car
      .where({ id })
      .updateFirst({
        make: data.make,
        model: data.model,
        year: data.year,
        registrationNumber,
        color: data.color || null,
        seats: data.seats,
        fuelType: data.fuelType || null,
        transmission: data.transmission || null,
        dailyRate: price,
        description: data.description || null,
        status: status.data,
      });

    if (!updated) {
      redirect("/admin/cars?error=Car%20not%20found");
    }

    carUpdated = true;

    // Only replace the image if the user selected a new one.
    if (image && uploadedKey) {
      const existingImage = await db.orm.public.CarImage
        .where({ carId: id })
        .first();

      const newImageUrl = getPublicCarImageUrl(uploadedKey);

      if (existingImage) {
        await db.orm.public.CarImage
          .where({ id: existingImage.id })
          .updateFirst({
            imageUrl: newImageUrl,
            altText: `${data.make} ${data.model}`,
            sortOrder: 0,
          });
      } else {
        await db.orm.public.CarImage.create({
          carId: id,
          imageUrl: newImageUrl,
          altText: `${data.make} ${data.model}`,
          sortOrder: 0,
        });
      }

      // Database now references the new image.
      // It is safe to delete the old object.
      if (existingImage) {
        try {
          const oldKey = getStorageKeyFromPublicUrl(
            existingImage.imageUrl
          );

          await deleteStoredImage(oldKey);
        } catch (cleanupError) {
          console.error("Old image cleanup failed:", cleanupError);
        }
      }
    }
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    // Remove the new upload if the database operation failed.
    if (uploadedKey) {
      try {
        await deleteStoredImage(uploadedKey);
      } catch (cleanupError) {
        console.error("New image cleanup failed:", cleanupError);
      }
    }

    console.error("Update car error:", error);

    if (carUpdated && image) {
      redirect(
        `/admin/cars/${id}/edit?error=Car%20details%20saved%20but%20image%20replacement%20failed`
      );
    }

    redirect(
      `/admin/cars/${id}/edit?error=Could%20not%20update%20car`
    );
  }

  revalidatePath("/admin/cars");
  revalidatePath(`/admin/cars/${id}/edit`);

  redirect(`/admin/cars/${id}/edit?updated=1`);
}

export async function deactivateCar(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const id = Number(formData.get("id"));

  if (!Number.isInteger(id) || id <= 0) {
    redirect("/admin/cars");
  }

  try {
    const updated = await db.orm.public.Car
      .where({ id })
      .updateFirst({ status: "INACTIVE" });

    if (!updated) {
      redirect("/admin/cars");
    }
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    console.error("Deactivate car error:", error);

    redirect("/admin/cars?error=Could%20not%20deactivate%20car");
  }

  revalidatePath("/admin/cars");
  redirect("/admin/cars");
}
export async function deleteCarImage(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const carId = Number(formData.get("carId"));
  const imageId = Number(formData.get("imageId"));

  if (
    !Number.isInteger(carId) ||
    carId <= 0 ||
    !Number.isInteger(imageId) ||
    imageId <= 0
  ) {
    redirect("/admin/cars");
  }

  try {
    const image = await db.orm.public.CarImage
      .where({ id: imageId, carId })
      .first();

    if (!image) {
      redirect(`/admin/cars/${carId}/edit?error=Image%20not%20found`);
    }

    const storageKey = getStorageKeyFromPublicUrl(image.imageUrl);

    await deleteStoredImage(storageKey);

    await db.orm.public.CarImage
      .where({ id: imageId, carId })
      .deleteFirst();

  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    console.error("Delete car image error:", error);

    redirect(
      `/admin/cars/${carId}/edit?error=Could%20not%20delete%20car%20image`
    );
  }

  revalidatePath("/admin/cars");
  revalidatePath(`/admin/cars/${carId}/edit`);

  redirect(`/admin/cars/${carId}/edit?deleted=1`);
}