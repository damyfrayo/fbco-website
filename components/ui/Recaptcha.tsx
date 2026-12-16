"use client";

import { forwardRef } from "react";
import ReCAPTCHA from "react-google-recaptcha";

export const RECAPTCHA_ENABLED = Boolean(
  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
);

export const Recaptcha = forwardRef<
  ReCAPTCHA,
  { onChange: (token: string | null) => void }
>(function Recaptcha({ onChange }, ref) {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (!siteKey) return null;
  return <ReCAPTCHA ref={ref} sitekey={siteKey} onChange={onChange} />;
});
