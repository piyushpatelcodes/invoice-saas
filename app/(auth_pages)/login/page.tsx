import LoginForm from "@/components/auth_components/loginModal";
import { getCurrentUser } from "@/lib/auth/require-auth";
import Image from "next/image";
import { redirect } from "next/navigation";

export default async function LoginPage() {
   const user = await getCurrentUser();

  if (user?.userId) {
    redirect(`/dashboard?login=already-authenticated&role=${user.role}&name=${user.name}`);
  }
  return (
    <main className="flex min-h-dvh w-full items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <section className="relative mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl  bg-gradient-to-b from-[#17191f] from-0% via-[#202c49] via-50% to-[#2a4382] to-100% text-zinc-100 shadow-[0_16px_40px_rgba(0,0,0,0.24)]">
      {" "}
      <div className="px-5 py-6 sm:px-6 sm:py-7">
        {/* Brand */}

        <div className=" flex flex-row justify-between gap-2 items-center ">
          <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.09] bg-gradient-to-br from-[#292c35] to-[#20222a]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-[18px] w-[18px] text-zinc-300"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="4" y="10" width="16" height="11" rx="3" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              <path d="M12 14v2.5" />
            </svg>
          </div>
          <div className="relative size-10 sm:size-11 md:size-14 -translate-y-2">
            <Image
              src="/images/meta-logo2.png"
              alt="logo"
              fill
              priority
              sizes="(max-width: 640px) 40px, (max-width: 768px) 44px, 48px"
              className="object-contain"
            />
          </div>
        </div>

        {/* Heading */}
        <div>
          <h1 className="text-[23px] font-semibold leading-tight tracking-[-0.7px] text-[#f4f4f5]">
            Login. Welcome back
          </h1>
          <p className="mt-1.5 text-[12px] leading-[1.6] text-zinc-400">
            Sign in to continue to your account.
          </p>
        </div>

        {/* Form */}
          <LoginForm />
     

        {/* Registration */}
        <div className="mt-5 border-t border-white/[0.07] pt-4 text-center">
          <p className="text-[11px] leading-5 text-zinc-400">
            Don&apos;t have an account?{" "}
            <a
              href="/register"
              className="font-medium text-zinc-200 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white/60 focus-visible:outline-none focus-visible:underline"
            >
              Register here
            </a>
          </p>
          <p className="text-[10px] mt-2  leading-5 text-zinc-400/10 hover:text-primary-lightgreen transition-all duration-300 ease-in-out">
            Invoice SaaS by @piyushpatelcodes
          </p>
        </div>
      </div>
    </section>
    
    </main>
  );
}