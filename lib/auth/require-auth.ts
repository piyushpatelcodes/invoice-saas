import { cookies } from "next/headers";
import { verifyAccessToken } from "./jwt";
import { User } from "@/models/User";
import { Membership } from "@/models/Membership";
import { connectDB } from "@/lib/db";
import { APPROVAL_STATUS } from "./roles";
import { AUTH_COOKIE_NAME } from "./cookie";
import { redirect } from "next/navigation";
import { JWTPayload } from "jose";
import { DEMO_MODE_KEY } from "@/constants";

// for backend 
export async function requireAuth() {
  const cookieStore = await cookies();

  const token =
    cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    throw new Error("UNAUTHORIZED");
  }

  const payload =
    await verifyAccessToken(token);

  await connectDB();

  const user = await User.findOne({
    _id: payload.userId,
    isActive: true,
  }).lean();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  const membership =
    await Membership.findOne({
      userId: user._id,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true,
    }).lean();

  if (!membership) {
    throw new Error("FORBIDDEN");
  }

  return {
    user,
    membership,
    sessionId: payload.sessionId,
  };
}

// for frontend 
export async function getCurrentUser(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();

 const token =
    cookieStore.get(AUTH_COOKIE_NAME)?.value;
 const demoMode =
    cookieStore.get(DEMO_MODE_KEY)?.value === "true";
    if(demoMode){
         return {
      id: "demo",
      email: "demo@example.com",
      type: DEMO_MODE_KEY,
    } as JWTPayload;
      };

  if (!token) return null;

  return verifyAccessToken(token);
}

// for frontend hook
export async function requireUser() {
  const user = await getCurrentUser() ;

  if (!user) {
    redirect("/login");
  }

  return user;
}
