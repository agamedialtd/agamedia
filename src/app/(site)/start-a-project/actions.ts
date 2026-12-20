"use server";

import { headers } from "next/headers";
import { clientIpFromHeaders } from "@/lib/enquiry-guards";
import type { EnquiryFormState } from "@/lib/enquiry-schema";
import { maximumPayloadLength, submitEnquiry } from "@/lib/enquiry-submission";

/**
 * The Server Action is a public POST endpoint, so every check happens here on
 * the server: guards, validation, rate limits and persistence. The browser's
 * step validation is convenience only. No branch returns database text,
 * submitted values or a stack trace.
 */
export async function submitEnquiryAction(
  _previous: EnquiryFormState,
  formData: FormData,
): Promise<EnquiryFormState> {
  const payloadRaw = formData.get("payload");
  if (typeof payloadRaw !== "string" || payloadRaw.length === 0) {
    return { status: "error" };
  }
  if (payloadRaw.length > maximumPayloadLength) return { status: "error" };

  let payload: unknown;
  try {
    payload = JSON.parse(payloadRaw);
  } catch {
    return { status: "error" };
  }

  const headerList = await headers();
  const ip = clientIpFromHeaders(headerList.get("x-forwarded-for"), headerList.get("x-real-ip"));

  const result = await submitEnquiry({
    payload,
    honeypot: String(formData.get("company_website") ?? ""),
    startedAt: Number(formData.get("startedAt")),
    ip,
    now: new Date(),
  });

  switch (result.outcome) {
    case "ok":
      return { status: "ok", reference: result.reference };
    case "invalid":
      return { status: "invalid", errors: result.errors, firstStep: result.firstStep };
    case "rate-limited":
      return { status: "rate-limited" };
    default:
      return { status: "error" };
  }
}
