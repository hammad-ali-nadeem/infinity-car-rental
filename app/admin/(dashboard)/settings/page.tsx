
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Save, Settings } from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import { updateBusinessSettings } from "@/src/features/settings/actions";

type SettingsPageProps = {
  searchParams: Promise<{
    error?: string;
    updated?: string;
  }>;
};

async function SettingsContent({ searchParams }: SettingsPageProps) {
  await connection();

  const session = await auth();

  if (!session?.user) redirect("/admin/login");
  if (session.user.role !== "ADMIN") redirect("/admin/dashboard");

  const { error, updated } = await searchParams;

  const settings = await db.orm.public.BusinessSettings
    .where({ id: 1 })
    .first();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Business Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your rental business information and website details.
        </p>
      </div>

      <form
        action={updateBusinessSettings}
        className="space-y-6"
      >
        {error === "invalid" && (
          <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            Please check your information and try again.
          </div>
        )}

        {updated === "1" && (
          <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            Business settings saved successfully.
          </div>
        )}

        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <Settings size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">
                Business Information
              </h2>
              <p className="text-xs text-slate-500">
                Your business contact and identity details.
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="businessName" className="mb-2 block text-sm font-medium text-slate-700">
              Business Name *
            </label>
            <input
              id="businessName"
              name="businessName"
              type="text"
              required
              maxLength={150}
              defaultValue={settings?.businessName ?? "Infinity Car Rental"}
              placeholder="Enter business name"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className="mb-2 block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                maxLength={50}
                defaultValue={settings?.phone ?? ""}
                placeholder="03XX XXXXXXX"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                maxLength={254}
                defaultValue={settings?.email ?? ""}
                placeholder="business@example.com"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="address" className="mb-2 block text-sm font-medium text-slate-700">
              Business Address
            </label>
            <textarea
              id="address"
              name="address"
              rows={3}
              maxLength={500}
              defaultValue={settings?.address ?? ""}
              placeholder="Enter your business address"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </section>

        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-semibold text-slate-900">
              Regional Preferences
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Configure currency and timezone for your business.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="currency" className="mb-2 block text-sm font-medium text-slate-700">
                Currency *
              </label>
              <select
                id="currency"
                name="currency"
                required
                defaultValue={settings?.currency ?? "PKR"}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="PKR">PKR - Pakistani Rupee</option>
                <option value="USD">USD - US Dollar</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="AED">AED - UAE Dirham</option>
                <option value="SAR">SAR - Saudi Riyal</option>
              </select>
            </div>

            <div>
              <label htmlFor="timezone" className="mb-2 block text-sm font-medium text-slate-700">
                Timezone *
              </label>
              <select
                id="timezone"
                name="timezone"
                required
                defaultValue={settings?.timezone ?? "Asia/Karachi"}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="Asia/Karachi">Pakistan (Asia/Karachi)</option>
                <option value="Asia/Dubai">UAE (Asia/Dubai)</option>
                <option value="Asia/Riyadh">Saudi Arabia (Asia/Riyadh)</option>
                <option value="Europe/London">United Kingdom (Europe/London)</option>
                <option value="America/New_York">United States - New York</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
          </div>
        </section>

        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-semibold text-slate-900">
              Website Information
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Information used for your website title and search descriptions.
            </p>
          </div>

          <div>
            <label htmlFor="websiteTitle" className="mb-2 block text-sm font-medium text-slate-700">
              Website Title
            </label>
            <input
              id="websiteTitle"
              name="websiteTitle"
              type="text"
              maxLength={150}
              defaultValue={settings?.websiteTitle ?? ""}
              placeholder="Infinity Car Rental"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label htmlFor="websiteDescription" className="mb-2 block text-sm font-medium text-slate-700">
              Website Description
            </label>
            <textarea
              id="websiteDescription"
              name="websiteDescription"
              rows={3}
              maxLength={500}
              defaultValue={settings?.websiteDescription ?? ""}
              placeholder="Describe your rental business"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Save size={17} />
            Save Business Settings
          </button>
        </div>
      </form>
    </div>
  );
}

export default function SettingsPage(props: SettingsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading business settings...
        </div>
      }
    >
      <SettingsContent {...props} />
    </Suspense>
  );
}
