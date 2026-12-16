"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { saveInvitation } from "@/app/(admin)/admin/(portal)/invitations/actions";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import {
  INVITATION_TEMPLATES,
  personalize,
  renderChurchEmail,
  type EmailFooterInfo,
} from "@/lib/email-layout";
import { useFormAction } from "@/components/admin/use-form-action";
import {
  Card,
  FieldError,
  Label,
  Notice,
  buttonClass,
  inputClass,
} from "@/components/admin/ui";

export type InvitationFormValues = {
  id?: string;
  subject: string;
  body: string;
  audience: "all_members" | "subscribed_members";
};

export function InvitationForm({
  initial,
  audienceCounts,
  footer,
}: {
  initial: InvitationFormValues;
  audienceCounts: { all: number; subscribed: number };
  footer: EmailFooterInfo;
}) {
  const [state, onSubmit, pending] = useFormAction(saveInvitation, {});
  const [body, setBody] = useState(initial.body);
  const [subject, setSubject] = useState(initial.subject);
  const [audience, setAudience] = useState(initial.audience);
  const [editorKey, setEditorKey] = useState(0);
  const [editorStart, setEditorStart] = useState(initial.body);
  const intentInput = useRef<HTMLInputElement>(null);
  const errors = state.fieldErrors ?? {};

  function applyTemplate(id: string) {
    const template = INVITATION_TEMPLATES.find((t) => t.id === id);
    if (!template) return;
    const hasText = body.replace(/<[^>]*>/g, "").trim().length > 0;
    if (hasText && !window.confirm("Replace your current message with this starter?")) return;
    setEditorStart(template.body);
    setBody(template.body);
    setSubject(template.subject);
    setEditorKey((k) => k + 1);
  }

  const previewHtml = useMemo(
    () =>
      renderChurchEmail({
        bodyHtml: personalize(body || "<p>Your message will appear here as you write it.</p>", "Grace"),
        footer,
        unsubscribeUrl: audience === "subscribed_members" ? "#" : undefined,
      }),
    [body, footer, audience],
  );

  function chooseIntent(intent: "draft" | "send" | "schedule") {
    if (intentInput.current) intentInput.current.value = intent;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="intent" value="draft" ref={intentInput} />
      <Card className="space-y-5">
        <div>
          <Label htmlFor="subject">Subject</Label>
          <input
            id="subject"
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            maxLength={200}
            className={inputClass}
          />
          <FieldError>{errors.subject}</FieldError>
        </div>
        <div>
          <Label htmlFor="audience">Recipients</Label>
          <select
            id="audience"
            name="audience"
            value={audience}
            onChange={(e) => setAudience(e.target.value as InvitationFormValues["audience"])}
            className={inputClass}
          >
            <option value="subscribed_members">
              Subscribed members ({audienceCounts.subscribed})
            </option>
            <option value="all_members">
              All registered members ({audienceCounts.all})
            </option>
          </select>
          <p className="mt-1 text-xs text-muted-foreground">
            All registered members includes people who did not opt in. Only
            subscribed messages include an unsubscribe link.
          </p>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">Start from a starter message</p>
          <div className="flex flex-wrap gap-2">
            {INVITATION_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => applyTemplate(t.id)}
                className={buttonClass("secondary", "h-8 px-3 text-xs")}
              >
                {t.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Fill in anything in [square brackets] and make it your own before sending. Put key details like date, time and venue in a quote block (the quote button) one per line, like &ldquo;Date: Tuesday, December 22&rdquo;. They show as a neat details table in the email.
          </p>
        </div>
        <div>
          <Label htmlFor="body">Message</Label>
          <input type="hidden" name="body" value={body} />
          <RichTextEditor
            key={editorKey}
            initialContent={editorStart}
            onChange={setBody}
            error={errors.body}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Type <code className="rounded bg-muted px-1">{"{{first_name}}"}</code> where you want each
            person&apos;s first name. It also works in the subject. People without a first name on
            file see &ldquo;friend&rdquo;.
          </p>
        </div>

        <div className="space-y-2">
          <p className="mb-3 text-sm font-semibold text-brand-600">
            Preview <span className="font-normal text-muted-foreground">(as Grace would see it)</span>
          </p>
          <p className="text-sm">
            <span className="text-muted-foreground">Subject: </span>
            {personalize(subject, "Grace", false) || <span className="text-muted-foreground">No subject yet</span>}
          </p>
          <iframe
            title="Email preview"
            srcDoc={previewHtml}
            sandbox=""
            className="h-[640px] w-full rounded-lg border border-border bg-white"
          />
        </div>
        {state.error && <Notice tone="error">{state.error}</Notice>}
      </Card>

      <div className="space-y-6">
        <Card className="space-y-4">
          <div>
            <Label
              htmlFor="scheduledAt"
              hint="Indianapolis time. The invitation will send the message at this time."
            >
              Schedule for
            </Label>
            <input
              id="scheduledAt"
              name="scheduledAt"
              type="datetime-local"
              className={inputClass}
            />
            <FieldError>{errors.scheduledAt}</FieldError>
          </div>
          <p className="text-xs text-muted-foreground">
            Choose a time before selecting “Schedule email”. Scheduling requires
            email delivery to be configured.
          </p>
        </Card>
        <div className="flex flex-col gap-2">
          <button
            type="submit"
            onClick={() => chooseIntent("draft")}
            disabled={pending}
            className={buttonClass("secondary")}
          >
            Save draft
          </button>
          <button
            type="submit"
            onClick={() => chooseIntent("send")}
            disabled={pending}
            className={buttonClass()}
          >
            Send now
          </button>
          <button
            type="submit"
            onClick={() => chooseIntent("schedule")}
            disabled={pending}
            className={buttonClass("secondary")}
          >
            Schedule email
          </button>
          {initial.id && (
            <Link
              href={`/admin/invitations/${initial.id}`}
              className={buttonClass("ghost")}
            >
              Cancel
            </Link>
          )}
          {!initial.id && (
            <Link href="/admin/invitations" className={buttonClass("ghost")}>
              Cancel
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}
