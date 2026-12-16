"use client";

import { useFormAction } from "./use-form-action";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  changeOwnPassword,
  saveContact,
  saveCounseling,
  saveGiving,
  type SaveState,
} from "@/app/(admin)/admin/(portal)/settings/actions";
import type { Settings } from "@/lib/settings";
import { Card, Label, Notice, buttonClass, inputClass, textareaClass } from "./ui";
import { SubmitButton } from "./submit-button";
import { PasswordInput } from "./password-input";

function Status({ state, saved = "Saved." }: { state: SaveState; saved?: string }) {
  if (state.error) return <Notice tone="error">{state.error}</Notice>;
  if (state.ok) return <Notice>{saved}</Notice>;
  return null;
}

export function ContactForm({ initial }: { initial: Settings["contact"] }) {
  const [state, onSubmit, pending] = useFormAction(saveContact, {});
  return (
    <form onSubmit={onSubmit}>
      <Card className="space-y-4">
        <div>
          <h2 className="font-semibold">Contact details</h2>
          <p className="text-sm text-muted-foreground">Shown on the Contact page and in the footer.</p>
        </div>
        <div>
          <Label htmlFor="address">Address</Label>
          <textarea id="address" name="address" rows={2} defaultValue={initial.address} className={textareaClass + " min-h-0"} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="phone">Phone</Label>
            <input id="phone" name="phone" type="tel" defaultValue={initial.phone} className={inputClass} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <input id="email" name="email" type="email" defaultValue={initial.email} className={inputClass} />
          </div>
        </div>
        <div>
          <Label htmlFor="mapUrl" hint="Optional: a Google Maps link for the Get directions button.">Map link</Label>
          <input id="mapUrl" name="mapUrl" defaultValue={initial.mapUrl} className={inputClass} />
        </div>
        <div className="space-y-3 border-t border-border pt-4">
          <p className="text-sm font-medium">
            Social media <span className="block text-xs font-normal text-muted-foreground">Shown as icons in the footer. Leave a box empty to hide that icon.</span>
          </p>
          {(
            [
              ["facebookUrl", "Facebook"],
              ["instagramUrl", "Instagram"],
              ["youtubeUrl", "YouTube"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="grid items-center gap-2 sm:grid-cols-[100px_1fr]">
              <label htmlFor={key} className="text-sm text-muted-foreground">{label}</label>
              <input id={key} name={key} type="url" placeholder="https://" defaultValue={initial[key]} className={inputClass} />
            </div>
          ))}
        </div>
        <Status state={state} />
        <SubmitButton pending={pending}>Save contact details</SubmitButton>
      </Card>
    </form>
  );
}

export function GivingForm({ initial }: { initial: Settings["giving"] }) {
  const [state, onSubmit, pending] = useFormAction(saveGiving, {});
  return (
    <form onSubmit={onSubmit}>
      <Card className="space-y-4">
        <div>
          <h2 className="font-semibold">Giving</h2>
          <p className="text-sm text-muted-foreground">Shown on the Give page and the Give band on the home page.</p>
        </div>
        <div>
          <Label htmlFor="intro">Intro line</Label>
          <input id="intro" name="intro" defaultValue={initial.intro} className={inputClass} />
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
          <div>
            <Label htmlFor="onlineUrl" hint="Your online giving page (e.g. Paystack or Flutterwave). Must start with https://">Online giving link</Label>
            <input id="onlineUrl" name="onlineUrl" type="url" defaultValue={initial.onlineUrl} className={inputClass} />
          </div>
          <div>
            <Label htmlFor="onlineLabel" hint="Button text">Button label</Label>
            <input id="onlineLabel" name="onlineLabel" defaultValue={initial.onlineLabel} className={inputClass} />
          </div>
        </div>
        <div>
          <Label htmlFor="otherWays" hint="One way per line, e.g. 'Bank transfer: Bank name, account name, account number' or 'In person during any service'.">Other ways to give</Label>
          <textarea id="otherWays" name="otherWays" rows={4} defaultValue={initial.otherWays} className={textareaClass} />
        </div>
        <Status state={state} />
        <SubmitButton pending={pending}>Save giving details</SubmitButton>
      </Card>
    </form>
  );
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

export function CounselingForm({ initial }: { initial: Settings["counseling"] }) {
  const [state, onSubmit, pending] = useFormAction(saveCounseling, {});
  const [enabled, setEnabled] = useState(initial.enabled);
  const [slots, setSlots] = useState(initial.slots);

  const update = (i: number, patch: Partial<(typeof slots)[number]>) => setSlots((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" name="slots" value={JSON.stringify(slots)} />

      <Card>
        <label className="flex cursor-pointer items-center justify-between gap-6">
          <span>
            <span className="block font-semibold">Counseling sessions are running</span>
            <span className="block text-sm text-muted-foreground">
              {enabled
                ? "The Counseling page shows the times below."
                : "The Counseling page tells visitors to contact the resident pastor instead."}
            </span>
          </span>
          <span className="relative inline-flex shrink-0">
            <input type="checkbox" name="enabled" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="peer sr-only" />
            <span className="h-7 w-12 rounded-full bg-muted-foreground/30 transition peer-checked:bg-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-ring" />
            <span className="absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
          </span>
        </label>
      </Card>

      <Card className={enabled ? "space-y-4" : "space-y-4 opacity-60"}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Session times</h2>
            <p className="text-sm text-muted-foreground">Lagos time.</p>
          </div>
          <button type="button" onClick={() => setSlots((s) => [...s, { day: "Saturday", start: "10:00", end: "12:00" }])} className={buttonClass("secondary", "h-9")}>
            <Plus className="h-4 w-4" /> Add time
          </button>
        </div>
        {slots.length === 0 && <p className="text-sm text-muted-foreground">No times yet.</p>}
        {slots.map((slot, i) => (
          <div key={i} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_130px_130px_auto] sm:items-end">
            <div className="col-span-2 sm:col-span-1">
              <Label htmlFor={`day-${i}`}>Day</Label>
              <select id={`day-${i}`} value={slot.day} onChange={(e) => update(i, { day: e.target.value as (typeof DAYS)[number] })} className={inputClass}>
                {DAYS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor={`start-${i}`}>From</Label>
              <input id={`start-${i}`} type="time" value={slot.start} onChange={(e) => update(i, { start: e.target.value })} className={inputClass} />
            </div>
            <div>
              <Label htmlFor={`end-${i}`}>To</Label>
              <input id={`end-${i}`} type="time" value={slot.end} onChange={(e) => update(i, { end: e.target.value })} className={inputClass} />
            </div>
            <button type="button" aria-label="Remove this time" onClick={() => setSlots((s) => s.filter((_, j) => j !== i))} className={buttonClass("ghost", "h-11 w-11 px-0 text-destructive")}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="location">Where</Label>
            <input id="location" name="location" defaultValue={initial.location} placeholder="Pastor's office" className={inputClass} />
          </div>
        </div>
        <div>
          <Label htmlFor="howToBook" hint="e.g. 'Call or email to book a 45-minute session.'">How to book</Label>
          <textarea id="howToBook" name="howToBook" rows={2} defaultValue={initial.howToBook} className={textareaClass + " min-h-0"} />
        </div>
        <div>
          <Label htmlFor="note" hint="Optional extra note shown on the page.">Note</Label>
          <textarea id="note" name="note" rows={2} defaultValue={initial.note} className={textareaClass + " min-h-0"} />
        </div>
      </Card>

      <Card className="space-y-4">
        <div>
          <h2 className="font-semibold">Resident pastor contact</h2>
          <p className="text-sm text-muted-foreground">Always shown, so people can reach out even when sessions aren&apos;t running.</p>
        </div>
        <div>
          <Label htmlFor="pastorName">Name</Label>
          <input id="pastorName" name="pastorName" defaultValue={initial.pastorName} className={inputClass} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="pastorPhone">Phone</Label>
            <input id="pastorPhone" name="pastorPhone" type="tel" defaultValue={initial.pastorPhone} className={inputClass} />
          </div>
          <div>
            <Label htmlFor="pastorEmail">Email</Label>
            <input id="pastorEmail" name="pastorEmail" type="email" defaultValue={initial.pastorEmail} className={inputClass} />
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SubmitButton pending={pending}>Save counseling settings</SubmitButton>
        <Status state={state} />
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, onSubmit, pending] = useFormAction(changeOwnPassword, {});
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <PasswordInput name="password" placeholder="New password" aria-label="New password" minLength={10} required autoComplete="new-password" />
        <PasswordInput name="confirm" placeholder="Confirm new password" aria-label="Confirm new password" required autoComplete="new-password" />
      </div>
      <Status state={state} saved="Password changed." />
      <SubmitButton pending={pending}>Change my password</SubmitButton>
    </form>
  );
}
