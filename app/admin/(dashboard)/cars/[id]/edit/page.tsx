
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { db } from "@/src/prisma/db";
import {
  updateCar,
  deactivateCar,
  deleteCarImage,
} from "@/src/features/cars/actions";

async function EditCarContent({
  id,
  error,
}: {
  id: string;
  error?: string;
}) {
  await connection();

  const carId = Number(id);

  if (!Number.isInteger(carId) || carId <= 0) {
    notFound();
  }

  const car = await db.orm.public.Car
    .where({ id: carId })
    .first();

  if (!car) {
    notFound();
  }
const carImage = await db.orm.public.CarImage
  .where({ carId: carId })
  .first();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/cars"
          className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to Cars
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">Edit Car</h1>
        <p className="mt-1 text-sm text-slate-500">
          Update vehicle details, rental rate and availability.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <form
        action={updateCar}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6"
      >
        <input type="hidden" name="id" value={car.id} />

        <section className="space-y-4">
          <h2 className="font-semibold text-slate-900">Vehicle Information</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Make" name="make" defaultValue={car.make} />
            <Field label="Model" name="model" defaultValue={car.model} />
            <Field label="Year" name="year" type="number" defaultValue={String(car.year)} />
            <Field
              label="Registration Number"
              name="registrationNumber"
              defaultValue={car.registrationNumber}
            />
            <Field label="Color" name="color" defaultValue={car.color ?? ""} />
            <Field label="Seats" name="seats" type="number" defaultValue={String(car.seats)} />
            <Field label="Fuel Type" name="fuelType" defaultValue={car.fuelType ?? ""} />
            <Field
              label="Transmission"
              name="transmission"
              defaultValue={car.transmission ?? ""}
            />
          </div>
        </section>

        <div className="border-t border-slate-100" />

        <section className="space-y-4">
          <h2 className="font-semibold text-slate-900">Rental Information</h2>

          <Field
            label="Daily Rental Rate (PKR)"
            name="dailyRate"
            type="number"
            defaultValue={car.dailyRate.toString()}
          />
        <div className="space-y-3">
  <h2 className="font-semibold text-slate-900">Car Image</h2>

  {carImage ? (
  <div className="overflow-hidden rounded-xl border border-slate-200">
    <a href={carImage.imageUrl} target="_blank" rel="noopener noreferrer">
      <img
        src={carImage.imageUrl}
        alt={carImage.altText ?? `${car.make} ${car.model}`}
        className="h-56 w-full object-contain"
      />
    </a>

    <div className="flex items-center justify-between border-t border-slate-200 px-3 py-3">
      <p className="text-xs text-slate-500">
        Current primary image
      </p>

      <button
        type="submit"
        formAction={deleteCarImage}
        formNoValidate
        className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
      >
        Delete Image
      </button>
    </div>

    <input type="hidden" name="carId" value={car.id} />
    <input type="hidden" name="imageId" value={carImage.id} />
  </div>
) : (
  <p className="text-sm text-slate-500">
    No image uploaded for this car yet.
  </p>
)}

  <div>
    <label
      htmlFor="image"
      className="mb-2 block text-sm font-medium text-slate-700"
    >
      Replace Car Image
    </label>

    <input
      id="image"
      name="image"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-700"
    />

    <p className="mt-1 text-xs text-slate-500">
      Leave empty to keep the current image. JPEG, PNG or WebP, maximum 5 MB.
    </p>
  </div>
</div>
          <div>
            <label htmlFor="status" className="mb-2 block text-sm font-medium text-slate-700">
              Availability Status
            </label>
            <select
              id="status"
              name="status"
              defaultValue={car.status}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="AVAILABLE">Available</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div>
            <label htmlFor="description" className="mb-2 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              defaultValue={car.description ?? ""}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </section>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            href="/admin/cars"
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Update Car
          </button>
        </div>
      </form>

      {car.status !== "INACTIVE" && (
        <div className="rounded-xl border border-red-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Deactivate Vehicle</h2>
          <p className="mt-1 text-sm text-slate-500">
            This removes the vehicle from active availability without deleting its history.
          </p>

          <form action={deactivateCar} className="mt-4">
            <input type="hidden" name="id" value={car.id} />
            <button
              type="submit"
              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              Deactivate Car
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={name !== "color" && name !== "fuelType" && name !== "transmission"}
        min={type === "number" ? "0" : undefined}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
      />
    </div>
  );
}

async function EditCarPageContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, { error }] = await Promise.all([params, searchParams]);

  return <EditCarContent id={id} error={error} />;
}

export default function EditCarPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense
      fallback={<div className="p-8 text-sm text-slate-500">Loading vehicle...</div>}
    >
      <EditCarPageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
