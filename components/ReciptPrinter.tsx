"use client";

import {
  createContext,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import { FiCheckCircle, FiLoader } from "react-icons/fi";
import gsap from "gsap";

export type ReceiptPrinterStage =
  | "processing"
  | "printing"
  | "complete";

export type ReceiptFeedMotion = "smooth" | "stepped";

export type ReceiptPrinterRootProps = Omit<
  ComponentPropsWithoutRef<"section">,
  "children"
> & {
  animate?: boolean;
  children: ReactNode;
  feedMotion?: ReceiptFeedMotion;
  stage: ReceiptPrinterStage;
   autoPrint?: boolean;
  onStageChange?: (stage: ReceiptPrinterStage) => void;
};

export type ReceiptPrinterMachineProps =
  ComponentPropsWithoutRef<"div">;

export type ReceiptPrinterHeaderProps =
  ComponentPropsWithoutRef<"div">;

export type ReceiptPrinterScreenProps =
  ComponentPropsWithoutRef<"div">;

export type ReceiptPrinterOutputProps =
  ComponentPropsWithoutRef<"div">;

export type ReceiptPrinterPaperProps =
  ComponentPropsWithoutRef<"article">;

export type ReceiptPrinterStatusProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "children"
> & {
  children?: ReactNode;
};

type ReceiptPrinterContextValue = {
  animate: boolean;
  feedMotion: ReceiptFeedMotion;
  shouldMove: boolean;
  stage: ReceiptPrinterStage;
};

const ReceiptPrinterContext =
  createContext<ReceiptPrinterContextValue | null>(null);

const statusLabels: Record<ReceiptPrinterStage, ReactNode> = {
  processing: "Processing your order",
  printing: "Printing your receipt",
  complete: "Order complete",
};

const receiptToothCount = 40;
const receiptToothDepth = 4;

const receiptToothPoints = Array.from(
  { length: receiptToothCount * 2 },
  (_, index) => {
    const x =
      100 -
      ((index + 1) * 100) /
        (receiptToothCount * 2);

    const y =
      index % 2 === 0
        ? "100%"
        : `calc(100% - ${receiptToothDepth}px)`;

    return `${x}% ${y}`;
  },
).join(", ");

// zig zag paper end
const receiptClipPath = `polygon(
  0 0,
  100% 0,
  100% calc(100% - ${receiptToothDepth}px),
  ${receiptToothPoints}
)`;

/*
 * These values intentionally mimic the original stepped feed.
 */
const printingTransforms = [
  "translateY(calc(-100% + 2px))",
  "translateY(-91%)",
  "translateY(-91%)",
  "translateY(-81%)",
  "translateY(-81%)",
  "translateY(-70%)",
  "translateY(-70%)",
  "translateY(-58%)",
  "translateY(-58%)",
  "translateY(-45%)",
  "translateY(-45%)",
  "translateY(-32%)",
  "translateY(-32%)",
  "translateY(-20%)",
  "translateY(-20%)",
  "translateY(-10%)",
  "translateY(-10%)",
  "translateY(-3%)",
  "translateY(-3%)",
  "translateY(0%)",
];

const printingTimes = [
  0,
  0.075,
  0.105,
  0.18,
  0.21,
  0.285,
  0.315,
  0.39,
  0.42,
  0.495,
  0.525,
  0.6,
  0.63,
  0.705,
  0.735,
  0.81,
  0.84,
  0.915,
  0.945,
  1,
];

function cn(
  ...classes: Array<string | false | null | undefined>
) {
  return classes.filter(Boolean).join(" ");
}

function useReceiptPrinter(component: string) {
  const context = useContext(ReceiptPrinterContext);

  if (!context) {
    throw new Error(
      `${component} must be used inside ReceiptPrinter.Root.`,
    );
  }

  return context;
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

function ReceiptPrinterRoot({
  "aria-label": ariaLabel = "Receipt printer",
  animate = true,
  children,
  className,
  feedMotion = "stepped",
  stage,
  autoPrint = false,
  onStageChange,
  ...props
}: ReceiptPrinterRootProps) {
  const [reducedMotion, setReducedMotion] =
    usePrefersReducedMotion();

  const shouldMove = animate && !reducedMotion;

  useEffect(() => {
    if (!autoPrint || !onStageChange) return;
    if (stage !== "processing") return;

    const printingTimer = setTimeout(() => {
      onStageChange("printing");
    }, 650);

    return () => {
      clearTimeout(printingTimer);
    };
  }, [autoPrint, stage, onStageChange]);

  useEffect(() => {
    if (!autoPrint || !onStageChange) return;
    if (stage !== "printing") return;

    const completeTimer = setTimeout(() => {
      onStageChange("complete");
    }, 1900);

    return () => {
      clearTimeout(completeTimer);
    };
  }, [autoPrint, stage, onStageChange]);

  return (
    <ReceiptPrinterContext.Provider
      value={{
        animate,
        feedMotion,
        shouldMove,
        stage,
      }}
    >
      <section
        aria-label={ariaLabel}
        data-stage={stage}
        className={cn(
          "relative isolate flex w-full max-w-sm flex-col items-center",
          className,
        )}
        {...props}
      >
        {children}
      </section>
    </ReceiptPrinterContext.Provider>
  );
}

/* -------------------------------------------------------------------------- */
/* Machine                                                                    */
/* -------------------------------------------------------------------------- */

function ReceiptPrinterMachine({
  children,
  className,
  ...props
}: ReceiptPrinterMachineProps) {
  return (
    <div
      className={cn(
        "relative isolate w-full overflow-hidden rounded-3xl",
        "border border-zinc-300 bg-zinc-200 p-3 pb-8",
        "shadow-[0_20px_36px_-20px_rgba(0,0,0,.35),0_6px_14px_-8px_rgba(0,0,0,.2),inset_0_1px_0_rgba(255,255,255,.6),inset_0_-1px_0_rgba(0,0,0,.15)]",
        "dark:border-zinc-700 dark:bg-zinc-800",
        "dark:shadow-[0_20px_36px_-20px_rgba(0,0,0,.65),0_6px_14px_-8px_rgba(0,0,0,.4),inset_0_1px_0_rgba(255,255,255,.08),inset_0_-1px_0_rgba(0,0,0,.45)]",
        className,
      )}
      {...props}
    >
      {/* subtle plastic texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.8'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10">
        {children}
      </div>

      {/* bottom slot */}
      <div
        aria-hidden
        className="absolute inset-x-6 bottom-3 z-40 h-2 rounded bg-zinc-900 opacity-50 shadow-inner dark:bg-black"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

function ReceiptPrinterHeader({
  children,
  className,
  ...props
}: ReceiptPrinterHeaderProps) {
  return (
    <div
      className={cn(
        "relative z-10 flex h-11 items-start justify-between",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Screen                                                                     */
/* -------------------------------------------------------------------------- */

function ReceiptPrinterScreen({
  children,
  className,
  ...props
}: ReceiptPrinterScreenProps) {
  return (
    <div
      className={cn(
        "relative z-10 isolate overflow-hidden rounded-[1rem]",
        "border border-zinc-800 bg-zinc-950 p-4",
        "text-zinc-100 shadow-inner shadow-black/80",
        "dark:border-zinc-950 dark:bg-zinc-950",
        className,
      )}
      {...props}
    >
      {/* screen glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_24px_4px_rgba(0,0,0,.6)]"
      />

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Status                                                                     */
/* -------------------------------------------------------------------------- */

function ReceiptPrinterStatus({
  children,
  className,
  ...props
}: ReceiptPrinterStatusProps) {
  const { animate, shouldMove, stage } =
    useReceiptPrinter("ReceiptPrinter.Status");

  const previousStage = useRef(stage);
  const textRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!textRef.current || !iconRef.current) return;

    if (!animate || !shouldMove) {
      gsap.set(textRef.current, {
        opacity: 1,
        y: 0,
      });

      gsap.set(iconRef.current, {
        opacity: 1,
        scale: 1,
      });

      previousStage.current = stage;
      return;
    }

    if (previousStage.current === stage) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.to(textRef.current, {
        opacity: 0,
        y: -4,
        duration: 0.12,
        ease: "power2.in",
      })
        .set(textRef.current, {
          y: 4,
        })
        .to(textRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.18,
          ease: "power3.out",
        });

      gsap.fromTo(
        iconRef.current,
        {
          opacity: 0,
          scale: 0.92,
        },
        {
          opacity: 1,
          scale: 1,
          duration: 0.16,
          ease: "power3.out",
        },
      );
    });

    previousStage.current = stage;

    return () => ctx.revert();
  }, [stage, animate, shouldMove]);

  const isComplete = stage === "complete";

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2",
        className,
      )}
      {...props}
    >
      <span
        ref={iconRef}
        aria-hidden
        className="grid size-5 shrink-0 place-items-center"
      >
        {isComplete ? (
          <FiCheckCircle
            size={18}
            className="text-emerald-500"
          />
        ) : (
          <FiLoader
            size={18}
            className={cn(
              "text-zinc-400",
              animate &&
                shouldMove &&
                "animate-spin",
            )}
          />
        )}
      </span>

      <div
        aria-live="polite"
        className="min-w-0 flex-1"
        role="status"
      >
        <div
          ref={textRef}
          className="truncate text-xs font-medium leading-none text-zinc-400"
        >
          {children ?? statusLabels[stage]}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Output                                                                     */
/* -------------------------------------------------------------------------- */

function ReceiptPrinterOutput({
  children,
  className,
  ...props
}: ReceiptPrinterOutputProps) {
  const {
    animate,
    feedMotion,
    shouldMove,
    stage,
  } = useReceiptPrinter("ReceiptPrinter.Output");

  const outputRef = useRef<HTMLDivElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  const isReceiptVisible = stage !== "processing";

  const stepped =
    feedMotion === "stepped" &&
    stage === "printing" &&
    shouldMove;

  useEffect(() => {
    if (!receiptRef.current) return;

    const receipt = receiptRef.current;

    if (!animate || !shouldMove) {
      gsap.set(receipt, {
        opacity: isReceiptVisible ? 1 : 0,
        yPercent: isReceiptVisible ? 0 : -100,
      });

      return;
    }

    const ctx = gsap.context(() => {
      /*
       * Processing -> receipt starts hidden above the slot.
       */
      if (stage === "processing") {
        gsap.set(receipt, {
          opacity: 0,
          yPercent: -100,
        });

        return;
      }

      /*
       * Complete means receipt is fully fed.
       */
      if (stage === "complete") {
        gsap.to(receipt, {
          opacity: 1,
          yPercent: 0,
          duration: 0.35,
          ease: "power3.out",
        });

        return;
      }

      /*
       * Printing.
       */
      if (stage === "printing") {
        if (stepped) {
          const timeline = gsap.timeline();

          printingTransforms.forEach(
            (transform, index) => {
              const match = transform.match(
                /(-?\d+(?:\.\d+)?)%/,
              );

              if (!match) return;

              const yPercent = parseFloat(match[1]);

              if (index === 0) {
                gsap.set(receipt, {
                  opacity: 1,
                  yPercent,
                });
              } else {
                timeline.to(receipt, {
                  yPercent,
                  duration:
                    (printingTimes[index] -
                      printingTimes[index - 1]) *
                    1.75,
                  ease: "none",
                });
              }
            },
          );
        } else {
          gsap.fromTo(
            receipt,
            {
              opacity: 0,
              yPercent: -100,
            },
            {
              opacity: 1,
              yPercent: 0,
              duration: 1.75,
              ease: "power2.inOut",
            },
          );
        }
      }
    }, outputRef);

    return () => ctx.revert();
  }, [
    stage,
    animate,
    shouldMove,
    stepped,
    isReceiptVisible,
  ]);
return (
  <div
    ref={outputRef}
    className={cn(
      "relative z-50 -mt-4 h-full",
      "w-[calc(80%+30rem)] max-w-full",
      "overflow-hidden px-6",
      className,
    )}
    {...props}
  >
    {/* Strong printer-contact shadow */}
    {isReceiptVisible && (
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-x-6
          -top-2
          z-30
          h-4
          bg-black
          blur-[10px]
        "
      />
    )}

    {/* Receipt */}
    <div
      ref={receiptRef}
      aria-hidden={stage !== "complete"}
      className={cn(
        "relative isolate",

        // Tiny physical edge
        "ring-1 ring-black/10",

        // Main 3D elevation
        // "drop-shadow-[0_6px_4px_rgba(0,0,0,0.18)]",
        // "drop-shadow-[0_16px_18px_rgba(0,0,0,0.22)]",
        // "drop-shadow-[0_28px_38px_rgba(0,0,0,0.5)]",

        // Tight shadow directly underneath the receipt
        "before:pointer-events-none",
        "before:absolute",
        "before:inset-x-1",
        "before:top-1",
        "before:bottom-2",
        "before:z-0",
        "before:rounded-[2px]",
        "before:bg-black/20",
        "before:blur-[3px]",
        "before:translate-y-1",

        // Wide ambient floor shadow
        "after:pointer-events-none",
        "after:absolute",
        "after:left-[5%]",
        "after:right-[5%]",
        "after:bottom-0",
        "after:z-0",
        "after:h-8",
        "after:translate-y-4",
        "after:rounded-full",
        "after:bg-black/25",
        "after:blur-2xl",
      )}
    >
      {children}
    </div>
  </div>
);


}

/* -------------------------------------------------------------------------- */
/* Paper                                                                      */
/* -------------------------------------------------------------------------- */

function ReceiptPrinterPaper({
  children,
  className,
  style,
  ...props
}: ReceiptPrinterPaperProps) {
  return (
    <article
      className={cn(
        "relative z-10 min-h-80",
        "bg-[#faf9f4] bg-repeat",
        "px-6 pt-7 pb-8",
        "font-mono text-sm text-zinc-900",
        "shadow-sm",
        className,
      )}
      style={{
        backgroundImage: "url('/white-paper-texture.jpg')",
  backgroundSize: "300px 300px",
        clipPath: receiptClipPath,
        ...style,
      }}
      {...props}
    >
      {children}
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Reduced motion                                                             */
/* -------------------------------------------------------------------------- */

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const update = () => setReduced(media.matches);

    update();

    media.addEventListener("change", update);

    return () =>
      media.removeEventListener("change", update);
  }, []);

  return [reduced, setReduced] as const;
}

/* -------------------------------------------------------------------------- */
/* Compound component                                                         */
/* -------------------------------------------------------------------------- */

export const ReceiptPrinter = {
  Root: ReceiptPrinterRoot,
  Machine: ReceiptPrinterMachine,
  Header: ReceiptPrinterHeader,
  Screen: ReceiptPrinterScreen,
  Status: ReceiptPrinterStatus,
  Output: ReceiptPrinterOutput,
  Paper: ReceiptPrinterPaper,
};
