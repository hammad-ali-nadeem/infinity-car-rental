
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { createCar } from "@/src/features/cars/actions";

export default function CarForm({
  error,
}: {
  error?: string;
}) {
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

        <h1 className="text-2xl font-bold text-slate-900">Add New Car</h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter the vehicle details and rental price.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <form
        action={createCar}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6"
      >
        <section className="space-y-4">
          <h2 className="font-semibold text-slate-900">Vehicle Information</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Make" name="make" placeholder="Toyota" required />
            <Field label="Model" name="model" placeholder="Corolla" required />
            <Field label="Year" name="year" type="number" placeholder="2022" required />
            <Field
              label="Registration Number"
              name="registrationNumber"
              placeholder="ABC-123"
              required
            />
            <Field label="Color" name="color" placeholder="White" />
            <Field
              label="Seats"
              name="seats"
              type="number"
              defaultValue="4"
              required
            />
            <Field label="Fuel Type" name="fuelType" placeholder="Petrol / Diesel / Hybrid" />
            <Field label="Transmission" name="transmission" placeholder="Automatic / Manual" />
          </div>
        </section>
        <div className="border-t border-slate-100" />
        <section className="space-y-4">
        <h2 className="font-semibold text-slate-900">Car Image</h2>

        <div>
            <label
            htmlFor="image"
            className="mb-2 block text-sm font-medium text-slate-700"
            >
            Upload Primary Image
            </label>

            <input
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-700"
            />

            <p className="mt-1 text-xs text-slate-500">
            JPEG, PNG or WebP. Maximum file size: 5 MB.
            </p>
        </div>
        </section>
        <div className="border-t border-slate-100" />

        <section className="space-y-4">
          <h2 className="font-semibold text-slate-900">Rental Information</h2>

          <Field
            label="Daily Rental Rate (PKR)"
            name="dailyRate"
            type="number"
            placeholder="10000"
            required
          />

          <div>
            <label htmlFor="description" className="mb-2 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              placeholder="Additional information about this vehicle..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
            Save Car
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  defaultValue,
  required = false,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  required?: boolean;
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
        placeholder={placeholder}
        defaultValue={defaultValue}
        required={required}
        min={type === "number" ? "0" : undefined}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />    
    </div>
  );
}
