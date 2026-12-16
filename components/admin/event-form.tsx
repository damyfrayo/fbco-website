"use client";

import { useFormAction } from "./use-form-action";
import Link from "next/link";
import { saveEvent } from "@/app/(admin)/admin/(portal)/events/actions";
import { Card, FieldError, Label, Notice, buttonClass, inputClass, textareaClass } from "./ui";
import { SubmitButton } from "./submit-button";
import { EventImageField } from "./event-image-field";

export type EventFormValues = {
  id?: string;
  title: string;
  category: string;
  startsAt: string;
  endsAt: string;
  location: string;
  imageUrl: string;
  description: string;
  isPublished: boolean;
  isFeatured: boolean;
};

export function EventForm({ initial }: { initial: EventFormValues }) {
  const [state, onSubmit, pending] = useFormAction(saveEvent, {});
  const e = state.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <Card className="space-y-5">
        <div>
          <Label htmlFor="title">Title</Label>
          <input id="title" name="title" defaultValue={initial.title} required className={inputClass} />
          <FieldError>{e.title}</FieldError>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="startsAt" hint="Indianapolis time">Starts</Label>
            <input id="startsAt" name="startsAt" type="datetime-local" defaultValue={initial.startsAt} required className={inputClass} />
            <FieldError>{e.startsAt}</FieldError>
          </div>
          <div>
            <Label htmlFor="endsAt" hint="Optional">Ends</Label>
            <input id="endsAt" name="endsAt" type="datetime-local" defaultValue={initial.endsAt} className={inputClass} />
            <FieldError>{e.endsAt}</FieldError>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="category" hint="e.g. Service, Prayer, Youth">Category</Label>
            <input id="category" name="category" defaultValue={initial.category} className={inputClass} />
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <input id="location" name="location" defaultValue={initial.location} placeholder="Main Sanctuary" className={inputClass} />
          </div>
        </div>
        <div>
          <Label htmlFor="description" hint="Shown on the event page.">Description</Label>
          <textarea id="description" name="description" defaultValue={initial.description} rows={6} className={textareaClass} />
        </div>
        <div>
          <Label htmlFor="imageLink" hint="Shown on the event card and event page.">Photo</Label>
          <EventImageField initial={initial.imageUrl} error={e.imageUrl} />
        </div>
      </Card>

      <div className="space-y-6">
        <Card className="space-y-4">
          <label className="flex items-start gap-3">
            <input type="checkbox" name="isPublished" defaultChecked={initial.isPublished} className="mt-0.5 h-4 w-4 accent-[var(--primary)]" />
            <span className="text-sm">
              <span className="font-medium">Published</span>
              <span className="block text-muted-foreground">Visible on the public website.</span>
            </span>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="isFeatured" defaultChecked={initial.isFeatured} className="mt-0.5 h-4 w-4 accent-[var(--primary)]" />
            <span className="text-sm">
              <span className="font-medium">Featured</span>
              <span className="block text-muted-foreground">Shown first on the home page.</span>
            </span>
          </label>
        </Card>
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <div className="flex gap-2">
          <SubmitButton className="flex-1" pending={pending}>{initial.id ? "Save changes" : "Create event"}</SubmitButton>
          <Link href="/admin/events" className={buttonClass("secondary")}>Cancel</Link>
        </div>
      </div>
    </form>
  );
}
