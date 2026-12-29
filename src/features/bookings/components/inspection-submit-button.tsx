"use client";

import { useFormStatus } from "react-dom";

type InspectionSubmitButtonProps = {
  hasInspection: boolean;
};

export default function InspectionSubmitButton({
  hasInspection,
}: InspectionSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending
        ? "Saving..."
        : hasInspection
          ? "Update inspection"
          : "Save inspection"}
    </button>
  );
}