"use client";

import { DEMO_MODE_KEY, HIGHLIGHT_DIFFERENCES_KEY } from "@/constants";
import { usePreferences } from "@/lib/PreferencesContext";
import { useEffect, useState } from "react";
import { MdOutlineSettings } from "react-icons/md";
import { IoSettingsOutline, IoClose } from "react-icons/io5";
import { toast } from "@yusufceng1z/ding-react";


type Props = {
  onModeChange?: (enabled: boolean) => void;
   onHighlightChange?: (enabled: boolean) => void;
};

export function SettingsButton({ onModeChange,onHighlightChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [selectedMode, setSelectedMode] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // highlight differences for oder rows
const {
  highlightDifferences,
  setHighlightDifferences,
} = usePreferences();

const [selectedHighlight, setSelectedHighlight] =
  useState(highlightDifferences);



useEffect(() => {
  const getCookie = (key: string) =>
    document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith(`${key}=`))
      ?.split("=")[1] === "true";

  const savedDemo = getCookie(DEMO_MODE_KEY);
  const savedHighlight = getCookie(HIGHLIGHT_DIFFERENCES_KEY);

  const frame = requestAnimationFrame(() => {
    setDemoMode(savedDemo);
    setSelectedMode(savedDemo);

    setHighlightDifferences(savedHighlight);
    setSelectedHighlight(savedHighlight);

    onHighlightChange?.(savedHighlight);

    setIsReady(true);
  });

  return () => cancelAnimationFrame(frame);
}, [setHighlightDifferences,onHighlightChange]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);


  function openModal() {
  setSelectedMode(demoMode);
  setSelectedHighlight(highlightDifferences);
  setIsOpen(true);

  requestAnimationFrame(() => {
    setIsVisible(true);
  });
}

  function closeModal() {
    setIsVisible(false);
    window.setTimeout(() => setIsOpen(false), 200);
  }
function handleConfirm() {
  const previousDemo = demoMode;
  const previousHighlight = highlightDifferences;

  const demoChanged = selectedMode !== demoMode;
  const highlightChanged = selectedHighlight !== highlightDifferences;

  if (!demoChanged && !highlightChanged) {
    closeModal();
    return;
  }

  const savePreferences = (demo: boolean, highlight: boolean) => {
    document.cookie =
      `${DEMO_MODE_KEY}=${demo}; Path=/; Max-Age=31536000; SameSite=Lax`;

    document.cookie =
      `${HIGHLIGHT_DIFFERENCES_KEY}=${highlight}; Path=/; Max-Age=31536000; SameSite=Lax`;

    setDemoMode(demo);
    setSelectedMode(demo);

    setHighlightDifferences(highlight);
    setSelectedHighlight(highlight);

    onModeChange?.(demo);
    onHighlightChange?.(highlight);
  };

  savePreferences(selectedMode, selectedHighlight);
  closeModal();

 const changes = [];

if (demoChanged) {
  changes.push(
    selectedMode ? "Demo mode enabled" : "Live mode enabled"
  );
}

if (highlightChanged) {
  changes.push(
    selectedHighlight
      ? "Order highlighting enabled"
      : "Order highlighting disabled"
  );
}

toast.success("Settings updated", {
  description: changes.join(" • "),
  action: {
    label: "Undo",
    onClick: () => {
      savePreferences(previousDemo, previousHighlight);

      return {
        type: "info",
        title: "Changes undone",
        description: "Your previous settings have been restored.",
      };
    },
  },
});
}

const hasChanges =
  selectedMode !== demoMode ||
  selectedHighlight !== highlightDifferences;

  return (
    <>
     <button
  type="button"
  onClick={openModal}
  aria-label="Settings"
  aria-haspopup="dialog"
  aria-expanded={isOpen}
  className="flex h-11 w-11 items-center justify-center
    rounded-full bg-gray-100 text-gray-700
    transition hover:bg-gray-200 cursor-pointer
    lg:h-9 lg:w-9 lg:border lg:border-gray-200/50
    lg:bg-transparent lg:text-gray-50
    lg:hover:bg-white/10"
>
  <IoSettingsOutline size={18} className="lg:hidden" />
  <IoSettingsOutline size={19} className="hidden lg:block" />
</button>

    {isOpen && isReady && (
  <div
    className={`fixed inset-0 z-[100] flex items-center
      justify-center  p-3 backdrop-blur-[6px]
      transition-opacity duration-200 -translate-y-32 lg:translate-y-0
      sm:p-4
      ${isVisible ? "opacity-100" : "opacity-0"}`}
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) closeModal();
    }}
  >
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-title"
      className={`w-full max-w-[340px] overflow-hidden
        rounded-[22px] border border-black/30 bg-white
        text-[#1c1c1e]
        shadow-[0_24px_80px_rgba(0,0,0,0.18)]
        transition-[opacity,transform] duration-200
        ease-[cubic-bezier(0.2,0.8,0.2,1)]
        motion-reduce:transition-none

        max-[380px]:max-w-[320px]
        sm:max-w-[340px] sm:rounded-[28px]

        ${
          isVisible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-2 scale-[0.96] opacity-0"
        }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2
        px-4 pb-3 pt-4
        sm:px-5 sm:pb-5 sm:pt-6
        lg:px-6">

        <div className="min-w-0 flex-1">
          <h2
            id="demo-title"
            className="text-[15px] font-semibold tracking-[-0.35px]
              sm:text-[18px] lg:text-[19px]
              lg:tracking-[-0.5px] flex gap-2 text-center items-center"
          >
             <MdOutlineSettings size={22} />  Settings
          </h2>

          <p className="mt-0.5 text-[10px] leading-[14px]
            text-[#8e8e93]
            sm:mt-1 sm:text-[12px] sm:leading-5
            lg:text-[13px]">
           Manage your workspace preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={closeModal}
          aria-label="Close"
          className="flex h-7 w-7 shrink-0 cursor-pointer
            items-center justify-center rounded-full
            bg-[#f2f2f7] text-[#8e8e93]
            transition-colors hover:bg-[#e5e5ea]
            active:scale-95 sm:h-8 sm:w-8"
        >
          <IoClose size={16} />
        </button>
      </div>

      {/* iOS-style settings row */}
      <div className="mx-3 flex items-center justify-between
        gap-2 rounded-[15px] bg-[#f5f5f7]
        px-3 py-2.5
        sm:mx-4 sm:rounded-2xl sm:px-4 sm:py-4
        lg:mx-5">

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium
            tracking-[-0.1px]
            sm:text-[13px] lg:text-[14px]">
            Enable demo mode
          </p>

          <p
            className={`mt-0.5 text-[10px]
              transition-colors duration-200
              sm:mt-1 sm:text-[12px]
              ${
                selectedMode
                  ? "text-blue-600"
                  : "text-[#8e8e93]"
              }`}
          >
            {selectedMode ? "Sample data" : "Live data"}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={selectedMode}
          aria-label="Enable demo mode"
          onClick={() => setSelectedMode((value) => !value)}
          className={`relative flex h-[25px] w-[43px] shrink-0
            cursor-pointer items-center rounded-full p-[2px]
            transition-colors duration-200 ease-in-out
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-blue-500 focus-visible:ring-offset-2
            motion-reduce:transition-none
            sm:h-[31px] sm:w-[51px]
            ${
              selectedMode ? "bg-[#34c759]" : "bg-[#e5e5ea]"
            }`}
        >
          <span
            className={`h-[21px] w-[21px] rounded-full bg-white
              shadow-[0_1px_3px_rgba(0,0,0,0.16)]
              transition-transform duration-200
              ease-[cubic-bezier(0.2,0.8,0.2,1)]
              motion-reduce:transition-none
              sm:h-[27px] sm:w-[27px]
              ${
                selectedMode
                  ? "translate-x-[18px] sm:translate-x-[20px]"
                  : "translate-x-0"
              }`}
          />
        </button>
      </div>

      <div className="mx-3 mt-2 flex items-center justify-between
  gap-2 rounded-[15px] bg-[#f5f5f7]
  px-3 py-2.5
  sm:mx-4 sm:rounded-2xl sm:px-4 sm:py-4
  lg:mx-5">

  <div className="min-w-0 flex-1">
    <p className="text-[11px] font-medium sm:text-[13px] lg:text-[14px]">
      Highlight order differences
    </p>

    <p className={`mt-0.5 text-[10px] sm:text-[12px]
      ${selectedHighlight ? "text-blue-600" : "text-[#8e8e93]"}`}>
      {selectedHighlight ? "Visual indicators enabled" : "Visual indicators disabled"}
    </p>
  </div>

  <button
    type="button"
    role="switch"
    aria-checked={selectedHighlight}
    aria-label="Highlight order differences"
    onClick={() => setSelectedHighlight(value => !value)}
    className={`relative flex h-[25px] w-[43px] shrink-0
      cursor-pointer items-center rounded-full p-[2px]
      transition-colors duration-200
      sm:h-[31px] sm:w-[51px]
      ${selectedHighlight ? "bg-[#34c759]" : "bg-[#e5e5ea]"}`}
  >
    <span
      className={`h-[21px] w-[21px] rounded-full bg-white
        shadow-[0_1px_3px_rgba(0,0,0,0.16)]
        transition-transform duration-200
        sm:h-[27px] sm:w-[27px]
        ${selectedHighlight
          ? "translate-x-[18px] sm:translate-x-[20px]"
          : "translate-x-0"
        }`}
    />
  </button>
</div>

      {/* Status */}
      <div className="px-4 pb-3 pt-2.5
        sm:px-5 sm:pb-5 sm:pt-4 lg:px-6">
        <p className="text-[10px] leading-[15px]
          text-[#8e8e93]
          sm:text-[12px] sm:leading-[18px]">
          {selectedMode
            ? "Explore freely using your predefined mock data."
            : "Your workspace is connected to live application data."}
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-2 border-t border-[#f2f2f7]
        px-3 py-2.5
        sm:gap-3 sm:px-4 sm:py-4
        lg:px-5">

        <button
          type="button"
          onClick={closeModal}
          className="min-w-0 flex-1 rounded-[11px]
            bg-[#f2f2f7] px-2 py-2
            text-[11px] font-semibold text-[#3a3a3c]
            cursor-pointer transition-colors
            hover:bg-[#e5e5ea] active:scale-[0.98]
            sm:rounded-[14px] sm:px-4 sm:py-3
            sm:text-[14px]"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={!hasChanges}
          className="min-w-0 flex-1 rounded-[11px]
            bg-[#007aff] px-2 py-2
            text-[11px] font-semibold text-white
            cursor-pointer transition-all duration-200
            hover:bg-[#006be6] active:scale-[0.98]
            disabled:cursor-default disabled:bg-[#e5e5ea]
            disabled:text-[#8e8e93]
            disabled:cursor-not-allowed
            sm:rounded-[14px] sm:px-4 sm:py-3
            sm:text-[14px]"
        >
          {hasChanges ? "Confirm" : "Done"}
        </button>
      </div>
    </section>
  </div>
)}
    </>
  );
}