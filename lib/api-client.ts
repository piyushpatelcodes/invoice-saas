import { cookies } from "next/headers";
import { DEMO_MODE_KEY } from "@/constants";
import { z } from "zod";
import { AUTH_COOKIE_NAME } from "./auth/cookie";

const ApiErrorSchema = z.object({
  message: z.string().optional(),
});

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  init: RequestInit = {},
): Promise<T> {
  const cookieStore = await cookies();
  const isDemoMode =
  cookieStore.get("demo_mode")?.value === "true";
  if (
    isDemoMode
  ) {
    return undefined as T;
  }

  const isServer = typeof window === "undefined";

  const url = isServer
    ? new URL(
        path,
        process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      ).toString()
    : path;

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  if (isServer) {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(AUTH_COOKIE_NAME)?.value;

    if (accessToken) {
       headers.set(
        "Cookie",
        `${AUTH_COOKIE_NAME}=${accessToken}`,
      );
    }
  }

  const response = await fetch(url, {
    ...init,
    headers,
    cache: init.cache ?? "no-store",
  });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const parsed = ApiErrorSchema.safeParse(body);

    throw new ApiError(
      parsed.success
        ? parsed.data.message ?? "Request failed"
        : "Request failed",
      response.status,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const body: unknown = await response.json();
  return schema.parse(body);
}