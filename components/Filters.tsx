"use client";

import { useEffect, useRef, useState } from "react";
import {    priceOptions, statusOptions } from "@/constants";
import {
  IoCalendarOutline,
  IoCheckmark,
  IoChevronDown,
  IoCloseCircleOutline,
  IoSearchOutline,
  IoWalletOutline,
} from "react-icons/io5";

type FilterKey = "heading" | "price" | "status" | "dateRange" | "search";

type DropdownType = "price" | "status" | null;

export type FilterState = {
  price: string;
  status: string;
  dateFrom: string;
  dateTo: string;
  search: string;
};

const DEFAULT_FILTERS: FilterState = {
  price: "All prices",
  status: "All Status",
  dateFrom: "",
  dateTo: "",
  search: "",
};

type FiltersProps = {
  /**
   * Filters to render.
   * If omitted, all filters are rendered.
   */
  visible?: FilterKey[];
  priceOptionsParam?: readonly string[];
   onFilterChange?: (filters: FilterState) => void;
};

const ALL_FILTERS: FilterKey[] = [
  "heading",
  "price",
  "status",
  "dateRange",
  "search",
];

export default function Filters({ visible = ALL_FILTERS, priceOptionsParam = priceOptions,onFilterChange }: FiltersProps) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const [openDropdown, setOpenDropdown] = useState<DropdownType>(null);

  const filterRef = useRef<HTMLDivElement>(null);
  /*
   * Close dropdown on outside click or Escape
   */
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

const updateFilter = <K extends keyof FilterState>(
  key: K,
  value: FilterState[K],
) => {
  const updated = {
    ...filters,
    [key]: value,
  };

  setFilters(updated);
  onFilterChange?.(updated);
};

  const toggleDropdown = (dropdown: Exclude<DropdownType, null>) => {
    setOpenDropdown((current) => (current === dropdown ? null : dropdown));
  };

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    onFilterChange?.(DEFAULT_FILTERS);
    setOpenDropdown(null);
  };

  const visibleFilters = new Set(visible);

  const activeFilterCount =
    Number(visibleFilters.has("price") && filters.price !== "All prices") +
    Number(visibleFilters.has("status") && filters.status !== "All Status") +
    Number(
      visibleFilters.has("dateRange") &&
        Boolean(filters.dateFrom || filters.dateTo),
    ) +
    Number(visibleFilters.has("search") && Boolean(filters.search.trim()));

  return (
    <div
      ref={filterRef}
      className="
        mx-auto flex w-full flex-wrap items-center gap-2
        rounded-2xl p-4
        text-white/70
      "
    >
      {/* Label */}
      {visibleFilters.has("heading") && (
        <div className="flex shrink-0 items-center gap-2 px-2 text-sm font-semibold text-white sm:px-3">
          <span>Active Filters</span>

          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-2 text-xs font-bold text-primary-darkblue">
            {activeFilterCount}
          </span>
        </div>
      )}

      {/* Price */}
      {visibleFilters.has("price") && (
        <FilterDropdown
          value={filters.price}
          options={priceOptionsParam}
          icon={
            <IoWalletOutline
              size={15}
              className="text-white/40 transition-colors group-hover:text-primary-lightgreen"
            />
          }
          open={openDropdown === "price"}
          onToggle={() => toggleDropdown("price")}
          onSelect={(value) => {
            updateFilter("price", value);
            setOpenDropdown(null);
          }}
          minWidth="min-w-48"
        />
      )}

      {/* Status */}
      {visibleFilters.has("status") && (
        <FilterDropdown
          value={filters.status}
          options={statusOptions}
          icon={
            <span className="h-1.5 w-1.5 rounded-full bg-primary-lightgreen shadow-[0_0_8px_rgba(69,254,68,0.6)]" />
          }
          open={openDropdown === "status"}
          onToggle={() => toggleDropdown("status")}
          onSelect={(value) => {
            updateFilter("status", value);
            setOpenDropdown(null);
          }}
          minWidth="min-w-40"
        />
      )}

      {/* Date From */}

      {visibleFilters.has("dateRange") && (
        <>
          <DateFilter
            label="From"
            value={filters.dateFrom}
            onChange={(value) => updateFilter("dateFrom", value)}
          />

          {/* Date To */}
          <DateFilter
            label="To"
            value={filters.dateTo}
            min={filters.dateFrom}
            onChange={(value) => updateFilter("dateTo", value)}
          />
        </>
      )}

      {/* Search */}
      {visibleFilters.has("search") && (
        <div
          className="
          flex h-12 min-w-44 flex-1
          items-center gap-2
          rounded-full border border-white/10
          bg-white/5 px-3
          transition-all duration-200
          focus-within:border-primary-lightgreen/40
          focus-within:bg-white/10
          sm:max-w-xs
        "
        >
          <IoSearchOutline size={16} className="shrink-0 text-white/40" />

          <input
            type="search"
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            placeholder="Enter invoice #..."
            className="
            min-w-0 flex-1
            bg-transparent
            text-xs text-white
            outline-none
            placeholder:text-white/30
          "
          />

          {filters.search && (
            <button
              type="button"
              onClick={() => updateFilter("search", "")}
              className="
              text-white/30
              transition-colors
              hover:text-white
              cursor-pointer
            "
              aria-label="Clear search"
            >
              <IoCloseCircleOutline size={15} />
            </button>
          )}
        </div>
      )}

      {/* Clear */}
      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="
            h-12 shrink-0 rounded-full
            px-3 text-xs font-medium
            text-white/40
            transition-colors
            hover:bg-red-500/50
            hover:text-white
            cursor-pointer
          "
        >
          Clear
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Dropdown                                                                    */
/* -------------------------------------------------------------------------- */

type FilterDropdownProps = {
  value: string;
  options: readonly string[];
  icon: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  onSelect: (value: string) => void;
  minWidth: string;
};

function FilterDropdown({
  value,
  options,
  icon,
  open,
  onToggle,
  onSelect,
  minWidth,
}: FilterDropdownProps) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        className="
          group flex h-12 shrink-0 items-center gap-2
          rounded-full border border-white/10
          bg-white/5 px-3
          text-xs font-medium text-white/70
          transition-all duration-200
          hover:border-white/20
          hover:bg-white/10
          hover:text-white
          active:scale-[0.98]
          cursor-pointer
        "
      >
        {icon}

        <span>{value}</span>

        <IoChevronDown
          size={13}
          className={`
            text-white/30
            transition-transform
            duration-200
            ${open ? "rotate-180" : ""}
          `}
        />
      </button>

      {open && (
        <div
          className={`
            absolute left-0 top-full z-50 mt-2
            ${minWidth}
            overflow-hidden
            rounded-2xl
            border border-white/10
            bg-[#151719]
            p-1.5
            shadow-2xl
            shadow-black/30
          `}
        >
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onSelect(option)}
              className="
                flex w-full items-center justify-between
                rounded-xl px-3 py-2.5
                text-left text-xs
                text-white/60
                transition-colors
                hover:bg-white/10
                hover:text-white
                cursor-pointer
              "
            >
              {option}

              {value === option && (
                <IoCheckmark size={15} className="text-primary-lightgreen" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Date                                                                        */
/* -------------------------------------------------------------------------- */

type DateFilterProps = {
  label: string;
  value: string;
  min?: string;
  onChange: (value: string) => void;
};

function DateFilter({ label, value, min, onChange }: DateFilterProps) {
  return (
    <label
      className="
        flex h-12 min-w-0 shrink-0 items-center gap-2
        rounded-full border border-white/10
        bg-white/5 px-3
        transition-all duration-200
        focus-within:border-primary-lightgreen/40
        focus-within:bg-white/10
        cursor-pointer
      "
    >
      <IoCalendarOutline size={15} className="shrink-0 text-white/40" />

      <span className="text-xs text-white/40">{label}</span>

      <input
        type="date"
        value={value}
        min={min || undefined}
       max={new Date().toLocaleDateString("en-CA")}
        onChange={(e) => onChange(e.target.value)}
        className="
          w-28 min-w-0
          bg-transparent
          text-xs text-white/80
          outline-none
          [color-scheme:dark]
          cursor-pointer
        "
      />
    </label>
  );
}
