
import Link from "next/link";
import { CarFront, Plus, Pencil, Fuel, Users } from "lucide-react";

import { db } from "@/src/prisma/db";
import { Suspense } from "react";
import { connection } from "next/server";

const statusStyles = {
  AVAILABLE: "bg-green-100 text-green-700",
  MAINTENANCE: "bg-amber-100 text-amber-700",
  INACTIVE: "bg-slate-100 text-slate-600",
};

async function CarsContent() {
  await connection();

  const cars = await db.orm.public.Car.all();


  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cars</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your vehicles and rental rates.
          </p>
        </div>

        <Link
          href="/admin/cars/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Car
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Cars</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {cars.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Available</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {cars.filter((car) => car.status === "AVAILABLE").length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Under Maintenance</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {cars.filter((car) => car.status === "MAINTENANCE").length}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Vehicle Inventory</h2>
        </div>

        {cars.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="mb-4 rounded-full bg-slate-100 p-4">
              <CarFront size={28} className="text-slate-500" />
            </div>
            <h3 className="font-semibold text-slate-900">No cars added yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              Add your first vehicle to start managing your fleet.
            </p>
            <Link
              href="/admin/cars/new"
              className="mt-5 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Add your first car
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Registration</th>
                  <th className="px-5 py-3">Specifications</th>
                  <th className="px-5 py-3">Daily Rate</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {cars.map((car) => (
                  <tr key={car.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {car.make} {car.model}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {car.year} · {car.color || "Color not specified"}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      {car.registrationNumber}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      <div className="flex items-center gap-2">
                        <Users size={14} />
                        {car.seats} seats
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <Fuel size={14} />
                        {car.fuelType || "Not specified"}
                      </div>
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-900">
                      PKR {Number(car.dailyRate).toLocaleString("en-PK")}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[car.status]}`}
                      >
                        {car.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/cars/${car.id}/edit`}
                        aria-label={`Edit ${car.make} ${car.model}`}
                        className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                          prefetch={false}
                      >
                        <Pencil size={17} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
export default function CarsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading vehicle inventory...
        </div>
      }
    >
      <CarsContent />
    </Suspense>
  );
}