"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaMeta } from "react-icons/fa6";
import { navItems } from "../constants/index";
import {
  IoSettingsOutline,
  IoNotificationsOutline,
  IoMenuOutline,
  IoCloseOutline,
  IoSearchOutline,
  IoPersonOutline,
} from "react-icons/io5";
import Image from "next/image";
import { SettingsButton } from "./SettingsButton";

export default function Navbar() {
  const pathname = usePathname();
    const router = useRouter();
  

  const [isOpen, setIsOpen] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [highlightDifferences, setHighlightDifferences] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [hoverStyle, setHoverStyle] = useState({
    left: 0,
    width: 0,
  });

  const navRef = useRef<HTMLDivElement>(null);

  const handleNavHover = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: string,
  ) => {
    const nav = navRef.current;
    const target = e.currentTarget;

    if (!nav) return;

    const navRect = nav.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    setHoveredNav(item);

    setHoverStyle({
      left: targetRect.left - navRect.left,
      width: targetRect.width,
    });
  };

  const openSearch = () => {
    setSearchOpen(true);
  };

  const closeSearch = () => {
    setSearchOpen(false);
  };

  const handleNavChange = () => {
    setTimeout(() => {
      setIsOpen(false);
    }, 300);
  };

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: { key: string }) => {
      if (e.key === "Escape") {
        closeSearch();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchRef.current?.focus();
    }
  }, [searchOpen]);

  return (
    <nav className="relative z-50 w-full px-4 py-5 sm:px-8 lg:px-10">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between">
        {/* Logo */}
        <div className="flex shrink-0 items-center tracking-wide gap-2 text-xl  font-medium text-white">
          {/* <FaMeta size={23} /> */}
          <div className="relative size-10 sm:size-11 md:size-14">
            <Image
              src="/images/meta-logo2.png"
              alt="logo"
              fill
              priority
              sizes="(max-width: 640px) 40px, (max-width: 768px) 44px, 48px"
              className="object-contain"
            />
          </div>

          <span>
            sales
            <span className="font-serif font-semibold italic">force</span>
          </span>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-2 lg:flex">
          {/* Search */}
          <div
            className={`flex h-10 items-center overflow-hidden rounded-full border border-gray-200/50 bg-white/5 text-white backdrop-blur-sm transition-all duration-500 ease-in-out
          ${searchOpen ? "w-82 px-3 h-12" : "w-10"}
        `}
          >
            {/* Search Icon */}
            <button
              onClick={openSearch}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition hover:bg-white/10 cursor-pointer"
              aria-label="Search"
            >
              <IoSearchOutline size={19} />
            </button>

            {/* Search Input */}
            <input
              ref={searchRef}
              type="text"
              placeholder="Search..."
              onFocus={openSearch}
              className={`ml-2 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/50 transition-all duration-300 cursor-pointer
            ${searchOpen ? "opacity-100" : "w-0 opacity-0"}
          `}
            />

            {/* Close */}
            <button
              onClick={closeSearch}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white hover:text-black translate-x-1.5 transition-all duration-300 hover:bg-white cursor-pointer
            ${searchOpen ? "scale-100 opacity-100" : "pointer-events-none scale-0 opacity-0"}
          `}
              aria-label="Close search"
            >
              <IoCloseOutline size={17} />
            </button>
          </div>

          {/* Navigation */}
          <div
            className={`flex items-center gap-2 transition-all duration-500 ease-in-out
          ${searchOpen ? "w-10" : "w-auto"}
        `}
          >
            {/* Meta button */}
            {searchOpen && (
              <button
                onClick={closeSearch}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-darkblue text-white transition hover:scale-105 hover:opacity-90  cursor-pointer"
                aria-label="Overview"
              >
                <FaMeta size={17} />
              </button>
            )}

            {/* Nav links */}
            <div
              className={`flex items-center gap-1 overflow-hidden rounded-full bg-white p-1 text-xs text-black shadow-sm transition-all duration-500 ease-in-out
            ${
              searchOpen
                ? "pointer-events-none max-w-0 scale-x-0 opacity-0"
                : "max-w-175 scale-x-100 opacity-100"
            }
          `}
            >
              {" "}
              <button
                onClick={openSearch}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-darkblue text-white transition hover:opacity-90 cursor-pointer"
                aria-label="Overview"
              >
                <FaMeta size={17} />
              </button>
              <div
                ref={navRef}
                className="relative flex items-center gap-1 rounded-full p-1 text-xs text-primary-darkblue "
                onMouseLeave={() => setHoveredNav(null)}
              >
                {/* Sticky background */}
                <div
                  className={`pointer-events-none absolute rounded-full bg-primary-lightgreen transition-all duration-500 ease-in-out
                    ${hoveredNav ? "opacity-100" : "opacity-0"}
                  `}
                  style={{
                    left: hoverStyle.left,
                    width: hoverStyle.width,
                    top: 4,
                    bottom: 4,
                  }}
                />

                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={`${item.href.toLowerCase()}`}
                    onMouseEnter={(e) => handleNavHover(e, item?.label)}
                    className={`relative z-10 whitespace-nowrap rounded-full px-4 py-2.5 font-medium transition-all duration-300 items-center ${
                      pathname === item.href
                        ? "bg-primary-lightgreen"
                        : "hover:text-black"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Actions (here sliding drawers will come)*/}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200/50 text-gray-50 transition hover:bg-white/10 cursor-pointer"
            aria-label="Notifications"
          >
            <IoNotificationsOutline size={19} />
          </button>
          <SettingsButton onHighlightChange={setHighlightDifferences} onModeChange={setDemoMode} />
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200/50 text-gray-50 transition hover:bg-white/10 cursor-pointer"
            aria-label="Profile"
            onClick={()=>{router.push("/dashboard/profile")}}
          >
            <IoPersonOutline size={19} />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-all duration-300 ease-out lg:hidden cursor-pointer
    ${isOpen ? "rotate-90 bg-white/10" : "rotate-0"}
  `}
          aria-label="Toggle menu"
          aria-expanded={isOpen}
        >
          <span className="relative flex h-6 w-6 items-center justify-center">
            <IoMenuOutline
              size={23}
              className={`absolute transition-all duration-300 ease-out ${
                isOpen
                  ? "scale-0 rotate-90 opacity-0"
                  : "scale-100 rotate-0 opacity-100"
              }`}
            />

            <IoCloseOutline
              size={23}
              className={`absolute transition-all duration-300 ease-out ${
                isOpen
                  ? "scale-100 rotate-0 opacity-100"
                  : "scale-0 -rotate-90 opacity-0"
              }`}
            />
          </span>
        </button>
      </div>

      {/* Mobile Navigation */}
      <div
        className={`absolute left-4 right-4 top-18 z-50 rounded-3xl bg-white p-3 text-black shadow-2xl lg:hidden
    origin-top transition-all duration-500 ease-out
    ${
      isOpen
        ? "visible translate-y-0 scale-100 opacity-100"
        : "pointer-events-none invisible -translate-y-4 scale-95 opacity-0"
    }
  `}
      >
        {/* Mobile Links */}
        <div className="flex flex-col gap-1">
          {navItems.map((item, index) => (
            <Link
              key={item.label}
              href={`${item.href.toLowerCase()}`}
              onClick={() => handleNavChange()}
              style={{
                transitionDelay: isOpen ? `${index * 50}ms` : "0ms",
              }}
              className={`rounded-2xl px-5 py-3 text-sm font-medium
          transition-all duration-300 ease-in-out
          ${isOpen ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"}
          ${
            pathname === item.href
              ? "bg-primary-lightgreen font-bold"
              : "hover:bg-gray-100"
          }
        `}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Mobile Actions */}
        <div
          className={`mt-3 flex items-center gap-2 border-t border-gray-100 pt-3
      transition-all duration-75
      ${isOpen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}
    `}
        >
          <button className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gray-100 py-3 text-sm">
            <IoSearchOutline size={18} />
            Search
          </button>

          <button
            className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100"
            aria-label="Notifications"
          >
            <IoNotificationsOutline size={18} />
          </button>

          <SettingsButton onModeChange={setDemoMode} />

          <button
            className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100"
            aria-label="Profile"
                        onClick={()=>{router.push("/dashboard/profile"); handleNavChange()}}

          >
            <IoPersonOutline size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
}
