import { OrderStatus, PaymentStatus } from "@/constants";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoCheckmark, IoChevronDown } from "react-icons/io5";

export function StatusDropdown<T extends OrderStatus | PaymentStatus>({
  label,
  value,
  options,
  onSelect,
}: {
  label?: string;
  value: T;
  options: T[];
  onSelect: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });

  const buttonRef = useRef<HTMLButtonElement>(null);

 

const handleToggle = () => {
  if (open) {
    setOpen(false);
    return;
  }

  const rect = buttonRef.current?.getBoundingClientRect();
  if (!rect) return;

  const menuHeight = options.length * 38 + 12;
  const spaceBelow = window.innerHeight - rect.bottom;
  const spaceAbove = rect.top;

  const openUpward =
    spaceBelow < menuHeight && spaceAbove > spaceBelow;

  setPosition({
    top: openUpward
      ? rect.top - 6
      : rect.bottom + 6,
    left: rect.left,
    width: Math.max(rect.width, 140),
  });

  setOpen(true);

  setOpenUp(openUpward);
};

  useEffect(() => {
    if (!open) return;

    const close = () => setOpen(false);

    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);

    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  return (
    <div className="relative min-w-0">
      <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        {label || ""}
      </label>

      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        className=" cursor-pointer
          flex h-9 w-full items-center justify-between gap-2
          rounded-lg border border-white/[0.08]
          bg-[#1b1d23] px-2.5
          text-[11px] font-medium text-slate-200
          transition-all duration-200
          hover:border-white/[0.16]
          hover:bg-white/[0.04]
          focus-visible:outline-none
          focus-visible:ring-1 focus-visible:ring-blue-400/50
        "
      >
        <span className="truncate">{value.toUpperCase().charAt(0) + value.slice(1).toLowerCase()}</span>

        <IoChevronDown
          size={13}
          className={`shrink-0 text-slate-500 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open &&
        createPortal(
          <>
            <button
              type="button"
              aria-label="Close dropdown"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[9998] cursor-pointer"
            />

            <div
             style={{
  position: "fixed",
  top: openUp ? undefined : position.top,
  bottom: openUp
    ? window.innerHeight - position.top
    : undefined,
  left: position.left,
  width: position.width,
  maxHeight: openUp
    ? position.top - 12
    : window.innerHeight - position.top - 12,
}}
              className="
                z-[9999] overflow-hidden
                rounded-xl border border-white/10
                bg-[#151719] p-1.5
                shadow-2xl shadow-black/40
              "
            >
              {options.map((option) => (
                <button
                  key={option}
                  type="button"
                  disabled={option === value}
                  onClick={() => {
                    setOpen(false);
                    if (option !== value) onSelect(option);
                  }}
                  className={`
                    flex w-full items-center justify-between gap-2 cursor-pointer
                    rounded-lg px-2.5 py-2.5
                    text-left text-[11px]
                    transition-colors
                    ${
                      option === value
                        ? "bg-blue-400/[0.08] text-blue-300"
                        : "text-white/60 hover:bg-white/[0.07] hover:text-white"
                    }
                  `}
                >
                  {option.toUpperCase().charAt(0) + option.slice(1).toLowerCase()}

                  {option === value && (
                    <IoCheckmark
                      size={14}
                      className="shrink-0 text-blue-400"
                    />
                  )}
                </button>
              ))}
            </div>
          </>,
          document.body
        )}
    </div>
  );
}
