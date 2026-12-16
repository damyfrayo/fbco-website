"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { registerMember, type JoinState } from "@/app/(site)/join/actions";
import { cn } from "@/lib/utils";
import { Turnstile } from "@/components/site/turnstile";
import type ReCAPTCHA from "react-google-recaptcha";
import { Recaptcha, RECAPTCHA_ENABLED } from "@/components/ui/Recaptcha";

const initial: JoinState = { status: "idle" };

function Field({
  name,
  label,
  type = "text",
  required,
  autoComplete,
  error,
  defaultValue,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  error?: string;
  defaultValue?: string;
}) {
  return (
    <label className="group flex flex-col gap-2">
      <span className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {label} {required && <span className="text-primary">*</span>}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        aria-invalid={!!error}
        className={cn(
          "h-14 border-b border-border bg-transparent text-lg outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary",
          error && "border-destructive",
        )}
      />
      {error && <span className="text-sm text-destructive">{error}</span>}
    </label>
  );
}

export function JoinForm({ formToken }: { formToken: string }) {
  const [state, action, pending] = useActionState(registerMember, initial);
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
      <div className="flex flex-col items-start gap-6 border border-primary/40 bg-primary/5 p-10">
        <CheckCircle2 className="h-12 w-12 text-primary" />
        <p className="font-serif text-4xl italic">{state.message}</p>
      </div>
    );
  }

  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};
  const val = (k: string) =>
    typeof v[k] === "string" ? (v[k] as string) : undefined;
  return (
    <form
      key={JSON.stringify(v)}
      action={action}
      className="relative flex flex-col gap-10"
      noValidate
    >
      <div className="grid gap-10 md:grid-cols-2">
        <Field
          name="firstName"
          label="First name"
          required
          autoComplete="given-name"
          error={e.firstName}
          defaultValue={val("firstName")}
        />
        <Field
          name="lastName"
          label="Last name"
          required
          autoComplete="family-name"
          error={e.lastName}
          defaultValue={val("lastName")}
        />
        <Field
          name="email"
          label="Email"
          type="email"
          required
          autoComplete="email"
          error={e.email}
          defaultValue={val("email")}
        />
        <Field
          name="phone"
          label="Phone"
          type="tel"
          required
          autoComplete="tel"
          error={e.phone}
          defaultValue={val("phone")}
        />
        <Field
          name="city"
          label="City"
          autoComplete="address-level2"
          error={e.city}
          defaultValue={val("city")}
        />
      </div>

      {/* Spam protection: honeypot (hidden from people) + signed timestamp */}
      <div
        aria-hidden
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label>
          Website{" "}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="_t" value={formToken} />

      <div className="flex flex-col gap-4">
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            name="isFirstTimeVisitor"
            defaultChecked={v.isFirstTimeVisitor === true}
            className="h-5 w-5 accent-[var(--primary)]"
          />
          <span>This is my first time at FBC Ojodu</span>
        </label>
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            name="receiveUpdates"
            defaultChecked={v.receiveUpdates !== false}
            className="h-5 w-5 accent-[var(--primary)]"
          />
          <span>Email me about programs and events</span>
        </label>
      </div>

      {RECAPTCHA_ENABLED ? (
        <>
          <Recaptcha ref={recaptchaRef} onChange={setRecaptchaToken} />
          <input type="hidden" name="g-recaptcha-response" value={recaptchaToken ?? ""} />
        </>
      ) : (
        <Turnstile />
      )}

      {state.status === "error" && state.message && (
        <p
          role="alert"
          className="border-l-2 border-destructive pl-4 text-destructive"
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="group flex h-16 w-fit items-center gap-3 rounded-full bg-primary px-10 text-sm font-bold tracking-[0.15em] text-primary-foreground uppercase transition-transform hover:-translate-y-0.5 disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <>
            Register{" "}
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </>
        )}
      </button>
    </form>
  );
}
