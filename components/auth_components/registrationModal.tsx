"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { CiLocationArrow1 } from "react-icons/ci";
import { toast } from "@yusufceng1z/ding-react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiEye,
  FiEyeOff,
  FiMapPin,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";

type RegistrationPayload = {
  name: string;
  phone: string;
  email: string;
  password: string;
  shop: {
    name: string;
    phone: string;
    email: string;
    address: {
      addressLine1: string;
      addressLine2: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
    };
  };
};

type Errors = Record<string, string>;

const inputClass = (hasError: boolean) =>
  `h-10 w-full rounded-lg border bg-[#1b1d23] px-3 text-[12px] text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:ring-2 focus:ring-white/[0.04] ${
    hasError
      ? "border-red-400/70 focus:border-red-400"
      : "border-white/[0.10] hover:border-white/[0.16] focus:border-zinc-500"
  }`;

export default function RegistrationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const [email, setEmail] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [lastChar, setLastChar] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",

    shopName: "",
    shopPhone: "",
    shopEmail: "",

    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });

    setError("");
  };

  const validateConfirmPassword = (value: string) => {
    if (!value.trim()) {
      return "Please confirm your password.";
    }

    if (value !== form.password) {
      return "Passwords do not match.";
    }

    return "";
  };

  const validateOwner = () => {
    const next: Errors = {};

    if (!form.name.trim()) {
      next.name = "Owner name is required.";
    }

    if (!/^\+?[0-9\s-]{10,16}$/.test(form.phone.trim())) {
      next.phone = "Enter a valid phone number.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }

    if (form.password.length < 8) {
      next.password = "Password must contain at least 8 characters.";
    }

    if (!confirmPassword.trim()) {
      next.confirmPassword = "Please confirm your password.";
    } else if (form.password !== confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateShop = () => {
    const next: Errors = {};

    if (!form.shopName.trim()) {
      next.shopName = "Shop name is required.";
    }

    if (!/^\+?[0-9\s-]{10,16}$/.test(form.shopPhone.trim())) {
      next.shopPhone = "Enter a valid shop phone number.";
    }

    if (
      form.shopEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.shopEmail.trim())
    ) {
      next.shopEmail = "Enter a valid shop email.";
    }

    if (!form.addressLine1.trim()) {
      next.addressLine1 = "Address is required.";
    }

    if (!form.city.trim()) {
      next.city = "City is required.";
    }

    if (!form.state.trim()) {
      next.state = "State is required.";
    }

    if (!/^\d{6}$/.test(form.postalCode.trim())) {
      next.postalCode = "Enter a valid 6-digit PIN code.";
    }

    if (!form.country.trim()) {
      next.country = "Country is required.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (!validateOwner()) return;

    setErrors({});
    setStep(2);
  };

  const handleBack = () => {
    setErrors({});
    setError("");
    setStep(1);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (step === 1) {
      handleNext();
      return;
    }

    if (!validateShop()) return;

    setLoading(true);
    setError("");

    const payload: RegistrationPayload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      password: form.password,

      shop: {
        name: form.shopName.trim(),
        phone: form.shopPhone.trim(),
        email: form.shopEmail.trim(),
        address: {
          addressLine1: form.addressLine1.trim(),
          addressLine2: form.addressLine2.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim(),
        },
      },
    };
    console.log("🚀 ~ handleSubmit ~ payload:", payload);

    try {
  const registerPromise = fetch("/api/auth/register/admin", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  }).then(async (response) => {
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Registration failed.");
    }

    return result;
  });

  const result = await toast.promise(registerPromise, {
    loading: "Creating your account...",
    success: "Account created successfully!",
    error: (error) =>
      error instanceof Error
        ? error.message
        : "Registration failed. Please try again.",
  });

  // Optional: redirect after successful registration
  router.push(callbackUrl || "/login");

} catch (err) {
  setError(
    err instanceof Error
      ? err.message
      : "Registration failed. Please try again."
  );
} finally {
  setLoading(false);
}
  };

  const currentStep = step === 1;

  return (
    <div className="w-full">
      {/* Stepper header */}
      {/* Form heading */}
      <div className="mb-5">
        <p className="text-[19px] font-semibold tracking-tight text-white">
          {currentStep
            ? "Let's create your account"
            : "Tell us about your shop"}
        </p>

        <p className="mt-1 text-[11px] text-zinc-500">
          {currentStep
            ? "Start with your personal information."
            : "Add your business details to complete registration."}
        </p>
      </div>
      <div className="my-7">
        <div className="flex items-center gap-3">
          {/* Step 1 */}
          <div className="flex items-center gap-2">
            <div
              className={`flex size-8 shrink-0 items-center justify-center rounded-full border transition-all ${
                step >= 1
                  ? "border-white bg-white text-black"
                  : "border-white/10 text-zinc-500"
              }`}
            >
              {step > 1 ? <FiCheck size={15} /> : <FiUser size={15} />}
            </div>

            <div>
              <p className="text-[11px] font-semibold text-white">
                Owner details
              </p>
              <p className="text-[10px] text-zinc-500 hidden sm:block">
                Personal information
              </p>
            </div>
          </div>

          {/* Progress */}
          <div className="h-px flex-1 bg-white/10">
            <div
              className={`h-full bg-white transition-all duration-300 ${
                step === 2 ? "w-full" : "w-0"
              }`}
            />
          </div>

          {/* Step 2 */}
          <div className="flex items-center gap-2">
            <div
              className={`flex size-8 shrink-0 items-center justify-center rounded-full border transition-all ${
                step === 2
                  ? "border-white bg-white text-black"
                  : "border-white/10 text-zinc-500"
              }`}
            >
              <FiShoppingBag size={15} />
            </div>

            <div>
              <p
                className={`text-[11px] font-semibold ${
                  step === 2 ? "text-white" : "text-zinc-500"
                }`}
              >
                Shop details
              </p>
              <p className="text-[10px] text-zinc-500 hidden sm:block">
                Business information
              </p>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* STEP 1: OWNER DETAILS */}
        {step === 1 && (
          <>
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 lg:grid-cols-2">
              <Field
                label="Owner Name"
                field="name"
                value={form.name}
                error={errors.name}
                onChange={updateField}
                placeholder="Enter your full name"
              />

              <Field
                label="Owner Phone Number"
                field="phone"
                value={form.phone}
                error={errors.phone}
                onChange={updateField}
                placeholder="+91 9479986741"
                type="tel"
              />
            </div>
            <div className="flex flex-col gap-x-4 gap-y-4 mt-4">
              <Field
                label="Email Address"
                field="email"
                value={form.email}
                error={errors.email}
                onChange={updateField}
                placeholder="you@gmail.com"
                type="email"
              />

              <div className="min-w-0 space-y-1.5">
                <label className="block text-[12px] font-medium text-zinc-300">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => {
                      const value = e.target.value;

                      updateField("password", value);

                      if (confirmPassword) {
                        setErrors((prev) => ({
                          ...prev,
                          confirmPassword:
                            value !== confirmPassword
                              ? "Passwords do not match."
                              : "",
                        }));
                      }
                    }}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    className={`${inputClass(!!errors.password)} pr-10`}
                    aria-invalid={!!errors.password}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <FiEyeOff size={15} />
                    ) : (
                      <FiEye size={15} />
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p role="alert" className="text-[11px] text-red-400">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* // confirm password */}
              <div className="min-w-0 space-y-1.5">
                <label className="block text-[12px] font-medium text-zinc-300">
                  Confirm Password
                </label>

                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      const value = e.target.value;

                      setConfirmPassword(value);

                      setErrors((prev) => ({
                        ...prev,
                        confirmPassword: validateConfirmPassword(value),
                      }));
                    }}
                    placeholder="Confirm above password"
                    autoComplete="off"
                    className={`${inputClass(!!errors.password)} pr-10`}
                    aria-invalid={!!errors.password}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <FiEyeOff size={15} />
                    ) : (
                      <FiEye size={15} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p role="alert" className="text-[11px] text-red-400">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {/* STEP 2: SHOP DETAILS */}
        {step === 2 && (
          <div className="space-y-5">
            {/* Business information */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <FiShoppingBag size={14} className="text-zinc-400" />
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Business information
                </p>
              </div>

              <div className="grid grid-cols-1 gap-x-4 gap-y-4 lg:grid-cols-2">
                <Field
                  label="Shop Name"
                  field="shopName"
                  value={form.shopName}
                  error={errors.shopName}
                  onChange={updateField}
                  placeholder="Enter shop name"
                />
                <Field
                  label="Shop Phone Number"
                  field="shopPhone"
                  value={form.shopPhone}
                  error={errors.shopPhone}
                  onChange={updateField}
                  placeholder="Enter shop phone number"
                />
                <Field
                  label="Shop Email"
                  field="shopEmail"
                  value={form.shopEmail}
                  error={errors.shopEmail}
                  onChange={updateField}
                  placeholder="Enter shop email"
                />
              </div>
            </section>

            <div className="h-px bg-white/[0.07]" />

            {/* Address */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <FiMapPin size={14} className="text-zinc-400" />
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Shop address
                </p>
              </div>

              <div className="grid grid-cols-1 gap-x-4 gap-y-4 lg:grid-cols-2">
                <div className="lg:col-span-2">
                  <Field
                    label="Address line 1"
                    field="addressLine1"
                    value={form.addressLine1}
                    error={errors.addressLine1}
                    onChange={updateField}
                    placeholder="Enter shop address"
                  />
                </div>

                <div className="lg:col-span-2">
                  <Field
                    label="Address line 2"
                    field="addressLine2"
                    value={form.addressLine2}
                    error={errors.addressLine2}
                    onChange={updateField}
                    placeholder="Enter shop address"
                  />
                </div>

                <Field
                  label="City"
                  field="city"
                  value={form.city}
                  error={errors.city}
                  onChange={updateField}
                  placeholder="Enter city"
                />
                <Field
                  label="State"
                  field="state"
                  value={form.state}
                  error={errors.state}
                  onChange={updateField}
                  placeholder="Enter state"
                />
                <Field
                  label="Postal Code"
                  field="postalCode"
                  value={form.postalCode}
                  error={errors.postalCode}
                  onChange={updateField}
                  placeholder="Enter pin Code"
                />
                <Field
                  label="Country"
                  field="country"
                  value={form.country}
                  error={errors.country}
                  onChange={updateField}
                  placeholder="Enter country"
                />
              </div>
            </section>
          </div>
        )}

        {/* API error */}
        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-400/15 bg-red-400/[0.06] px-3 py-2.5 text-[12px] text-red-300"
          >
            {error}
          </div>
        )}

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between gap-3">
          {step === 2 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={loading}
              className="cursor-pointer  flex h-10 items-center gap-2 rounded-lg border border-white/10 px-4 text-[12px] font-medium text-zinc-300 transition hover:bg-white/[0.05] disabled:opacity-50"
            >
              <FiArrowLeft size={14} />
              Back
            </button>
          ) : (
            <p className="text-[10px] text-zinc-300">Step 1 of 2</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-10 min-w-[130px] cursor-pointer  items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-gradient-to-b from-[#f0f0f2] to-[#dcdde1] px-5 text-[12px] font-semibold text-[#18191d] transition hover:from-white hover:to-[#d0d0d5] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="size-3.5 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                Creating...
              </>
            ) : currentStep ? (
              <>
                Continue
                <FiArrowRight size={14} />
              </>
            ) : (
              <>
                Create account
                <CiLocationArrow1 size={16} />
              </>
            )}
          </button>
        </div>

        {step === 2 && (
          <p className="mt-4 text-center text-[10px] text-zinc-300">
            By creating an account, you agree to our terms and conditions.
          </p>
        )}
      </form>
    </div>
  );
}

type FormState = {
  name: string;
  phone: string;
  email: string;
  password: string;
  shopName: string;
  shopPhone: string;
  shopEmail: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

type FieldProps = {
  label: string;
  field: keyof FormState;
  value: string;
  placeholder: string;
  error?: string;
  type?: string;
  onChange: (field: keyof FormState, value: string) => void;
};

function Field({
  label,
  field,
  value,
  placeholder,
  error,
  type = "text",
  onChange,
}: FieldProps) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label
        htmlFor={field}
        className="block text-[12px] font-medium text-zinc-300"
      >
        {label}
      </label>

      <input
        id={field}
        name={field}
        type={type}
        value={value}
        onChange={(e) => onChange(field, e.target.value)}
        placeholder={placeholder}
        autoComplete="email"
        aria-invalid={!!error}
        className={`h-10 w-full rounded-lg border bg-[#1b1d23] px-3 text-[12px] text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:ring-2 focus:ring-white/[0.04] ${
          error
            ? "border-red-400/70 focus:border-red-400"
            : "border-white/[0.10] hover:border-white/[0.16] focus:border-zinc-500"
        }`}
      />

      {error && (
        <p role="alert" className="text-[11px] text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
