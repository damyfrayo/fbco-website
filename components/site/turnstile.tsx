"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";

type TurnstileApi = { render: (el: HTMLElement, opts: Record<string, unknown>) => string; remove: (id: string) => void };
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * Cloudflare Turnstile security check. Renders nothing unless
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. Adds a hidden `cf-turnstile-response`
 * input to the surrounding form, which the server action verifies.
 */
export function Turnstile() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!siteKey) return;
    let id: string | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;
    const mount = () => {
      if (!ref.current || !window.turnstile) return false;
      id = window.turnstile.render(ref.current, { sitekey: siteKey, theme: "light", appearance: "interaction-only" });
      return true;
    };
    if (!mount()) timer = setInterval(() => mount() && clearInterval(timer), 200);
    return () => {
      if (timer) clearInterval(timer);
      if (id) window.turnstile?.remove(id);
    };
  }, [siteKey]);

  if (!siteKey) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" />
      <div ref={ref} />
    </>
  );
}
