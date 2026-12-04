"use client";

import { ReceiptPrinter, ReceiptPrinterStage } from "@/components/ReciptPrinter";
import Image from "next/image";
import { useRef } from "react";
import { toPng } from "html-to-image";
import type { Order } from "./AllOrdersTablecopy";
import { toast } from "@yusufceng1z/ding-react";

type ReceiptContentProps = {
  receiptId: string;
  order: Order;
  qrdata: string;
  stage: ReceiptPrinterStage;
  autoPrint?: boolean;
  onStageChange?: (stage: ReceiptPrinterStage) => void;
};

export default function ReceiptDemo({
  receiptId,
  order,
  qrdata,
  stage,
  onStageChange,
}: ReceiptContentProps) {
   const receiptRef = useRef<HTMLDivElement>(null);


const handleGetReceipt = async () => {
  if (!receiptRef.current) return;

  const id = toast.loading("Preparing download...", {
    description: `receipt-${receiptId}.png`,
    progress: 0,
  });

  try {
    const dataUrl = await toPng(receiptRef.current, {
      backgroundColor: "transparent",
      pixelRatio: 3,
      cacheBust: true,
    });

    toast.update(id, {
      title: "Downloading...",
      description: `receipt-${receiptId}.png`,
      progress: 0.7,
    });

    const link = document.createElement("a");
    link.download = `receipt-${receiptId}.png`;
    link.href = dataUrl;
    link.click();

    toast.update(id, {
      type: "success",
      title: "Download complete",
      description: `receipt-${receiptId}.png`,
      progress: null,
    });
  } catch (error) {
    console.error("Failed to generate receipt:", error);

    toast.update(id, {
      type: "error",
      title: "Download failed",
      description: "Could not generate your receipt.",
      progress: null,
    });
  }
};

  return (
    <main className="flex w-full items-start justify-center p-1">
      <ReceiptPrinter.Root
        stage={stage}
        onStageChange={onStageChange}
        autoPrint
        className="w-full max-w-[280px]"
      >
        <ReceiptPrinter.Machine>
          <ReceiptPrinter.Header>
            <div className="flex items-center gap-1.5" />
            <ReceiptPrinter.Status />
          </ReceiptPrinter.Header>

          <ReceiptPrinter.Screen>
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-[0.15em] text-zinc-500">
                Receipt
              </span>

              <span className="text-[9px] text-zinc-600">
                #{stage === "complete" ? receiptId : "----"}
              </span>
            </div>
          </ReceiptPrinter.Screen>

          <ReceiptPrinter.Output>
            <div  ref={receiptRef}>

            <ReceiptPrinter.Paper>
              <ReceiptContent
                receiptId={receiptId}
                order={order}
                qrdata={qrdata}
              />
            </ReceiptPrinter.Paper>
                        </div>

          </ReceiptPrinter.Output>
        </ReceiptPrinter.Machine>

        {/* Controls */}
        <div
          className="
            mt-3
            flex
            items-center
            justify-center
            gap-1
            rounded-lg
            border border-black/[0.08]
            bg-white/70
            p-1
            shadow-[0_4px_12px_rgba(0,0,0,0.06)]
            backdrop-blur-md
            dark:border-white/[0.08]
            dark:bg-zinc-900/70
          "
        > <button
            type="button"
            onClick={handleGetReceipt}
            className="
              cursor-pointer rounded-md
              border border-blue-500/20
              bg-blue-500
              px-2.5 py-1.5
              text-[10px] font-medium text-white
              shadow-sm transition-all
              hover:bg-blue-400
              active:scale-[0.97]
            "
          >
            Get Receipt
          </button>
          <button
            type="button"
            onClick={() => onStageChange?.("processing")}
            className="
              cursor-pointer
              rounded-md
              border border-transparent
              px-2.5
              py-1.5
              text-[10px]
              font-medium
              text-zinc-600
              transition-all
              hover:border-black/[0.06]
              hover:bg-white/50
              hover:text-zinc-950
              active:scale-[0.97]
              dark:text-zinc-400
              dark:hover:border-white/10
              dark:hover:bg-zinc-800
              dark:hover:text-white
            "
          >
            Process
          </button>

          <button
            type="button"
            onClick={() => onStageChange?.("printing")}
            className="
              cursor-pointer
              rounded-md
              border border-black/[0.08]
              bg-zinc-950
              px-2.5
              py-1.5
              text-[10px]
              font-medium
              text-white
              shadow-sm
              transition-all
              hover:bg-zinc-800
              active:scale-[0.97]
              dark:border-white/[0.1]
              dark:bg-white
              dark:text-zinc-950
              dark:hover:bg-zinc-200
            "
          >
            Print
          </button>

          <button
            type="button"
            onClick={() => onStageChange?.("complete")}
            className="
              cursor-pointer
              rounded-md
              border border-emerald-500/20
              bg-emerald-500
              px-2.5
              py-1.5
              text-[10px]
              font-medium
              text-white
              shadow-sm
              transition-all
              hover:bg-emerald-400
              active:scale-[0.97]
            "
          >
            Complete
          </button>
        </div>
      </ReceiptPrinter.Root>
    </main>
  );
}

function ReceiptContent({
  receiptId,
  qrdata,
  order,
}: Omit<ReceiptContentProps, "stage">) {
  if (!receiptId || !order) {
    return "no receipt data";
  }

  const subtotal = order.items.reduce(
    (total, item) => total + item.quantity * item.unitPrice,
    0,
  );

  const totalItems = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    <div
      className="
        w-full
        text-[10px]
        leading-tight
        text-zinc-900
        font-mono
      "
    >
      {/* ================================================================ */}
      {/* STORE HEADER                                                     */}
      {/* ================================================================ */}

      <header className="text-center">
        <div className="text-base font-black uppercase tracking-tight">
          genz spot
        </div>

        <div className="mt-0.5 text-[7px] font-medium tracking-[0.18em] text-zinc-500">
          FOOD • COFFEE • MORE
        </div>

        <div className="mt-2 border-t border-dashed border-zinc-300 pt-2">
          <div className="text-[8px] font-bold tracking-[0.12em]">
            SALES RECEIPT
          </div>
        </div>
      </header>

      {/* ================================================================ */}
      {/* RECEIPT META                                                      */}
      {/* ================================================================ */}

      <section className="mt-2 space-y-1 text-[8px]">
        <div className="flex justify-between gap-3">
          <span className="text-zinc-500">ORDER</span>

          <span className="font-bold tabular-nums">
            #{order.orderNumber}
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-zinc-500">CUSTOMER</span>

          <span className="max-w-[65%] truncate font-medium">
            {order?.customer?.name}
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-zinc-500">DATE</span>

          <span className="text-right font-medium">
            {new Date(order.createdAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })}
          </span>
        </div>
      </section>

      {/* ================================================================ */}
      {/* ITEMS                                                              */}
      {/* ================================================================ */}

      <section className="mt-3 border-y border-dashed border-zinc-400 py-2">
        {/* Column headings */}
        <div
          className="
            mb-1.5
            grid
            grid-cols-[1fr_auto]
            gap-2
            text-[7px]
            font-bold
            uppercase
            tracking-[0.12em]
            text-zinc-500
          "
        >
          <span>Item</span>
          <span>Amount</span>
        </div>

        {/* Items */}
        <div className="space-y-2">
          {order.items.map((item) => {
            const itemTotal = item.quantity * item.unitPrice;

            return (
              <div
                key={item.productId}
                className="grid grid-cols-[1fr_auto] gap-2"
              >
                {/* Item */}
                <div className="min-w-0">
                  <div className="font-medium leading-tight">
                    {item.quantity}× {item.productName}
                  </div>

                  <div className="mt-0.5 text-[7px] text-zinc-500">
                    ₹{item.unitPrice.toFixed(2)} / item
                  </div>
                </div>

                {/* Price */}
                <div className="self-start text-right font-medium tabular-nums">
                  ₹{itemTotal.toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Item count */}
        <div className="mt-2 border-t border-zinc-400 border-dashed pt-1.5 text-[7px] text-zinc-500">
          {totalItems} {totalItems === 1 ? "ITEM" : "ITEMS"}
        </div>
      </section>

      {/* ================================================================ */}
      {/* TOTALS                                                             */}
      {/* ================================================================ */}

      <section className="mt-3 space-y-1">
        <div className="flex justify-between">
          <span className="text-zinc-500">SUBTOTAL</span>

          <span className="tabular-nums">
            ₹{subtotal.toFixed(2)}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-zinc-500">PAYMENT</span>

          <span className="font-bold uppercase">
            {order.paymentStatus}
          </span>
        </div>

        {/* Total */}
        <div className="mt-2 border-t-1 border-dashed  border-zinc-400 pt-2">
          <div className="flex items-end justify-between">
            <span className="text-[11px] font-black">
              TOTAL
            </span>

            <span className="text-base font-black tabular-nums">
              ₹{order.total.toFixed(2)}
            </span>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* ORDER STATUS                                                       */}
      {/* ================================================================ */}

      <section className="mt-3 border-y border-dashed border-zinc-300 py-2 text-center">
        <div className="text-[7px] font-bold uppercase tracking-[0.15em] text-zinc-500">
          Order status
        </div>

        <div className="mt-0.5 text-[9px] font-black uppercase">
          {order.status}
        </div>
      </section>

      {/* ================================================================ */}
      {/* VERIFICATION                                                      */}
      {/* ================================================================ */}

      {qrdata && (
        <section className="mt-3 text-center">
          <div className="flex justify-center">
            <Image
              src={qrdata}
              width={64}
              height={64}
              alt="Receipt verification QR code"
              className="size-16"
            />
          </div>

          <div className="mt-1 text-[7px] font-medium text-zinc-500">
            Scan to verify this receipt
          </div>

          <div className="mt-0.5 text-[7px] text-zinc-400">
            Receipt #{order.orderNumber.toString().padStart(3,"0")}
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* FOOTER                                                            */}
      {/* ================================================================ */}

      <footer className="mt-3 border-t border-dashed border-zinc-300 pt-2 text-center">
        <div className="text-[8px] font-bold uppercase">
          Thank you for visiting
        </div>

        <div className="mt-1 text-[7px] text-zinc-500">
          Please keep this receipt for your records.
        </div>

        <div className="mt-2 text-[7px] font-medium tracking-[0.12em] text-zinc-400">
          GENZ SPOT • RECEIPT COPY
        </div>
      </footer>
    </div>
  );
}
