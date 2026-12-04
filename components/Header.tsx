"use client";
import { usePathname } from "next/navigation";
import { navItems } from "@/constants/index";
import { HiOutlineArrowLongLeft } from "react-icons/hi2";
import { AiOutlineFileAdd } from "react-icons/ai";
import { useRouter } from "next/navigation";

const headerOptions = [
  {
    label:"Profile",
    href:"/dashboard/profile"
  },
  {
    label:"Take Orders",
    href:"/dashboard/orders/take-order"
  },
]
export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
 const headerOption = headerOptions.find(
    (item) => item.href === pathname
  );  const activeItem = navItems.find((item) => item.href === pathname);
  return (
    <header className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-4 py-4 sm:px-6 sm:py-5 lg:px-10">
      {/* Left */}
      <div className="flex min-w-0 items-center">
        <button
          onClick={() => router.back()}
          type="button"
          aria-label="Go back"
          className="cursor-pointer mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 text-white/90 transition-all duration-300 hover:bg-white/10 hover:border-white/60 sm:mr-3 sm:h-10 sm:w-10"
        >
          <HiOutlineArrowLongLeft size={22} className="sm:size-6" />
        </button>

        <span className="truncate text-2xl font-medium capitalize tracking-tight sm:text-3xl lg:text-4xl  bg-clip-text text-transparent bg-linear-to-b from-white to-white/80">
          {activeItem?.label ?? headerOption?.label ?? "Dashboard"}
        </span>
      </div>

      {/* Right */}
      <div className="ml-3 flex shrink-0 items-center">
        <button
        onClick={()=>router.push("/dashboard/orders/take-order")}
          type="button"
          className="group flex h-9 items-center justify-center gap-2 rounded-full cursor-pointer
            border border-primary-lightgreen
            bg-primary-lightgreen
            px-3 
            text-xs font-bold text-primary-darkblue
            shadow-sm shadow-primary-lightgreen/10
            transition-all duration-300 ease-out
            hover:-translate-y-0.5
            hover:border-white
            hover:bg-white
            hover:shadow-lg hover:shadow-black/10
            active:translate-y-0
            active:scale-[0.98]
            sm:h-10 sm:px-4
            lg:px-5"
          aria-label="Create an Invoice"
        >
          <AiOutlineFileAdd
            size={18}
            className="shrink-0 transition-transform duration-300 ease-out group-hover:scale-125 group-hover:-rotate-6"
          />

          {/* Hide text on very small screens */}
          <span className=" whitespace-nowrap">Create an Invoice</span>
        </button>
      </div>
    </header>
  );
}
