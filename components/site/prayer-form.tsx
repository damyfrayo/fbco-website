"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { submitPrayerRequest, type PrayerState } from "@/app/(site)/prayer/actions";
import { cn } from "@/lib/utils";
import { Turnstile } from "@/components/site/turnstile";
import type ReCAPTCHA from "react-google-recaptcha";
import { Recaptcha, RECAPTCHA_ENABLED } from "@/components/ui/Recaptcha";

const initial: PrayerState = { status: "idle" };

const labelClass = "text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase";
const inputClass =
  "h-14 border-b border-border bg-transparent text-lg outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary";

export function PrayerForm({ formToken }: { formToken: string }) {
  const [state, action, pending] = useActionState(submitPrayerRequest, initial);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  useEffect(() => {
    if (state.status !== "error" || !RECAPTCHA_ENABLED) return;
    recaptchaRef.current?.reset();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset single-use tokens after a failed submission
    setRecaptchaToken(null);
  }, [state]);

  if (state.status === "success") {
    return (
      <div className="flex flex-col items-start gap-6 rounded-3xl border border-primary/40 bg-primary/5 p-10">
        <CheckCircle2 className="h-12 w-12 text-primary" />
        <p className="font-serif text-4xl italic">Thank you. We are praying with you.</p>
        <p className="text-muted-foreground">
          Your request has gone to our pastoral team. &ldquo;Casting all your care upon him; for he careth for you.&rdquo; 1 Peter 5:7 (KJV)
        </p>
      </div>
    );
  }

  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};
  const val = (k: string) => (typeof v[k] === "string" ? (v[k] as string) : undefined);

  return (
    <form key={JSON.stringify(v)} action={action} className="relative flex flex-col gap-10" noValidate>
      <label className="flex flex-col gap-2">
        <span className={labelClass}>
          Your prayer request <span className="text-primary">*</span>
        </span>
        <textarea
          name="request"
          required
          rows={6}
          maxLength={3000}
          defaultValue={val("request")}
          aria-invalid={!!e.request}
          placeholder="Share as much or as little as you like."
          className={cn(
            "rounded-2xl border border-border bg-transparent p-4 text-lg outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary",
            e.request && "border-destructive",
          )}
        />
        {e.request && <span className="text-sm text-destructive">{e.request}</span>}
      </label>

      <div className="grid gap-10 md:grid-cols-3">
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Name (optional)</span>
          <input name="name" autoComplete="name" defaultValue={val("name")} className={inputClass} />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Email (optional)</span>
          <input name="email" type="email" autoComplete="email" defaultValue={val("email")} aria-invalid={!!e.email} className={cn(inputClass, e.email && "border-destructive")} />
          {e.email && <span className="text-sm text-destructive">{e.email}</span>}
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Phone (optional)</span>
          <input name="phone" type="tel" autoComplete="tel" defaultValue={val("phone")} aria-invalid={!!e.phone} className={cn(inputClass, e.phone && "border-destructive")} />
          {e.phone && <span className="text-sm text-destructive">{e.phone}</span>}
        </label>
      </div>

      <label className="flex cursor-pointer items-center gap-3">
        <input type="checkbox" name="wantsContact" defaultChecked={v.wantsContact === true} className="h-5 w-5 accent-[var(--primary)]" />
        <span>I would like someone from the church to contact me</span>
      </label>

      {/* Spam protection: honeypot (hidden from people) + signed timestamp */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="_t" value={formToken} />

      {RECAPTCHA_ENABLED ? (
        <>
          <Recaptcha ref={recaptchaRef} onChange={setRecaptchaToken} />
          <input type="hidden" name="g-recaptcha-response" value={recaptchaToken ?? ""} />
        </>
      ) : (
        <Turnstile />
      )}

      {state.status === "error" && state.message && (
        <p role="alert" className="border-l-2 border-destructive pl-4 text-destructive">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="group flex h-16 w-fit items-center gap-3 rounded-full bg-primary px-10 text-sm font-bold tracking-[0.15em] text-primary-foreground uppercase transition-transform hover:-translate-y-0.5 disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Send my request <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></>}
      </button>
    </form>
  );
}
