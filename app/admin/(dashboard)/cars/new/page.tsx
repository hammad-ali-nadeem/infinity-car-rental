
import { Suspense } from "react";
import CarForm from "@/src/features/cars/components/car-form";

async function NewCarContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return <CarForm error={error} />;
}

export default function NewCarPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="py-10 text-center text-sm text-slate-500">
          Loading car form...
        </div>
      }
    >
      <NewCarContent searchParams={searchParams} />
    </Suspense>
  );
}
