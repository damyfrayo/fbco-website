"use client";

import { useState } from "react";
import { Check, Copy, MailCheck, Send } from "lucide-react";
import { useFormAction } from "./use-form-action";
import { inviteAdmin, resendInvite, type InviteState } from "@/app/(admin)/admin/(portal)/team/actions";
import { buttonClass, inputClass, Label, Notice } from "./ui";
import { SubmitButton } from "./submit-button";

function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Invitation link" className={`${inputClass} font-mono text-xs`} />
      <button
        type="button"
        className={buttonClass("secondary", "shrink-0")}
        onClick={async () => {
          await navigator.clipboard.writeText(link);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}

function InviteResult({ state }: { state: InviteState }) {
  if (state.error) return <Notice tone="error">{state.error}</Notice>;
  if (!state.link) return null;
  return (
    <div className="space-y-3 rounded-xl border border-border bg-secondary/50 p-4">
      <p className="flex items-start gap-2 text-sm">
        <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>
          {state.emailed ? (
            <>Invitation emailed to <strong>{state.email}</strong>. You can also share the link yourself:</>
          ) : (
            <>
              Invitation created for <strong>{state.email}</strong>. Email sending isn&apos;t set up yet, so copy this link and send it to them
              privately (WhatsApp, text or email):
            </>
          )}
        </span>
      </p>
      <CopyLink link={state.link} />
      <p className="text-xs text-muted-foreground">The link works once and expires in 7 days.</p>
    </div>
  );
}

export function InviteForm() {
  const [state, onSubmit, pending] = useFormAction(inviteAdmin, {});
  return (
    <form onSubmit={onSubmit} className="space-y-4" key={state.link ?? "new"}>
      <div className="grid gap-4 md:grid-cols-[2fr_2fr_1fr]">
        <div>
          <Label htmlFor="invite-email">Email</Label>
          <input id="invite-email" name="email" type="email" required placeholder="name@example.com" className={inputClass} />
        </div>
        <div>
          <Label htmlFor="invite-name">Name (optional)</Label>
          <input id="invite-name" name="name" placeholder="Their name" className={inputClass} />
        </div>
        <div>
          <Label htmlFor="invite-role">Role</Label>
          <select id="invite-role" name="role" defaultValue="editor" className={inputClass}>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Editors manage members, events and counseling. Admins can also change settings and invite or remove people.
      </p>
      <SubmitButton pending={pending}>
        <Send className="h-4 w-4" /> Send invitation
      </SubmitButton>
      <InviteResult state={state} />
    </form>
  );
}

export function ResendInviteButton({ id }: { id: string }) {
  const [state, onSubmit, pending] = useFormAction(resendInvite, {});
  return (
    <>
      <form onSubmit={onSubmit}>
        <input type="hidden" name="id" value={id} />
        <button type="submit" disabled={pending} className={buttonClass("ghost", "h-8 px-2 text-xs")}>
          {pending ? "Sending..." : "Send new link"}
        </button>
      </form>
      {(state.link || state.error) && (
        <div className="order-last basis-full">
          <InviteResult state={state} />
        </div>
      )}
    </>
  );
}
