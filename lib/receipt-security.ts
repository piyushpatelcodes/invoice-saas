import crypto from "crypto";

function getSecret(): string {
  const secret = process.env?.RECEIPT_QR_SECRET;
  console.log("🚀 ~ getSecret ~ secret:", secret)

  if (!secret) {
    throw new Error(
      "RECEIPT_QR_SECRET is not configured"
    );
  }

  return secret;
}

function sign(receiptId: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(receiptId)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function createReceiptToken(
  receiptId: string
): string {
  return sign(receiptId);
}

export function verifyReceiptToken(
  receiptId: string,
  token: string
): boolean {
  const expected = sign(receiptId);

  const expectedBuffer =
    Buffer.from(expected);

  const actualBuffer =
    Buffer.from(token);

  if (
    expectedBuffer.length !==
    actualBuffer.length
  ) {
    return false;
  }

  return crypto.timingSafeEqual(
    expectedBuffer,
    actualBuffer
  );
}
