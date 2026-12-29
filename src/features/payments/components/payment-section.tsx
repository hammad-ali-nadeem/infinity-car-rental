
import { createPayment, updatePaymentStatus } from "@/src/features/payments/actions";

type Payment = {
  id: number;
  amount: unknown;
  method: string;
  status: string;
  transactionReference: string | null;
  notes: string | null;
  paidAt: Date | null;
  createdAt: Date;
};

type Props = {
  bookingId: number;
  totalAmount: unknown;
  payments: Payment[];
};

function formatCurrency(amount: unknown) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export default function PaymentSection({
  bookingId,
  totalAmount,
  payments,
}: Props) {
  const total = Math.round(Number(totalAmount) * 100) / 100;

  const paid = payments
    .filter((payment) => payment.status === "COMPLETED")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  const remaining = Math.max(0, total - paid);

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Payment Management
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Record payments and track the outstanding booking balance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs text-slate-500">Booking Amount</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {formatCurrency(total)}
          </p>
        </div>

        <div className="rounded-lg bg-emerald-50 p-4">
          <p className="text-xs text-emerald-700">Total Paid</p>
          <p className="mt-1 text-lg font-semibold text-emerald-800">
            {formatCurrency(paid)}
          </p>
        </div>

        <div className="rounded-lg bg-amber-50 p-4">
          <p className="text-xs text-amber-700">Remaining Balance</p>
          <p className="mt-1 text-lg font-semibold text-amber-800">
            {formatCurrency(remaining)}
          </p>
        </div>
      </div>

      {remaining > 0 && (
        <form action={createPayment} className="space-y-4 border-t border-slate-100 pt-5">
          <input type="hidden" name="bookingId" value={bookingId} />

          <h3 className="font-semibold text-slate-900">
            Record a Payment
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Amount (PKR)
              </label>
              <input
                type="number"
                name="amount"
                min="0.01"
                max={remaining.toFixed(2)}
                step="0.01"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Enter payment amount"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Payment Method
              </label>
              <select
                name="method"
                required
                defaultValue="CASH"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="ONLINE">Online</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Transaction Reference (Optional)
              </label>
              <input
                type="text"
                name="transactionReference"
                maxLength={150}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Transaction ID or receipt number"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Notes (Optional)
              </label>
              <input
                type="text"
                name="notes"
                maxLength={1000}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Additional payment details"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Record Payment
          </button>
        </form>
      )}

      <div className="border-t border-slate-100 pt-5">
        <h3 className="font-semibold text-slate-900">Payment History</h3>

        {payments.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No payments recorded for this booking yet.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {formatCurrency(payment.amount)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {payment.method.replaceAll("_", " ")}
                    {" · "}
                    {payment.paidAt
                      ? new Date(payment.paidAt).toLocaleDateString("en-PK")
                      : "Payment date unavailable"}
                  </p>

                  {payment.transactionReference && (
                    <p className="mt-1 text-xs text-slate-500">
                      Reference: {payment.transactionReference}
                    </p>
                  )}

                  {payment.notes && (
                    <p className="mt-1 text-sm text-slate-600">
                      {payment.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-start gap-2">
                <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                    payment.status === "COMPLETED"
                        ? "bg-emerald-100 text-emerald-700"
                        : payment.status === "REFUNDED"
                        ? "bg-purple-100 text-purple-700"
                        : payment.status === "FAILED"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                    }`}
                >
                    {payment.status}
                </span>

                {payment.status === "COMPLETED" && (
                    <form action={updatePaymentStatus}>
                    <input type="hidden" name="paymentId" value={payment.id} />
                    <button
                        type="submit"
                        name="status"
                        value="REFUNDED"
                        className="text-xs font-medium text-purple-700 hover:text-purple-900"
                    >
                        Mark refunded
                    </button>
                    </form>
                )}

                {payment.status === "PENDING" && (
                    <div className="flex flex-wrap gap-3">
                    <form action={updatePaymentStatus}>
                        <input type="hidden" name="paymentId" value={payment.id} />
                        <button
                        type="submit"
                        name="status"
                        value="COMPLETED"
                        className="text-xs font-medium text-emerald-700 hover:text-emerald-900"
                        >
                        Mark completed
                        </button>
                    </form>

                    <form action={updatePaymentStatus}>
                        <input type="hidden" name="paymentId" value={payment.id} />
                        <button
                        type="submit"
                        name="status"
                        value="FAILED"
                        className="text-xs font-medium text-red-700 hover:text-red-900"
                        >
                        Mark failed
                        </button>
                    </form>
                    </div>
                )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
