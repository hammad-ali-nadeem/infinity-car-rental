
"use client";

import { useFormStatus } from "react-dom";
import { deleteInspectionImage } from "@/src/features/bookings/inspection-actions";

function DeleteButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-md px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? "Deleting..." : "Delete photo"}
    </button>
  );
}

export default function DeleteInspectionImageForm({
  bookingId,
  imageId,
}: {
  bookingId: number;
  imageId: number;
}) {
  return (
    <form
      action={deleteInspectionImage}
      onSubmit={(event) => {
        if (!window.confirm("Are you sure you want to delete this photo?")) {
          event.preventDefault();
        }
      }}
      className="border-t border-gray-100 p-2"
    >
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="imageId" value={imageId} />

      <DeleteButton />
    </form>
  );
}
    