"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { addMember } from "@/app/(admin)/admin/(portal)/members/actions";
import { useFormAction } from "@/components/admin/use-form-action";
import { Card, FieldError, Label, Notice, buttonClass, inputClass } from "@/components/admin/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function AddMemberDialog() {
  const [open, setOpen] = useState(false);
  const [state, onSubmit, pending] = useFormAction(addMember, {});
  const errors = state.fieldErrors ?? {};

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={buttonClass()}>
          <Plus className="h-4 w-4" />
          Add member
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add a member</DialogTitle>
          <DialogDescription>Enter the member details. Email updates are opt-in and unchecked by default.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="firstName">First name</Label>
              <input id="firstName" name="firstName" autoComplete="given-name" required maxLength={80} className={inputClass} />
              <FieldError>{errors.firstName}</FieldError>
            </div>
            <div>
              <Label htmlFor="lastName">Last name</Label>
              <input id="lastName" name="lastName" autoComplete="family-name" required maxLength={80} className={inputClass} />
              <FieldError>{errors.lastName}</FieldError>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
              <FieldError>{errors.email}</FieldError>
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={30} className={inputClass} />
              <FieldError>{errors.phone}</FieldError>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="city">City</Label>
              <input id="city" name="city" autoComplete="address-level2" maxLength={80} className={inputClass} />
              <FieldError>{errors.city}</FieldError>
            </div>
          </div>

          <Card className="space-y-4">
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" name="isFirstTimeVisitor" className="mt-0.5 h-4 w-4 accent-[var(--primary)]" />
              <span>This member is visiting FBC Ojodu for the first time.</span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" name="receiveUpdates" className="mt-0.5 h-4 w-4 accent-[var(--primary)]" />
              <span>
                Member agreed to receive program and event emails.
                <span className="mt-0.5 block text-xs text-muted-foreground">Only select this if they have opted in.</span>
              </span>
            </label>
          </Card>

          {state.error && <Notice tone="error">{state.error}</Notice>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={buttonClass("secondary")}>
              Cancel
            </button>
            <button type="submit" disabled={pending} className={buttonClass()}>
              {pending ? "Adding member..." : "Add member"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
