
import { SignJWT, jwtVerify } from "jose";

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error("JWT_SECRET is not configured");
}

const JWT_SECRET = new TextEncoder().encode(secret);

const ISSUER = process.env.JWT_ISSUER ?? "your-app";
const AUDIENCE = process.env.JWT_AUDIENCE ?? "your-app-users";

type CreateTokenInput = {
  userId: string;
  sessionId: string;
  shopId: string;
  membershipId: string;
  role: string;
  name: string;
  email: string;
  // permissions: string[];
};

export async function createAccessToken(
  input: CreateTokenInput
) {
  return new SignJWT({
    type: "access",
    sid: input.sessionId,
    shopId: input.shopId,
    membershipId: input.membershipId,
    role: input.role,
    name: input.name,
    email: input.email,
    // permissions: input.permissions,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(input.userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("1day")
    .sign(JWT_SECRET);
}

export async function verifyAccessToken(token: string) {
  console.log("🚀 ~ verifyAccessToken ~ token:", token)
  const { payload } = await jwtVerify(token, JWT_SECRET, {
    issuer: ISSUER,
    audience: AUDIENCE,
    algorithms: ["HS256"],
  });
  console.log("🚀 ~ verifyAccessToken ~ payload:", payload)

   if (
    payload.type !== "access" ||
    typeof payload.sub !== "string" ||
    typeof payload.sid !== "string"
  ) {
    throw new Error("Invalid access token");
  }

  return {
    userId: payload.sub,
    role: payload.role,
    name: payload.name,
    sessionId: payload.sid,
  };
}
