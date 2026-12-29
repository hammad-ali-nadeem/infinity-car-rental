"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";

import {
  uploadCarImage,
  deleteStoredImage,
  getPublicCarImageUrl,
} from "@/src/lib/storage";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES_PER_UPLOAD = 10;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function inspectionError(bookingId: number, message: string): never {
  redirect(
    `/admin/bookings/${bookingId}?error=${encodeURIComponent(message)}`
  );
}

export async function saveInspection(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const bookingId = Number(formData.get("bookingId"));
  const type = formData.get("type");
  const submissionToken = String(
    formData.get("submissionToken") ?? ""
  );
  const notes = String(formData.get("notes") ?? "").trim();

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    redirect("/admin/bookings");
  }

  if (type !== "PICKUP" && type !== "RETURN") {
    inspectionError(bookingId, "Invalid inspection type.");
  }

  if (!/^[0-9a-f-]{36}$/i.test(submissionToken)) {
    inspectionError(bookingId, "Invalid submission. Please refresh the page.");
  }

  const files = formData
    .getAll("images")
    .filter(
      (value): value is File =>
        value instanceof File && value.size > 0
    );

  if (files.length > MAX_IMAGES_PER_UPLOAD) {
    inspectionError(
      bookingId,
      "You can upload a maximum of 10 images at once."
    );
  }

  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      inspectionError(
        bookingId,
        "Only JPEG, PNG and WebP images are allowed."
      );
    }

    if (file.size > MAX_IMAGE_SIZE) {
      inspectionError(
        bookingId,
        "Each image must not exceed 5 MB."
      );
    }
  }

  if (files.length === 0 && !notes) {
    inspectionError(
      bookingId,
      "Add photos or inspection notes first."
    );
  }

  const booking = await db.orm.public.Booking
    .where({ id: bookingId })
    .first();

  if (!booking) {
    redirect("/admin/bookings");
  }

  // Atomically claim this submission token.
  // The database primary key prevents the same token being claimed twice.
  try {
    await db.orm.public.InspectionSubmission.create({
      token: submissionToken,
      bookingId,
      type,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message.toLowerCase() : "";

    console.error("Inspection submission claim failed:", error);

    if (
      errorMessage.includes("unique") ||
      errorMessage.includes("duplicate") ||
      errorMessage.includes("primary key")
    ) {
      inspectionError(
        bookingId,
        "This submission has already been received. Refresh the page before submitting again."
      );
    }

    inspectionError(
      bookingId,
      "Could not start the inspection submission. Please try again."
    );
  }

  const uploadedKeys: string[] = [];

  try {
    let inspection = await db.orm.public.BookingInspection
      .where({
        bookingId,
        type,
      })
      .first();

    if (inspection) {
      inspection = await db.orm.public.BookingInspection
        .where({ id: inspection.id })
        .updateFirst({
          notes: notes || null,
          inspectedById: Number(session.user.id),
          inspectedAt: new Date(),
        });
    } else {
      inspection = await db.orm.public.BookingInspection.create({
        bookingId,
        type,
        notes: notes || null,
        inspectedById: Number(session.user.id),
      });
    }

    if (!inspection) {
      throw new Error("Could not save inspection.");
    }

    const existingImages =
      await db.orm.public.BookingInspectionImage.all();

    const currentImageCount = existingImages.filter(
      (image) => image.inspectionId === inspection.id
    ).length;

    for (const [index, file] of files.entries()) {
      const key = `bookings/${bookingId}/inspections/${type.toLowerCase()}/${randomUUID()}`;

      await uploadCarImage(key, file);
      uploadedKeys.push(key);

      await db.orm.public.BookingInspectionImage.create({
        inspectionId: inspection.id,
        imageUrl: getPublicCarImageUrl(key),
        altText: `${type === "PICKUP" ? "Pickup" : "Return"} inspection photo ${index + 1}`,
        sortOrder: currentImageCount + index,
      });
    }
  } catch (error) {
    for (const key of uploadedKeys) {
      try {
        await deleteStoredImage(key);
      } catch (cleanupError) {
        console.error(
          "Inspection image cleanup failed:",
          cleanupError
        );
      }
    }

    console.error("Save inspection error:", error);

    inspectionError(
      bookingId,
      "Could not save inspection. Please refresh the page and try again."
    );
  }

  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");

  redirect(`/admin/bookings/${bookingId}`);
}
export async function deleteInspectionImage(formData: FormData) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const bookingId = Number(formData.get("bookingId"));
  const imageId = Number(formData.get("imageId"));

  if (
    !Number.isInteger(bookingId) ||
    bookingId <= 0 ||
    !Number.isInteger(imageId) ||
    imageId <= 0
  ) {
    redirect("/admin/bookings");
  }

  try {
    // Find the selected image.
    const image = await db.orm.public.BookingInspectionImage
      .where({ id: imageId })
      .first();

    if (!image) {
      inspectionError(bookingId, "Inspection image not found.");
    }

    // Verify that the image belongs to this booking.
    const inspection = await db.orm.public.BookingInspection
      .where({ id: image.inspectionId })
      .first();

    if (!inspection || inspection.bookingId !== bookingId) {
      inspectionError(bookingId, "Invalid inspection image.");
    }

    // Extract the storage key from the saved public URL.
    const endpoint = process.env.AWS_ENDPOINT_URL_S3;

    if (!endpoint) {
      throw new Error("Storage endpoint is missing.");
    }

    const baseUrl = endpoint.endsWith("/")
      ? endpoint
      : `${endpoint}/`;

    const storagePrefix = new URL("images/", baseUrl);
    const imageUrl = new URL(image.imageUrl);

    if (
      imageUrl.origin !== storagePrefix.origin ||
      !imageUrl.pathname.startsWith(storagePrefix.pathname)
    ) {
      throw new Error("Invalid inspection image storage URL.");
    }

    const encodedKey = imageUrl.pathname.slice(
      storagePrefix.pathname.length
    );

    const storageKey = encodedKey
      .split("/")
      .map(decodeURIComponent)
      .join("/");

    if (!storageKey) {
      throw new Error("Invalid image storage key.");
    }

    // Delete only the selected database record.
    const deletedImage = await db.orm.public.BookingInspectionImage
      .where({ id: imageId })
      .deleteFirst();

    if (!deletedImage) {
      inspectionError(bookingId, "Image could not be deleted.");
    }

    // Delete its corresponding object from storage.
    try {
      await deleteStoredImage(storageKey);
    } catch (storageError) {
      console.error("Inspection image storage cleanup failed:", storageError);
    }
  } catch (error) {
    console.error("Delete inspection image error:", error);

    inspectionError(
      bookingId,
      "Could not delete inspection image. Please try again."
    );
  }

  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");

  redirect(`/admin/bookings/${bookingId}`);
}