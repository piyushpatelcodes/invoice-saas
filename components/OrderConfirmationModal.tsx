
"use client";

import { useEffect, useState } from "react";
import {
  FiX,
  FiShoppingBag,
  FiArrowRight,
  FiArrowLeft,
  FiLoader,
  FiUser,
  FiCreditCard,
  FiCheckCircle,
} from "react-icons/fi";
import { PAYMENT_METHODS } from "@/constants";

export type PaymentMethod =
  (typeof PAYMENT_METHODS)[keyof typeof PAYMENT_METHODS];

export type OrderConfirmationPayload = {
  customerName?: string;
  customerPhone?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
};

export type OrderItem = {
  _id: string;
  name: string;
  sellingPrice: number;
  quantity: number;
  total: number;
  category?: {
    name: string;
  };
};

type Props = {
  isOpen: boolean;
  items: OrderItem[];
  isSubmitting: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: (payload: OrderConfirmationPayload) => void;
};

type Step = 1 | 2;

const currency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

const paymentOptions = [
  { value: PAYMENT_METHODS.CASH, label: "Cash" },
  { value: PAYMENT_METHODS.UPI, label: "UPI" },
  { value: PAYMENT_METHODS.CARD, label: "Card" },
  { value: PAYMENT_METHODS.OTHER, label: "Other" },
] as const;

export default function OrderConfirmationModal({
  isOpen,
  items,
  isSubmitting,
  error,
  onClose,
  onConfirm,
}: Props) {
  const [step, setStep] = useState<Step>(1);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | "">("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const totalItems = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = items.reduce(
    (sum, item) => sum + item.sellingPrice * item.quantity,
    0
  );

  const handleContinue = () => {
    setFormError("");

    if (!paymentMethod) {
      setFormError("Please select a payment method.");
      return;
    }

    if (
      paymentMethod === PAYMENT_METHODS.OTHER &&
      !notes.trim()
    ) {
      setFormError("Please enter payment details in notes.");
      return;
    }

    setStep(2);
  };

  const handleBack = () => {
    if (isSubmitting) return;
    setFormError("");
    setStep(1);
  };

  const handleConfirm = () => {
    if (!paymentMethod || isSubmitting || items.length === 0) return;

    onConfirm({
      customerName: customerName.trim() || undefined,
      customerPhone: customerPhone.trim() || undefined,
      paymentMethod,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div
      className="
        fixed inset-0 z-[100]
        flex items-start justify-center
        overflow-y-auto
        bg-black/70 p-2 pt-3
        backdrop-blur-sm
        sm:items-center sm:p-6
      "
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-modal-title"
        className="
          my-auto flex w-full max-w-xl
          flex-col
          rounded-2xl border border-white/10
          bg-[#15191d] shadow-2xl shadow-black/50
          animate-in fade-in zoom-in-95 duration-200
        "
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              {step === 1 ? (
                <FiUser size={19} />
              ) : (
                <FiShoppingBag size={19} />
              )}
            </div>

            <div className="min-w-0">
              <h2
                id="order-modal-title"
                className="text-base font-bold text-white"
              >
                {step === 1
                  ? "Customer & payment details"
                  : "Review your order"}
              </h2>

              <p className="mt-0.5 text-xs text-white/40">
                {step === 1
                  ? "Enter customer and payment information"
                  : "Check your details before placing the order"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="
              shrink-0 rounded-lg p-2 text-white/40
              transition hover:bg-white/10 hover:text-white
              disabled:opacity-30
            "
          >
            <FiX size={19} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-3 px-5 py-4 sm:px-6">
          <div className="flex flex-1 items-center gap-2">
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                step === 1
                  ? "bg-blue-600 text-white"
                  : "bg-emerald-500/15 text-emerald-400"
              }`}
            >
              {step === 1 ? "1" : <FiCheckCircle size={15} />}
            </div>

            <span
              className={`text-xs font-semibold ${
                step === 1 ? "text-white" : "text-white/45"
              }`}
            >
              Details
            </span>

            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="flex flex-1 items-center gap-2">
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                step === 2
                  ? "bg-blue-600 text-white"
                  : "bg-white/10 text-white/40"
              }`}
            >
              2
            </div>

            <span
              className={`text-xs font-semibold ${
                step === 2 ? "text-white" : "text-white/35"
              }`}
            >
              Review order
            </span>
          </div>
        </div>

        {/* STEP 1: Customer and payment details */}
        {step === 1 && (
          <div className="space-y-5 px-4 pb-5 sm:px-6">
            {/* Customer details */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-white">
                  Customer details
                </p>
                <span className="text-[10px] text-white/35">
                  Optional
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="customer-name"
                    className="mb-1.5 block text-xs text-white/50"
                  >
                    Customer name
                  </label>

                  <input
                    id="customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer name"
                    disabled={isSubmitting}
                    className="
                      w-full rounded-lg border border-white/10
                      bg-white/[0.04] px-3 py-2.5
                      text-sm text-white outline-none
                      placeholder:text-white/25
                      focus:border-blue-500
                    "
                  />
                </div>

                <div>
                  <label
                    htmlFor="customer-phone"
                    className="mb-1.5 block text-xs text-white/50"
                  >
                    Phone number
                  </label>

                  <input
                    id="customer-phone"
                    type="tel"
                    inputMode="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Enter phone number"
                    disabled={isSubmitting}
                    className="
                      w-full rounded-lg border border-white/10
                      bg-white/[0.04] px-3 py-2.5
                      text-sm text-white outline-none
                      placeholder:text-white/25
                      focus:border-blue-500
                    "
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-white/[0.06]" />

            {/* Payment method */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-white">
                  Payment method
                </p>
                <span className="text-[10px] text-red-400">
                  Required
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {paymentOptions.map((method) => (
                  <button
                    key={method.value}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setPaymentMethod(method.value);
                      setFormError("");
                    }}
                    className={`
                      flex items-center justify-center gap-2
                      rounded-lg border px-3 py-3
                      text-xs font-semibold transition
                      ${
                        paymentMethod === method.value
                          ? "border-blue-500 bg-blue-500/10 text-blue-400"
                          : "border-white/10 bg-white/[0.03] text-white/55 hover:bg-white/[0.07]"
                      }
                    `}
                  >
                    {paymentMethod === method.value && (
                      <FiCheckCircle size={14} />
                    )}
                    {method.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Notes */}
            <section>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="payment-notes"
                  className="text-xs font-medium text-white/60"
                >
                  Payment notes
                </label>

                <span className="text-[10px] text-white/35">
                  {paymentMethod === PAYMENT_METHODS.OTHER
                    ? "Required"
                    : "Optional"}
                </span>
              </div>

              <textarea
                id="payment-notes"
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  setFormError("");
                }}
                rows={3}
                placeholder={
                  paymentMethod === PAYMENT_METHODS.OTHER
                    ? "Enter payment details..."
                    : "Add any payment notes (optional)"
                }
                disabled={isSubmitting}
                className="
                  w-full resize-none rounded-lg
                  border border-white/10 bg-white/[0.04]
                  px-3 py-2.5 text-sm text-white
                  outline-none placeholder:text-white/25
                  focus:border-blue-500
                "
              />
            </section>

            {formError && (
              <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                {formError}
              </p>
            )}

            {/* Step 1 actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="
                  flex-1 rounded-xl border border-white/10
                  px-4 py-3 text-xs font-semibold text-white/60
                  transition hover:bg-white/5 hover:text-white
                  disabled:opacity-40
                "
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleContinue}
                disabled={items.length === 0 || isSubmitting}
                className="
                  flex-[1.5] flex items-center justify-center gap-2
                  rounded-xl bg-blue-600 px-4 py-3
                  text-xs font-bold text-white
                  shadow-lg shadow-blue-600/20
                  transition hover:bg-blue-500
                  active:scale-[0.98]
                  disabled:cursor-not-allowed disabled:opacity-50
                "
              >
                Review order
                <FiArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Order review */}
        {step === 2 && (
          <>
            {/* Customer and payment summary */}
            <div className="mx-4 mb-3 rounded-xl border border-white/10 bg-white/[0.025] p-3 sm:mx-6">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold text-white">
                  Customer & payment
                </p>

                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isSubmitting}
                  className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 disabled:opacity-40"
                >
                  Edit details
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] text-white/35">
                    Customer
                  </p>
                  <p className="mt-1 break-words text-xs font-medium text-white">
                    {customerName.trim() || "Walk-in customer"}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] text-white/35">
                    Phone number
                  </p>
                  <p className="mt-1 break-words text-xs font-medium text-white">
                    {customerPhone.trim() || "Not provided"}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] text-white/35">
                    Payment method
                  </p>
                  <p className="mt-1 text-xs font-medium capitalize text-white">
                    {paymentMethod}
                  </p>
                </div>

                {notes.trim() && (
                  <div className="col-span-2 min-w-0">
                    <p className="text-[10px] text-white/35">
                      Notes
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs text-white/75">
                      {notes.trim()}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Order summary */}
            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
              <div>
                <p className="text-sm font-semibold text-white">
                  Order items
                </p>
                <p className="mt-1 text-xs text-white/40">
                  {items.length} products · {totalItems} units
                </p>
              </div>

              <span className="rounded-full bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/50">
                Order summary
              </span>
            </div>

            {/* Product list */}
            <div className="px-4 pb-3 sm:px-6">
              <div className="overflow-hidden rounded-xl border border-white/10">
                <div className="
                  grid grid-cols-[minmax(0,1fr)_48px_85px]
                  gap-2 border-b border-white/10
                  bg-white/[0.03] px-3 py-3
                  text-[10px] font-semibold uppercase
                  tracking-wider text-white/35
                  sm:grid-cols-[minmax(0,1fr)_70px_100px]
                  sm:px-4
                ">
                  <span>Product</span>
                  <span className="text-center">Qty</span>
                  <span className="text-right">Total</span>
                </div>

                {items.map((item) => (
                  <div
                    key={item._id}
                    className="
                      grid grid-cols-[minmax(0,1fr)_48px_85px]
                      items-start gap-2
                      border-b border-white/[0.06]
                      px-3 py-3 last:border-0
                      sm:grid-cols-[minmax(0,1fr)_70px_100px]
                      sm:px-4 sm:py-4
                    "
                  >
                    <div className="min-w-0">
                      <p className="whitespace-normal break-words text-sm font-semibold leading-5 text-white">
                        {item.name}
                      </p>

                      {item.category?.name && (
                        <p className="mt-1 text-[10px] text-white/35">
                          {item.category.name}
                        </p>
                      )}

                      <p className="mt-1.5 text-xs text-white/45">
                        {currency(item.sellingPrice)} / unit
                      </p>
                    </div>

                    <div className="flex justify-center pt-0.5">
                      <span className="
                        rounded-lg border border-white/10
                        bg-white/5 px-2.5 py-1.5
                        text-xs font-semibold tabular-nums text-white
                      ">
                        {item.quantity}
                      </span>
                    </div>

                    <p className="break-words pt-1 text-right text-xs font-semibold tabular-nums text-white sm:text-sm">
                      {currency(item.sellingPrice * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bill summary */}
            <div className="
              border-t border-white/10
              bg-white/[0.02] px-4 py-4 sm:px-6
            ">
              <div className="space-y-3">
                <div className="flex justify-between gap-3 text-xs text-white/45">
                  <span>Subtotal ({totalItems} items)</span>
                  <span className="tabular-nums text-white/70">
                    {currency(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-xs text-white/45">
                  <span>Additional charges</span>
                  <span className="text-white/60">₹0.00</span>
                </div>

                <div className="my-1 border-t border-dashed border-white/10" />

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-white">
                    Total payable
                  </span>

                  <span className="text-lg font-bold tabular-nums text-primary-lightgreen sm:text-xl">
                    {currency(subtotal)}
                  </span>
                </div>
              </div>

              {error && (
                <p className="mt-3 break-words rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                  {error}
                </p>
              )}

              {/* Step 2 actions */}
              <div className="mt-4 flex gap-2 sm:mt-5 sm:gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleBack}
                  className="
                    flex-1 flex items-center justify-center gap-2
                    rounded-xl border border-white/10
                    px-3 py-3 text-xs font-semibold text-white/60
                    transition hover:bg-white/5 hover:text-white
                    disabled:opacity-40
                  "
                >
                  <FiArrowLeft size={14} />
                  Back
                </button>

                <button
                  type="button"
                  disabled={isSubmitting || items.length === 0}
                  onClick={handleConfirm}
                  className="
                    flex-[1.5] flex items-center justify-center gap-2
                    rounded-xl bg-blue-600 px-3 py-3
                    text-xs font-bold text-white
                    shadow-lg shadow-blue-600/20
                    transition hover:bg-blue-500
                    active:scale-[0.98]
                    disabled:cursor-not-allowed disabled:opacity-50
                  "
                >
                  {isSubmitting ? (
                    <>
                      <FiLoader className="animate-spin" size={15} />
                      Placing order...
                    </>
                  ) : (
                    <>
                      Place Order
                      <FiArrowRight size={15} />
                    </>
                  )}
                </button>
              </div>

              <p className="mt-3 text-center text-[10px] text-white/25">
                Please verify your order before confirming.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
