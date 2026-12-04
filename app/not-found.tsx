import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 text-white sm:px-6">
      {/* Main */}
      <div className="relative flex w-full max-w-xl flex-col items-center">
        {/* 404 */}
        {/* // todo: add navs */}
        <h1
          className="
            relative
            select-none
            text-center
            text-[clamp(6rem,28vw,14rem)]
            font-black
            leading-[0.8]
            tracking-[-0.06em]
            text-white
            sm:text-[clamp(8rem,22vw,14rem)]
          "
        >
          404
        </h1>

        {/* Message */}
        <div className="mt-8 flex w-full flex-col items-center text-center sm:mt-12">
          {/* Label */}
          <div className="mb-4 flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-lightgreen" />

            <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-white/40 sm:text-[10px] sm:tracking-[0.35em]">
              Page not found
            </p>

            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-lightgreen" />
          </div>

          {/* Description */}
          <p className="max-w-[20rem] px-2 text-sm leading-6 text-white/40 sm:max-w-sm">
            The page you&apos;re looking for doesn&apos;t exist or may have been
            moved.
          </p>

          {/* CTA */}
          <Link
            href="/dashboard"
            className="
              group
              mt-7
              inline-flex
              min-h-11
              items-center
              gap-2
              rounded-full
              border
              border-primary-lightgreen/20
              bg-primary-lightgreen
              px-6
              py-3
              text-xs
              font-bold
              text-primary-darkblue
              shadow-[0_8px_30px_rgba(69,254,68,0.12)]
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:shadow-[0_12px_35px_rgba(69,254,68,0.2)]
              active:translate-y-0
              active:scale-[0.98]
              sm:px-7
            "
          >
            Return Home

            <span className="transition-transform duration-300 group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
      </div>

      {/* Bottom branding */}
      <Link href="https://github.com/piyushpatelcodes"
        className="
          absolute
          bottom-5
          left-4
          right-4
          flex
          flex-col
          items-center
          justify-center
          gap-1
          text-center
          text-white/20
          sm:bottom-7
          sm:flex-row
          sm:gap-2
        "
      >
        <span className="text-[8px] font-semibold uppercase tracking-[0.18em] sm:text-[9px] sm:tracking-[0.25em]">
          ₹ Finance Dashboard
        </span>

        <span className="text-[8px] font-mono font-semibold uppercase tracking-[0.18em] text-primary-lightgreen sm:text-[9px] sm:tracking-[0.25em]">
          by @piyushpatelcodes
        </span>
      </Link>
    </main>
  );
}
