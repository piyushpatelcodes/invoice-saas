"use client";

import React, { useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiChevronRight,
  FiClock,
  FiEdit2,
  FiMoreHorizontal,
  FiPackage,
  FiTrash2,
  FiX,
  FiXCircle,
} from "react-icons/fi";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type ProductStatus = "Active" | "Draft" | "Out of stock";

type Product = {
  id: string;
  name: string;
  sku: string;
  lastUploaded: string;
  inStock: number;
  status: ProductStatus;
  price: number;
  message?: string;
};

/* -------------------------------------------------------------------------- */
/* Dummy Data                                                                 */
/* -------------------------------------------------------------------------- */

const products: Product[] = [
  {
    id: "1",
    name: "Wireless Keyboard",
    sku: "KB-001",
    lastUploaded: "Sep 02, 2026",
    inStock: 124,
    status: "Active",
    price: 49.99,
    message: "Inventory updated",
  },
  {
    id: "2",
    name: "Ergonomic Mouse",
    sku: "MS-204",
    lastUploaded: "Sep 01, 2026",
    inStock: 56,
    status: "Active",
    price: 34.99,
    message: "Inventory updated",
  },
  {
    id: "3",
    name: "USB-C Hub",
    sku: "HB-309",
    lastUploaded: "Aug 30, 2026",
    inStock: 0,
    status: "Out of stock",
    price: 29.99,
    message: "Restock required",
  },
  {
    id: "4",
    name: "4K Monitor",
    sku: "MN-410",
    lastUploaded: "Aug 28, 2026",
    inStock: 18,
    status: "Draft",
    price: 399.99,
    message: "Waiting for approval",
  },
];

/* -------------------------------------------------------------------------- */
/* Table Column                                                               */
/* -------------------------------------------------------------------------- */

type TableColumnProps = {
  children: React.ReactNode;
  className?: string;
};

function TableColumn({
  children,
  className = "",
}: TableColumnProps) {
  return (
    <th
      className={`px-5 py-3.5 text-left text-[11px] font-semibold
        uppercase tracking-wider text-slate-500 ${className}`}
    >
      {children}
    </th>
  );
}

/* -------------------------------------------------------------------------- */
/* Product Icon                                                               */
/* -------------------------------------------------------------------------- */

function ProductIcon() {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center
        rounded-lg border border-white/[0.06]
        bg-white/[0.04] text-slate-400"
    >
      <FiPackage size={18} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Product Cell                                                               */
/* -------------------------------------------------------------------------- */

function ProductCell({
  product,
}: {
  product: Product;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ProductIcon />

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-100">
          {product.name}
        </p>

        <p className="mt-0.5 text-xs text-slate-500">
          {product.sku}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Last Uploaded                                                              */
/* -------------------------------------------------------------------------- */

function LastUploadedCell({
  value,
}: {
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-400">
      <FiClock
        size={14}
        className="shrink-0 text-slate-600"
      />

      {value}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Stock Cell                                                                 */
/* -------------------------------------------------------------------------- */

function StockCell({
  value,
}: {
  value: number;
}) {
  const isOutOfStock = value === 0;
  const isLowStock = value > 0 && value <= 20;

  return (
    <div className="flex items-center gap-2">
      <span
        className={`text-sm font-semibold ${
          isOutOfStock
            ? "text-red-400"
            : isLowStock
              ? "text-amber-400"
              : "text-slate-200"
        }`}
      >
        {value}
      </span>

      {isOutOfStock && (
        <span className="text-xs text-red-400/80">
          Unavailable
        </span>
      )}

      {isLowStock && (
        <span className="text-xs text-amber-400/80">
          Low stock
        </span>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Status Badge                                                               */
/* -------------------------------------------------------------------------- */

function StatusBadge({
  status,
}: {
  status: ProductStatus;
}) {
  const config: Record<
    ProductStatus,
    {
      icon: React.ReactNode;
      className: string;
    }
  > = {
    Active: {
      icon: <FiCheckCircle className="size-3 sm:size-[13px]" />,
      className:
        "border-emerald-400/15 bg-emerald-400/[0.08] text-emerald-400",
    },

    Draft: {
      icon: <FiClock className="size-3 sm:size-[13px]" />,
      className:
        "border-amber-400/15 bg-amber-400/[0.08] text-amber-400",
    },

    "Out of stock": {
      icon: <FiXCircle className="size-3 sm:size-[13px]" />,
      className:
        "border-red-400/15 bg-red-400/[0.08] text-red-400",
    },
  };

  const { icon, className } = config[status];

  return (
    <span
      className={`inline-flex shrink-0 items-center
        gap-1 rounded-full border
        px-2 py-0.5
        text-[9px] font-medium leading-4
        sm:gap-1.5 sm:px-2.5 sm:py-1
        sm:text-xs sm:leading-normal
        ${className}`}
    >
      {icon}
      <span className="whitespace-nowrap">
        {status}
      </span>
    </span>
  );
}


/* -------------------------------------------------------------------------- */
/* Price Cell                                                                 */
/* -------------------------------------------------------------------------- */

function PriceCell({
  value,
}: {
  value: number;
}) {
  return (
    <span className="text-sm font-semibold text-slate-100">
      ${value.toFixed(2)}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Message Cell                                                               */
/* -------------------------------------------------------------------------- */

function MessageCell({
  message,
}: {
  message?: string;
}) {
  if (!message) {
    return (
      <span className="text-sm text-slate-600">
        —
      </span>
    );
  }

  const isWarning =
    message.toLowerCase().includes("restock") ||
    message.toLowerCase().includes("waiting");

  return (
    <div
      className={`flex items-center gap-2 text-xs ${
        isWarning
          ? "text-amber-400"
          : "text-slate-500"
      }`}
    >
      <FiAlertCircle size={14} />
      <span>{message}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Action Buttons                                                             */
/* -------------------------------------------------------------------------- */

function ActionButtons({
  product,
}: {
  product: Product;
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        aria-label={`Edit ${product.name}`}
        onClick={(event) => event.stopPropagation()}
        className="rounded-md p-2 text-slate-600
          transition-colors hover:bg-white/[0.06]
          hover:text-slate-200"
      >
        <FiEdit2 size={15} />
      </button>

      <button
        type="button"
        aria-label={`Delete ${product.name}`}
        onClick={(event) => event.stopPropagation()}
        className="rounded-md p-2 text-slate-600
          transition-colors hover:bg-red-500/10
          hover:text-red-400"
      >
        <FiTrash2 size={15} />
      </button>

      <button
        type="button"
        aria-label={`More actions for ${product.name}`}
        onClick={(event) => event.stopPropagation()}
        className="rounded-md p-2 text-slate-600
          transition-colors hover:bg-white/[0.06]
          hover:text-slate-200"
      >
        <FiMoreHorizontal size={17} />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mobile Product List Item                                                   */
/* -------------------------------------------------------------------------- */

function MobileProductItem({
  product,
  onSelect,
}: {
  product: Product;
  onSelect: (product: Product) => void;
}) {
  const stockColor =
    product.inStock === 0
      ? "text-red-400"
      : product.inStock <= 20
        ? "text-amber-400"
        : "text-slate-400";

  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      className="group flex w-full items-center gap-2.5
        border-b border-white/[0.06] px-3 py-3
        text-left transition-colors
        hover:bg-white/[0.025]
        active:bg-white/[0.045]"
    >
      {/* Product Icon */}
      <div
        className="flex h-8 w-8 shrink-0 items-center
          justify-center rounded-md border
          border-white/[0.06] bg-white/[0.035]
          text-slate-500"
      >
        <FiPackage size={14} />
      </div>

      {/* Product Info */}
      <div className="min-w-0 flex-1">
        {/* Name */}
        <p
          className="text-[12px] font-medium leading-4
            text-slate-100"
        >
          {product.name}
        </p>

        {/* SKU */}
        <p
          className="mt-0.5 text-[10px] leading-3.5
            text-slate-600"
        >
          {product.sku}
        </p>

        {/* Meta */}
        <div className="mt-1.5 flex items-center gap-2">
          <StatusBadge status={product.status} />

          <span
            className={`text-[10px] font-medium ${stockColor}`}
          >
            {product.inStock} stock
          </span>
        </div>
      </div>

      {/* Price + Chevron */}
      <div
        className="flex shrink-0 items-center gap-1"
      >
        <span
          className="text-[11px] font-semibold
            tabular-nums text-slate-300"
        >
          ${product.price.toFixed(2)}
        </span>

        <div
          className="flex h-6 w-6 items-center
            justify-center rounded-md text-slate-700
            transition-colors
            group-hover:bg-white/[0.04]
            group-hover:text-slate-400"
        >
          <FiChevronRight size={14} />
        </div>
      </div>
    </button>
  );
}


/* -------------------------------------------------------------------------- */
/* Product Detail Drawer                                                      */
/* -------------------------------------------------------------------------- */

function ProductDetailDrawer({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );

      document.body.style.overflow = previousOverflow;
    };
  }, [product, onClose]);

  if (!product) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay */}
      <button
        type="button"
        aria-label="Close product details"
        onClick={onClose}
        className="absolute inset-0 cursor-default
          bg-black/60 backdrop-blur-[2px]"
      />

      {/* Drawer */}
      <aside
        className="absolute right-0 top-0 flex h-full w-full
          max-w-md flex-col border-l border-white/[0.08]
          bg-[#0d0f14] shadow-2xl shadow-black/50"
      >
        {/* Header */}
        <div
          className="flex shrink-0 items-center justify-between
            border-b border-white/[0.07] px-5 py-4"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Product details
            </p>

            <h2 className="mt-1 text-base font-semibold text-white">
              {product.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-2 text-slate-500
              transition-colors hover:bg-white/[0.06]
              hover:text-slate-200"
          >
            <FiX size={19} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Product Hero */}
          <div className="border-b border-white/[0.07] p-5">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 shrink-0
                  items-center justify-center rounded-xl
                  border border-white/[0.07]
                  bg-white/[0.04] text-slate-400"
              >
                <FiPackage size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-slate-100">
                  {product.name}
                </h3>

                <p className="mt-0.5 text-xs text-slate-500">
                  SKU: {product.sku}
                </p>
              </div>

              <StatusBadge status={product.status} />
            </div>
          </div>

          {/* Important Stats */}
          <div className="grid grid-cols-2 gap-px border-b border-white/[0.07] bg-white/[0.07]">
            <div className="bg-[#0d0f14] p-5">
              <p className="text-xs text-slate-500">
                In stock
              </p>

              <p
                className={`mt-1 text-lg font-semibold ${
                  product.inStock === 0
                    ? "text-red-400"
                    : product.inStock <= 20
                      ? "text-amber-400"
                      : "text-slate-100"
                }`}
              >
                {product.inStock}
              </p>
            </div>

            <div className="bg-[#0d0f14] p-5">
              <p className="text-xs text-slate-500">
                Price
              </p>

              <p className="mt-1 text-lg font-semibold text-slate-100">
                ${product.price.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Details */}
          <div className="p-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Information
            </h3>

            <div className="overflow-hidden rounded-lg border border-white/[0.07]">
              <DetailRow
                label="Product"
                value={product.name}
              />

              <DetailRow
                label="SKU"
                value={product.sku}
              />

              <DetailRow
                label="Last uploaded"
                value={product.lastUploaded}
                icon={
                  <FiClock
                    size={14}
                    className="text-slate-600"
                  />
                }
              />

              <DetailRow
                label="Inventory"
                value={`${product.inStock} units`}
              />

              <DetailRow
                label="Status"
                value={<StatusBadge status={product.status} />}
              />

              <DetailRow
                label="Price"
                value={`$${product.price.toFixed(2)}`}
              />
            </div>

            {/* Message */}
            {product.message && (
              <div className="mt-6">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Message
                </h3>

                <div
                  className={`flex items-start gap-3 rounded-lg
                    border p-3 ${
                      product.message
                        .toLowerCase()
                        .includes("restock") ||
                      product.message
                        .toLowerCase()
                        .includes("waiting")
                        ? "border-amber-400/10 bg-amber-400/[0.05] text-amber-400"
                        : "border-white/[0.07] bg-white/[0.025] text-slate-400"
                    }`}
                >
                  <FiAlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <p className="text-sm">
                    {product.message}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Drawer Actions */}
        <div
          className="flex shrink-0 gap-2 border-t
            border-white/[0.07] bg-[#0d0f14] p-4"
        >
          <button
            type="button"
            className="flex flex-1 items-center justify-center
              gap-2 rounded-lg border border-white/[0.08]
              bg-white/[0.04] px-4 py-2.5 text-sm
              font-medium text-slate-200 transition-colors
              hover:bg-white/[0.07]"
          >
            <FiEdit2 size={15} />
            Edit
          </button>

          <button
            type="button"
            className="flex items-center justify-center
              gap-2 rounded-lg border border-red-400/10
              bg-red-400/[0.06] px-4 py-2.5 text-sm
              font-medium text-red-400 transition-colors
              hover:bg-red-400/10"
          >
            <FiTrash2 size={15} />
            Delete
          </button>
        </div>
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Detail Row                                                                 */
/* -------------------------------------------------------------------------- */

function DetailRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-12 items-center justify-between
      gap-4 border-b border-white/[0.05] px-4 last:border-b-0"
    >
      <div className="flex items-center gap-2 text-xs text-slate-500">
        {icon}
        {label}
      </div>

      <div className="text-right text-sm text-slate-300">
        {value}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Inventory Table                                                            */
/* -------------------------------------------------------------------------- */

type InventoryTableProps = {
  productListLabel?: string;
  lastUploadedLabel?: string;
  inStocksLabel?: string;
  statusLabel?: string;
  priceLabel?: string;
  actionLabel?: string;
  messageLabel?: string;
  data?: Product[];
};

export function InventoryTable({
  productListLabel = "Product List",
  lastUploadedLabel = "Last Uploaded",
  inStocksLabel = "In Stocks",
  statusLabel = "Status",
  priceLabel = "Price",
  actionLabel = "Action",
  messageLabel = "Message",
  data = products,
}: InventoryTableProps) {
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  return (
    <>
      <div
        className="w-full overflow-hidden rounded-xl
          border border-white/[0.07] bg-[#0f1117]
          shadow-2xl shadow-black/20"
      >
        {/* ---------------------------------------------------------------- */}
        {/* Desktop Table                                                    */}
        {/* ---------------------------------------------------------------- */}

        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] border-collapse">
              <thead
                className="border-b border-white/[0.07]
                  bg-white/[0.025]"
              >
                <tr>
                  <TableColumn>
                    {productListLabel}
                  </TableColumn>

                  <TableColumn>
                    {lastUploadedLabel}
                  </TableColumn>

                  <TableColumn>
                    {inStocksLabel}
                  </TableColumn>

                  <TableColumn>
                    {statusLabel}
                  </TableColumn>

                  <TableColumn>
                    {priceLabel}
                  </TableColumn>

                  <TableColumn>
                    {messageLabel}
                  </TableColumn>

                  <TableColumn className="text-right">
                    {actionLabel}
                  </TableColumn>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.05]">
                {data.map((product) => (
                  <tr
                    key={product.id}
                    tabIndex={0}
                    onClick={() =>
                      setSelectedProduct(product)
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " "
                      ) {
                        event.preventDefault();
                        setSelectedProduct(product);
                      }
                    }}
                    className="group cursor-pointer
                      outline-none transition-colors
                      hover:bg-white/[0.025]
                      focus-visible:bg-white/[0.04]"
                  >
                    <td className="px-5 py-4">
                      <ProductCell product={product} />
                    </td>

                    <td className="px-5 py-4">
                      <LastUploadedCell
                        value={product.lastUploaded}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <StockCell
                        value={product.inStock}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge
                        status={product.status}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <PriceCell
                        value={product.price}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <MessageCell
                        message={product.message}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <ActionButtons
                        product={product}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      {/* ---------------------------------------------------------------------- */}
{/* Mobile List                                                            */}
{/* ---------------------------------------------------------------------- */}

<div className="md:hidden">
  {/* Mobile Header */}
  <div
    className="border-b border-white/[0.07]
      bg-white/[0.02] px-4 py-3"
  >
    <p
      className="text-[10px] font-semibold uppercase
        tracking-[0.12em] text-slate-600"
    >
      {productListLabel}
    </p>
  </div>

  {/* Items */}
  <div className="divide-y divide-white/[0.04]">
    {data.map((product) => (
      <MobileProductItem
        key={product.id}
        product={product}
        onSelect={setSelectedProduct}
      />
    ))}
  </div>
</div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Detail Drawer                                                      */}
      {/* ------------------------------------------------------------------ */}

      <ProductDetailDrawer
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Example Page                                                               */
/* -------------------------------------------------------------------------- */

export default function InventoryPage() {
  return (
    <main className="min-h-screen p-2 text-slate-100 sm:p-4 md:p-5">
      <div className="mx-auto max-w-7xl">
        <InventoryTable
          productListLabel="Product List"
          lastUploadedLabel="Last Uploaded"
          inStocksLabel="In Stocks"
          statusLabel="Status"
          priceLabel="Price"
          actionLabel="Action"
          messageLabel="Message"
        />
      </div>
    </main>
  );
}
