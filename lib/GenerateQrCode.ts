import QRCode from "qrcode";
import {
  createReceiptToken,
} from "@/lib/receipt-security";

export async function createReceiptQr(
  receiptId: string,
) {
  const token =
    createReceiptToken(receiptId);

  const url =
    `${process.env.NEXT_PUBLIC_APP_URL}` +
    `/r/${encodeURIComponent(receiptId)}` +
    `?t=${encodeURIComponent(token)}`;

  const qrDataUrl =
    await QRCode.toDataURL(url, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 320,
      color: {
        dark: "#111111",
        light: "#00000000",
      },
    });

  return {
    url,
    qrDataUrl,
  };
}
