
"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, CarFront, UserRound } from "lucide-react";

import { createBooking } from "@/src/features/bookings/actions";

type CarOption = {
  id: number;
  make: string;
  model: string;
  registrationNumber: string;
  dailyRate: string;
};

type CustomerOption = {
  id: number;
  name: string;
  phone: string;
  email: string;
};

type BookingFormProps = {
  cars: CarOption[];
  customers: CustomerOption[];
  error?: string;
};

function inputClass() {
  return "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
}

function labelClass() {
  return "mb-2 block text-sm font-medium text-slate-700";
}

export function BookingForm({
  cars,
  customers,
  error,
}: BookingFormProps) {
  const [customerMode, setCustomerMode] = useState("existing");
  const [carId, setCarId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const selectedCar = cars.find(
    (car) => car.id === Number(carId)
  );

  const rentalDays =
    startDate && endDate
      ? Math.max(
          0,
          Math.ceil(
            (Date.parse(`${endDate}T00:00:00Z`) -
              Date.parse(`${startDate}T00:00:00Z`)) /
              86400000
          )
        )
      : 0;

  const dailyRate = selectedCar
    ? Number(selectedCar.dailyRate)
    : 0;

  const totalAmount = rentalDays * dailyRate;

  return (
    <form action={createBooking} className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Create Booking
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create a new vehicle rental reservation.
          </p>
        </div>

        <Link
          href="/admin/bookings"
          className="text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          Back to bookings
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <UserRound className="text-blue-600" size={20} />
          <h2 className="font-semibold text-slate-900">
            Customer Details
          </h2>
        </div>

        <div className="mb-5">
          <label className={labelClass()}>
            Customer Type
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setCustomerMode("existing")}
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                customerMode === "existing"
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-slate-300 text-slate-600"
              }`}
            >
              Existing Customer
            </button>

            <button
              type="button"
              onClick={() => setCustomerMode("new")}
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                customerMode === "new"
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-slate-300 text-slate-600"
              }`}
            >
              New Customer
            </button>
          </div>
        </div>

        {customerMode === "existing" ? (
          <div>
            <label htmlFor="customerId" className={labelClass()}>
              Select Customer
            </label>

            <select
              id="customerId"
              name="customerId"
              required
              defaultValue=""
              className={inputClass()}
            >
              <option value="">Choose a customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} — {customer.phone}
                </option>
              ))}
            </select>

            {customers.length === 0 && (
              <p className="mt-2 text-xs text-slate-500">
                No customers exist yet. Select New Customer to add one.
              </p>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className={labelClass()}>
                Customer Name *
              </label>
              <input
                id="customerName"
                name="customerName"
                required
                className={inputClass()}
                placeholder="Full name"
              />
            </div>

            <div>
              <label htmlFor="customerPhone" className={labelClass()}>
                Phone Number *
              </label>
              <input
                id="customerPhone"
                name="customerPhone"
                required
                type="tel"
                className={inputClass()}
                placeholder="03XXXXXXXXX"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="customerEmail" className={labelClass()}>
                Email (Optional)
              </label>
              <input
                id="customerEmail"
                name="customerEmail"
                type="email"
                className={inputClass()}
                placeholder="customer@example.com"
              />
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <CarFront className="text-blue-600" size={20} />
          <h2 className="font-semibold text-slate-900">
            Vehicle Selection
          </h2>
        </div>

        <div>
          <label htmlFor="carId" className={labelClass()}>
            Select Vehicle
          </label>

          <select
            id="carId"
            name="carId"
            required
            value={carId}
            onChange={(event) => setCarId(event.target.value)}
            className={inputClass()}
          >
            <option value="">Choose an available vehicle</option>

            {cars.map((car) => (
              <option key={car.id} value={car.id}>
                {car.make} {car.model} — {car.registrationNumber}
              </option>
            ))}
          </select>

          {cars.length === 0 && (
            <p className="mt-2 text-sm text-amber-600">
              No available vehicles. Add or activate a car first.
            </p>
          )}
        </div>

        {selectedCar && (
          <div className="mt-4 rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-800">
              {selectedCar.make} {selectedCar.model}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Registration: {selectedCar.registrationNumber}
            </p>
            <p className="mt-2 text-sm font-semibold text-blue-700">
              PKR {dailyRate.toLocaleString("en-PK")} / day
            </p>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <CalendarDays className="text-blue-600" size={20} />
          <h2 className="font-semibold text-slate-900">
            Rental Period
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="startDate" className={labelClass()}>
              Pickup Date
            </label>
            <input
              id="startDate"
              name="startDate"
              type="date"
              required
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className={inputClass()}
            />
          </div>

          <div>
            <label htmlFor="endDate" className={labelClass()}>
              Return Date
            </label>
            <input
              id="endDate"
              name="endDate"
              type="date"
              required
              min={startDate || undefined}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className={inputClass()}
            />
          </div>

          <div>
            <label htmlFor="pickupLocation" className={labelClass()}>
              Pickup Location
            </label>
            <input
              id="pickupLocation"
              name="pickupLocation"
              className={inputClass()}
              placeholder="Pickup address"
            />
          </div>

          <div>
            <label htmlFor="dropoffLocation" className={labelClass()}>
              Drop-off Location
            </label>
            <input
              id="dropoffLocation"
              name="dropoffLocation"
              className={inputClass()}
              placeholder="Return address"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-slate-900">
          Booking Summary
        </h2>

        <div className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Daily Rate</span>
            <span className="font-medium text-slate-900">
              PKR {dailyRate.toLocaleString("en-PK")}
            </span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Rental Duration</span>
            <span className="font-medium text-slate-900">
              {rentalDays} {rentalDays === 1 ? "day" : "days"}
            </span>
          </div>

          <div className="border-t border-slate-200 pt-3">
            <div className="flex justify-between gap-4">
              <span className="font-semibold text-slate-900">
                Total Amount
              </span>
              <span className="text-lg font-bold text-blue-700">
                PKR {totalAmount.toLocaleString("en-PK")}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          The final amount is recalculated on the server using the vehicle's
          saved daily rate.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-slate-900">
          Additional Notes
        </h2>

        <textarea
          name="notes"
          rows={3}
          className={`${inputClass()} mt-4`}
          placeholder="Additional booking information..."
        />
      </section>

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Link
          href="/admin/bookings"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={cars.length === 0}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Create Booking
        </button>
      </div>
    </form>
  );
}
