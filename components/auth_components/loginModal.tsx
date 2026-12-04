"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { CiLocationArrow1 } from "react-icons/ci";
import { toast } from "@yusufceng1z/ding-react";

const LoginResponseSchema = z.object({
  message: z.string().optional(),
});
const EmailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Please enter a valid email address.");

const PasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.");

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
const [lastChar, setLastChar] = useState(false);
const timer = useRef<ReturnType<typeof setTimeout> | null>(null);  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);

  
async function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if (loading || hasSubmitted) return;

  setError("");
  setSuccess("");

  const normalizedEmail = email.trim();

  const emailResult = EmailSchema.safeParse(normalizedEmail);
  const passwordResult = PasswordSchema.safeParse(password);

  setEmailError(
    emailResult.success ? "" : emailResult.error.issues[0].message,
  );

  setPasswordError(
    passwordResult.success ? "" : passwordResult.error.issues[0].message,
  );

  if (!emailResult.success || !passwordResult.success) return;

  if (!normalizedEmail || !password) {
    setError("Please enter your email and password.");
    return;
  }

  setLoading(true);
  setHasSubmitted(true);

  try {
    const result = await toast.promise(
      (async () => {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          credentials: "same-origin",
          cache: "no-store",
          body: JSON.stringify({
            email: normalizedEmail,
            password,
          }),
        });

        const body: unknown = await response.json().catch(() => null);

        if (!response.ok) {
          const message =
            typeof body === "object" &&
            body !== null &&
            "message" in body &&
            typeof body.message === "string"
              ? body.message
              : "Unable to sign in. Please check your credentials.";

          throw new Error(message);
        }

        const parsed = LoginResponseSchema.safeParse(body);

        if (!parsed.success) {
          throw new Error("Unexpected response from the server.");
        }

        return parsed.data;
      })(),
      {
        loading: "Signing in...",
        success: "Login successful!",
        error: (err: unknown) =>
          err instanceof Error
            ? err.message
            : "Unable to connect. Please try again.",
      },
    );

    setSuccess(result.message ?? "Login successful.");

    router.replace(callbackUrl || "/dashboard");
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Unable to connect. Please try again.";

    setError(message);
  } finally {
    setLoading(false);
  }
}
  return (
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
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-[12px] font-medium text-zinc-300"
            >
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                const value = event.target.value;
                setEmail(value);

                const result = EmailSchema.safeParse(value);
                setEmailError(
                  result.success
                    ? ""
                    : value.length === 0
                      ? ""
                      : result.error.issues[0].message,
                );

                setError("");
                setSuccess("");
                setHasSubmitted(false)
              }}
              placeholder="piyushshop@gmail.com"
              aria-invalid={!!emailError}
              aria-describedby={emailError ? "email-error" : undefined}
              className={`h-10 w-full rounded-lg border bg-[#1b1d23] px-3 text-[12px] text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:ring-2 focus:ring-white/[0.04] ${
                emailError
                  ? "border-red-400/70 focus:border-red-400"
                  : "border-white/[0.10] hover:border-white/[0.16] focus:border-zinc-500"
              }`}
            />
            {emailError && (
              <p
                id="email-error"
                role="alert"
                className="mt-1.5 text-[11px] text-red-400"
              >
                {emailError}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-[12px] font-medium text-zinc-300"
            >
              Password
            </label>

            <input
              id="password"
              name="password"
              type={lastChar ? "text" : "password"}
              autoComplete="current-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              value={password}
              onChange={(event) => {
                const value = event.target.value;
                setPassword(value);
                
              setLastChar(true);

              if (timer.current) clearTimeout(timer.current);

              timer.current = setTimeout(() => {
                setLastChar(false);
              }, 1000);


                const result = PasswordSchema.safeParse(value);
                setPasswordError(
                  result.success ? "" : result.error.issues[0].message,
                );

                setError("");
                setSuccess("");
                setHasSubmitted(false)
              }}
              placeholder="Enter your password"
              aria-invalid={!!passwordError}
              aria-describedby={passwordError ? "password-error" : undefined}
              className={`h-10 w-full rounded-lg border bg-[#1b1d23] px-3 text-[12px] text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:ring-2 focus:ring-white/[0.04] ${
                passwordError
                  ? "border-red-400/70 focus:border-red-400"
                  : "border-white/10 hover:border-white/16 focus:border-zinc-500"
              }`}
            />
            {passwordError && (
              <p
                id="password-error"
                role="alert"
                className="mt-1.5 text-[11px] text-red-400"
              >
                {passwordError}
              </p>
            )}
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-400/15 bg-red-400/[0.06] px-3 py-2.5 text-[12px] leading-4 text-red-300"
            >
              {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div
              role="status"
              className="rounded-lg border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-2.5 text-[12px] leading-4 text-emerald-300"
            >
              {success}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || hasSubmitted}
            className=" flex h-10 w-full items-center justify-center gap-2 rounded-lg cursor-pointer  border border-white/[0.08] bg-gradient-to-b from-[#f0f0f2] to-[#dcdde1] px-4 text-[12px] font-semibold text-[#18191d] transition-colors hover:from-white hover:to-[#aeaee6] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#15171c] disabled:cursor-not-allowed disabled:opacity-60  ease-in-out duration-300"
          >
            {loading ? (
              <>
                <svg
                  className="h-3.5 w-3.5 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="3"
                    opacity=".25"
                  />
                  <path
                    d="M21 12a9 9 0 0 0-9-9"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
            <span className="relative flex h-5 w-7 shrink-0 items-center overflow-hidden">
              <CiLocationArrow1 size={15} />
            </span>
          </button>
        </form>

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
  );
}
