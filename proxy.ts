
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { AUTH_COOKIE_NAME } from "./lib/auth/cookie";
import { DEMO_MODE_KEY } from "./constants/";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET!
);

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const demoMode = request.cookies.get(DEMO_MODE_KEY)?.value === "true";

  if(demoMode){
    return  NextResponse.next();
  };
  

  if (!token) {
    return redirectToLogin(request);
  }

  try {
    await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });

    return NextResponse.next();
  } catch {
    return redirectToLogin(request);
  }
}

function redirectToLogin(request: NextRequest) {
  const url = new URL("/login", request.url);

  url.searchParams.set(
    "callbackUrl",
    request.nextUrl.pathname
  );

  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/orders/:path*",
    "/dashboard/:path*",
    "/profile/:path*",
  ],
};
