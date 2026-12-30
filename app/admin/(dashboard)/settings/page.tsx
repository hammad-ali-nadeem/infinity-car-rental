
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { FileText, Save, Settings } from "lucide-react";

import { auth } from "@/auth";
import { db } from "@/src/prisma/db";
import {
  updateBusinessSettings,
  updateContractTemplate,
} from "@/src/features/settings/actions";
import { defaultContractTemplates } from "@/src/features/contracts/defaults";

type SettingsPageProps = {
  searchParams: Promise<{
    error?: string;
    updated?: string;
    contractSaved?: string;
    contractError?: string;
  }>;
};

async function SettingsContent({ searchParams }: SettingsPageProps) {
  await connection();

  const session = await auth();

  if (!session?.user) redirect("/admin/login");
  if (session.user.role !== "ADMIN") redirect("/admin/dashboard");

  const { error, updated, contractSaved, contractError } =
    await searchParams;

  const [settings, englishTemplate, urduTemplate] = await Promise.all([
    db.orm.public.BusinessSettings.where({ id: 1 }).first(),
    db.orm.public.ContractTemplate.where({
      language: "ENGLISH",
    }).first(),
    db.orm.public.ContractTemplate.where({
      language: "URDU",
    }).first(),
  ]);

  const contractTemplates = [
    {
      language: "ENGLISH" as const,
      label: "English Contract",
      description: "Edit the English version of your rental agreement.",
      template: englishTemplate,
      defaults: defaultContractTemplates.ENGLISH,
      direction: "ltr",
    },
    {
      language: "URDU" as const,
      label: "Urdu Contract",
      description: "Edit the Urdu version of your rental agreement.",
      template: urduTemplate,
      defaults: defaultContractTemplates.URDU,
      direction: "rtl",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Business Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your rental business information, website details,
          and rental agreement templates.
        </p>
      </div>

      <form action={updateBusinessSettings} className="space-y-6">
        {error === "invalid" && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
          >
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
            <label
              htmlFor="businessName"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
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
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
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
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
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
            <label
              htmlFor="address"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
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
              <label
                htmlFor="currency"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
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
              <label
                htmlFor="timezone"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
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
            <label
              htmlFor="websiteTitle"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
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
            <label
              htmlFor="websiteDescription"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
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

      <section className="space-y-5">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <FileText size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">
                Rental Contract Templates
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Customize the agreement that will be generated for bookings.
              </p>
            </div>
          </div>
        </div>

        {contractSaved && (
          <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {contractSaved === "ENGLISH"
              ? "English contract template saved successfully."
              : contractSaved === "URDU"
                ? "Urdu contract template saved successfully."
                : "Contract template saved."}
          </div>
        )}

        {contractError === "invalid" && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            Please provide a valid contract title and content.
          </div>
        )}

        {contractTemplates.map((item) => (
          <form
            key={item.language}
            action={updateContractTemplate}
            className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
          >
            <input
              type="hidden"
              name="language"
              value={item.language}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-semibold text-slate-900">
                  {item.label}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {item.description}
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {item.template ? "Saved template" : "Default template"}
              </span>
            </div>

            <div>
              <label
                htmlFor={`contract-title-${item.language}`}
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Contract Title
              </label>
              <input
                id={`contract-title-${item.language}`}
                name="title"
                type="text"
                required
                maxLength={200}
                defaultValue={item.template?.title ?? item.defaults.title}
                dir={item.direction}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor={`contract-content-${item.language}`}
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Contract Content
              </label>
              <textarea
                id={`contract-content-${item.language}`}
                name="content"
                required
                maxLength={20000}
                rows={22}
                dir={item.direction}
                defaultValue={item.template?.content ?? item.defaults.content}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm leading-7 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <p className="mt-2 text-xs text-slate-500">
                You can edit the entire agreement. Keep the booking
                placeholders intact until we implement automatic replacement.
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Save size={17} />
                Save {item.language === "ENGLISH" ? "English" : "Urdu"} Template
              </button>
            </div>
          </form>
        ))}
      </section>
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
