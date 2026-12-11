/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FiAlertTriangle,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiCopy,
  FiGlobe,
  FiHash,
  FiLogOut,
  FiMail,
  FiMapPin,
  FiPhone,
  FiRefreshCw,
  FiSettings,
  FiShoppingBag,
  FiXCircle,
} from "react-icons/fi";

import type { ShopResponse } from "@/types/shop";
import Image from "next/image";

function formatDate(date: string, includeTime = false): string {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    ...(includeTime && {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  }).format(parsed);
}

function formatCurrency(currency: string): string {
  try {
    const formatter = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    });

    return `${currency} (${formatter.format(0)})`;
  } catch {
    return currency;
  }
}



interface InfoItemProps {
  icon: IconType;
  label: string;
  value?: string | null;
  description?: string;
  copyable?: boolean;
}

export function InfoItem({
  icon: Icon,
  label,
  value,
  description,
  copyable = false,
}: InfoItemProps) {
  const [copied, setCopied] = useState(false);

  const hasValue = Boolean(value?.trim());

  const handleCopy = async () => {
    if (!value || !hasValue) return;

    try {
      await navigator.clipboard.writeText(value);

      setCopied(true);
      toast.success(`Copied ${label}.`);

      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy. Please try again.");
    }
  };

  return (
    <div className="group relative flex min-w-0 items-start gap-3.5 rounded-xl border border-gray-200 bg-white p-4 transition-all duration-200 hover:border-indigo-200 hover:shadow-[0_3px_12px_rgba(15,23,42,0.04)] sm:p-5 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-indigo-900">

      {/* Icon */}
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-100/70 dark:bg-indigo-500/10 dark:text-indigo-400 dark:ring-indigo-500/15">
        <Icon size={19} strokeWidth={1.8} />
      </div>

      {/* Information */}
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-xs font-medium tracking-wide text-gray-500 dark:text-gray-400">
          {label}
        </p>

        <p className="mt-1.5 break-words text-sm font-semibold leading-5 text-gray-900 dark:text-gray-100">
          {hasValue ? value : "Not provided"}
        </p>

        {description && (
          <p className="mt-1.5 text-xs leading-4 text-gray-400 dark:text-gray-500">
            {description}
          </p>
        )}
      </div>

      {/* Copy action */}
      {copyable && hasValue && (
        <button
          type="button"
          onClick={handleCopy}
          title={copied ? "Copied" : `Copy ${label}`}
          aria-label={copied ? "Copied" : `Copy ${label}`}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-400 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400"
        >
          {copied ? (
            <FiCheck size={15} className="text-emerald-600" />
          ) : (
            <FiCopy size={14} />
          )}
        </button>
      )}
    </div>
  );
}


import type { IconType } from "react-icons";
import { toast } from "@yusufceng1z/ding-react";
import { logoutAction } from "@/lib/actions";

interface SectionHeaderProps {
  title: string;
  description: string;
  icon: IconType;
}

export function SectionHeader({
  title,
  description,
  icon: Icon,
}: SectionHeaderProps) {
  return (
    <div className="mb-5 flex items-center gap-3.5">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-400">
        <Icon size={19} strokeWidth={1.8} />
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="text-base font-bold tracking-tight text-gray-900 dark:text-white">
          {title}
        </h2>

        <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400 sm:text-[13px]">
          {description}
        </p>
      </div>
    </div>
  );
}


export default function ProfilePage() {
  const [shop, setShop] = useState<ShopResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShop = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/shops", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        signal,
        headers: {
          Accept: "application/json",
        },
      });

      if (response.status === 401) {
        throw new Error("Your session has expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error("Unable to fetch shop information.");
      }

      const result: ShopResponse = await response.json();

      if (!result.success || !result.data) {
        throw new Error("Invalid shop response received.");
      }

      setShop(result);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    void fetchShop(controller.signal);

    return () => controller.abort();
  }, [fetchShop]);

  
const handleLogout = async () => {
    await toast.promise(logoutAction(), {
      loading: "Logging out...",
      success: "Logged out successfully!",
      error: "Unable to logout.",
    });
    window.location.replace("/login")
};


  
  if (loading) {
    return (
      <main className="min-h-screen  px-4 py-8  sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl animate-pulse space-y-6">
          <div className="h-8 w-48 rounded-lg bg-gray-200 dark:bg-gray-800" />

          <div className="h-56 rounded-2xl bg-gray-200 dark:bg-gray-800" />

          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-20 rounded-xl bg-gray-200 dark:bg-gray-800"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error || !shop) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4 ">
        <div className="w-full max-w-md rounded-2xl border border-gray-200  p-8 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-50 text-red-500 dark:bg-red-500/10">
            <FiXCircle size={26} />
          </div>

          <h2 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
            Unable to load profile
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {error || "Shop information could not be found."}
          </p>

          <button
            onClick={() => void fetchShop()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <FiRefreshCw size={16} />
            Try again
          </button>
        </div>
      </main>
    );
  }

  const address = [
    shop.data.address.addressLine1,
    shop.data.address.addressLine2,
    shop.data.address.city,
    shop.data.address.state,
    shop.data.address.postalCode,
    shop.data.address.country,
  ]
    .filter(Boolean)
    .join(", ");

const initials =
  shop.data.name.match(/[A-Z]/g)?.slice(0, 2).join("") ||
  shop.data.name.trim().slice(0, 2).toUpperCase() ||
  "S";

  return (
    <main className="min-h-screen px-4 py-6  sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto w-full max-w-5xl space-y-6">

        {/* Page heading */}
   

        {/* Shop identity card */}
        <section className="relative overflow-hidden rounded-2xl border border-gray-200  shadow-sm dark:border-gray-800 dark:bg-gray-900">
          {/* Decorative background */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-primary-darkblue via-blue-500/50 to-blue-500" />

          {/* <div className="absolute right-0 top-0 size-64 translate-x-20 -translate-y-32 rounded-full border-[35px] border-white/10" /> */}

<div className="absolute right-0 top-0 size-64 translate-x-12 -translate-y-20 overflow-hidden opacity-60">
  <Image
    src="/images/meta-logo2.png"
    alt=""
    fill
    priority
    className="object-contain"
  />
</div>
          <div className="relative px-5 pb-6 pt-12 sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end">

              {/* Initial avatar */}
              <div className="flex size-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-black to-blue-700 text-4xl font-extrabold text-white shadow-lg dark:border-gray-900">
                {initials}
              </div>

              {/* Shop information */}
              <div className="min-w-0 flex-1 sm:pb-1">
                <div className="flex flex-wrap items-center text-center md:-translate-y-6  gap-2">
                  <h2 className="break-words text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
                    {shop.data.name}
                  </h2>

                  {shop.data.isActive ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                      <FiCheckCircle size={13} />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-400">
                      <FiXCircle size={13} />
                      Inactive
                    </span>
                  )}
                </div>


              </div>

              {/* Shop ID */}
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 dark:border-gray-700 dark:bg-gray-800">
                <FiHash className="shrink-0 text-gray-400" />

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                    Shop ID
                  </p>

                  <p className="max-w-[190px] truncate text-xs font-semibold text-gray-700 dark:text-gray-200">
                    {shop.data._id}
                  </p>
                </div>

                <button
                  onClick={() =>{
                    navigator.clipboard.writeText(shop.data._id);
                    toast.success("Copied Shop Id!");}

                  }
                  title="Copy shop ID"
                  aria-label="Copy shop ID"
                  className="rounded-md p-1.5 text-gray-400 hover:bg-gray-200 hover:text-indigo-600 dark:hover:bg-gray-700"
                >
                  <FiCopy size={14} />
                </button>
              </div>
            </div>

            {/* Metadata */}
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 border-t border-gray-100 pt-5 dark:border-gray-800">
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <FiCalendar size={15} />
                Shop Active since {formatDate(shop.data.createdAt)}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <FiCalendar size={15} />
                Member since {formatDate(shop.user.joinedAt)}
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <FiClock size={15} />
                Details Updated {formatDate(shop.data.updatedAt)}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <FiClock size={15} />
                Last Login At {formatDate(shop.user.lastLoginAt, true)}
              </div>
            </div>
          </div>
        </section>

        {/* user information */}
       <section className="rounded-2xl border border-gray-200 p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-7">
          <SectionHeader
            icon={FiUserIcon}
            title="User Contact information"
            description="Your contact details."
          />

          <div className="grid gap-3 sm:grid-cols-2">
             <InfoItem
              icon={FiMail}
              label="User Name"
              value={shop.user.name}
            />

            <InfoItem
              icon={FiPhone}
              label="Role"
              value={shop.user.role}
            />
            <InfoItem
              icon={FiMail}
              label="Email address"
              value={shop.user.email}
              copyable
            />

            <InfoItem
              icon={FiPhone}
              label="Phone number"
              value={shop.user.phone}
              copyable
            />
          </div>
        </section>


        {/* Contact information */}
        <section className="rounded-2xl border border-gray-200 p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-7">
          <SectionHeader
            icon={FiUserIcon}
            title="Shop Contact information"
            description="Your shop's primary contact details."
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <InfoItem
              icon={FiMail}
              label="Email address"
              value={shop.data.email}
              copyable
            />

            <InfoItem
              icon={FiPhone}
              label="Phone number"
              value={shop.data.phone}
              copyable
            />
          </div>
        </section>

        {/* Address */}
        <section className="rounded-2xl border border-gray-200  p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-7">
          <SectionHeader
            icon={FiMapPin}
            title="Business address"
            description="Your registered shop location."
          />

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/50 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                <FiMapPin size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {shop.data.name}
                </p>

                <p className="mt-2 break-words text-sm leading-7 text-gray-600 dark:text-gray-300">
                  {address || "No address provided"}
                </p>

                <button
                  onClick={() => {
                    if (address) {
                      void navigator.clipboard.writeText(address);
                      toast.success("Copied Shop address!")
                    }
                  }}
                  disabled={!address}
                  className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-40 dark:text-indigo-400"
                >
                  <FiCopy size={13} />
                  Copy address
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Regional settings */}
        <section className="rounded-2xl border border-gray-200  p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-7">
          <SectionHeader
            icon={FiSettings}
            title="Regional preferences"
            description="Localization settings used by your shop.data."
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <InfoItem
              icon={FiGlobe}
              label="Currency"
              value={formatCurrency(shop.data.currency)}
              copyable
            />

            <InfoItem
              icon={FiClock}
              label="Timezone"
              value={shop.data.timezone}
              copyable
            />
          </div>
        </section>

        {/* logout section */}
    
<section className="overflow-hidden rounded-2xl border border-red-200/70 bg-white shadow-sm dark:border-red-900/50 dark:bg-gray-900">

  {/* Header */}
  <div className="border-b border-red-100 px-5 py-5 dark:border-red-900/40 sm:px-7 bg-red-500/10">
    <div className="flex items-center gap-3 ">
      <div className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
        <FiAlertTriangle size={19} />
      </div>

      <div>
        <h3 className="text-sm font-bold text-gray-900 dark:text-white">
          Danger Zone
        </h3>
        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
          Manage sensitive account actions.
        </p>
      </div>
    </div>
  </div>

  {/* Logout action */}
  <div className="p-5 sm:p-7 ">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
          <FiLogOut size={17} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            Sign out of your account
          </p>

          <p className="mt-1 max-w-md text-xs leading-5 text-gray-500 dark:text-gray-400">
            End your current session on this device. You&apos;ll need to sign in again to access your account.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="cursor-pointer inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 text-xs font-semibold text-red-600 shadow-sm transition-all hover:border-red-300 hover:bg-red-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/60 dark:bg-red-500/10 dark:text-red-400 dark:hover:border-red-800 dark:hover:bg-red-500/20"
      >
      
          <FiLogOut size={15} />
        

      Logout
      </button>

    </div>
  </div>
</section>


        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-gray-200 py-5 text-center dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p className="text-xs text-gray-400">
            Shop profile information
          </p>

          <p className="text-xs text-gray-400">
            Last synchronized: {formatDate(shop.data.updatedAt)}
          </p>
        </div>
      </div>
    </main>
  );
}

// Keep the section icon consistent with react-icons.
function FiUserIcon(props: React.ComponentProps<"svg">) {
  return <FiShoppingBag {...props} />;
}
