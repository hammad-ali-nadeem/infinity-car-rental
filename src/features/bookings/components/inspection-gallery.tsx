
import { saveInspection } from "@/src/features/bookings/inspection-actions";
import InspectionSubmitButton from "@/src/features/bookings/components/inspection-submit-button";
import DeleteInspectionImageForm from "@/src/features/bookings/components/delete-inspection-image-form";
import { randomUUID } from "node:crypto";

type InspectionImage = {
  id: number;
  imageUrl: string;
  altText: string | null;
};

type Inspection = {
  id: number;
  notes: string | null;
  inspectedAt: Date;
  inspectedByName: string | null;
  images: InspectionImage[];
};

type InspectionGalleryProps = {
  bookingId: number;
  pickupInspection: Inspection | null;
  returnInspection: Inspection | null;
};

function InspectionSection({
  bookingId,
  type,
  title,
  description,
  inspection,
  submissionToken,
}: {
  bookingId: number;
  type: "PICKUP" | "RETURN";
  title: string;
  description: string;
  inspection: Inspection | null;
  submissionToken: string;
}) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      {inspection && (
        <div className="mb-5">
          <div className="mb-3 text-xs text-gray-500">
            Saved on {inspection.inspectedAt.toLocaleString()}
            {inspection.inspectedByName &&
              ` by ${inspection.inspectedByName}`}
          </div>

          {inspection.notes && (
            <div className="mb-4 rounded-lg bg-gray-50 p-3">
              <p className="mb-1 text-xs font-semibold uppercase text-gray-500">
                Notes
              </p>
              <p className="whitespace-pre-wrap text-sm text-gray-700">
                {inspection.notes}
              </p>
            </div>
          )}

          {inspection.images.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {inspection.images.map((image) => (
                <div
                  key={image.id}
                  className="overflow-hidden rounded-lg border border-gray-200"
                >
                  <a
                    href={image.imageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block"
                  >
                    <img
                      src={image.imageUrl}
                      alt={image.altText ?? `${title} photo`}
                      className="h-36 w-full object-cover"
                    />
                  </a>

                  <DeleteInspectionImageForm
                    bookingId={bookingId}
                    imageId={image.id}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!inspection && (
        <p className="mb-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-500">
          No {type.toLowerCase()} inspection has been saved yet. You can skip
          this section entirely.
        </p>
      )}

      <form
        action={saveInspection}
        className="space-y-4 border-t border-gray-100 pt-4"
      >
        <input type="hidden" name="bookingId" value={bookingId} />
        <input type="hidden" name="type" value={type} />
        <input
          type="hidden"
          name="submissionToken"
          value={submissionToken}
        />

        <div>
          <label
            htmlFor={`${type}-notes`}
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Inspection notes (optional)
          </label>
          <textarea
            id={`${type}-notes`}
            name="notes"
            rows={3}
            defaultValue={inspection?.notes ?? ""}
            placeholder="Add any observations or vehicle condition notes..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor={`${type}-images`}
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Add photos (optional)
          </label>
          <input
            id={`${type}-images`}
            type="file"
            name="images"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-gray-200"
          />
          <p className="mt-1 text-xs text-gray-500">
            JPEG, PNG or WebP. Maximum 5 MB per image, up to 10 images per
            upload.
          </p>
        </div>

        <InspectionSubmitButton hasInspection={Boolean(inspection)} />
      </form>
    </section>
  );
}

export default function InspectionGallery({
  bookingId,
  pickupInspection,
  returnInspection,
}: InspectionGalleryProps) {
  const pickupSubmissionToken = randomUUID();
  const returnSubmissionToken = randomUUID();

  return (
    <div className="space-y-5">
      <InspectionSection
        bookingId={bookingId}
        type="PICKUP"
        title="Pickup Inspection"
        description="Record the vehicle condition when it is handed over."
        inspection={pickupInspection}
        submissionToken={pickupSubmissionToken}
      />

      <InspectionSection
        bookingId={bookingId}
        type="RETURN"
        title="Return Inspection"
        description="Record the vehicle condition when it is returned."
        inspection={returnInspection}
        submissionToken={returnSubmissionToken}
      />
    </div>
  );
}
