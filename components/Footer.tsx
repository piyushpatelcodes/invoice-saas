export default function Footer() {
  return (
    <footer className="mt-auto w-full px-4 pb-4 sm:px-6 lg:px-8 mb-5">
      <div
        className="
      flex
      flex-col
      items-center
      justify-between
      gap-2
      rounded-2xl
      border border-primary-darkblue/6
      bg-primary-darkblue/2.5
      px-4 py-3

      sm:flex-row
      sm:gap-4
      sm:px-5
    "
      >
        {/* Brand */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-medium ">Developed by</span>

          <span
            className="
          text-[11px]
          font-bold
          tracking-wider
        "
          >
            @piyushpatel<span className="text-primary-lightgreen">codes</span>
          </span>
        </div>

        {/* Copyright */}
        <span
          className="
        text-[9px]
        font-medium
        tracking-wide
      "
        >
          © {new Date().getFullYear()} All rights reserved.
        </span>
      </div>
    </footer>
  );
}
