"use client";

import { useFormAction } from "./use-form-action";
import { runSetup } from "@/app/(admin)/admin/setup/actions";
import { inputClass, Label, Notice } from "./ui";
import { SubmitButton } from "./submit-button";
import { PasswordInput } from "./password-input";

export function SetupForm() {
  const [state, onSubmit, pending] = useFormAction(runSetup, {});
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="code" hint="The SETUP_TOKEN you added in Vercel.">Setup code</Label>
        <PasswordInput id="code" name="code" autoComplete="off" required />
      </div>
      <div>
        <Label htmlFor="name">Your name</Label>
        <input id="name" name="name" autoComplete="name" required className={inputClass} />
      </div>
      <div>
        <Label htmlFor="email">Your email</Label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </div>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <SubmitButton className="w-full" pending={pending}>Set up the database and continue</SubmitButton>
    </form>
  );
}
