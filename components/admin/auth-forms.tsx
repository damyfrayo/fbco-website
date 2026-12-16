"use client";

import { useFormAction } from "./use-form-action";
import { acceptInvite, signIn } from "@/app/(admin)/admin/actions";
import { inputClass, Label, Notice } from "./ui";
import { SubmitButton } from "./submit-button";
import { PasswordInput } from "./password-input";

export function SignInForm() {
  const [state, onSubmit, pending] = useFormAction(signIn, {});
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="email">Email</Label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <PasswordInput id="password" name="password" autoComplete="current-password" required />
      </div>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <SubmitButton className="w-full" pending={pending}>Sign in</SubmitButton>
    </form>
  );
}

export function AcceptInviteForm({ token, email, name }: { token: string; email: string; name?: string | null }) {
  const [state, onSubmit, pending] = useFormAction(acceptInvite, {});
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <div>
        <Label htmlFor="email">Email</Label>
        <input id="email" type="email" value={email} readOnly disabled className={inputClass} />
      </div>
      <div>
        <Label htmlFor="name">Your name</Label>
        <input id="name" name="name" autoComplete="name" defaultValue={name ?? ""} required className={inputClass} />
      </div>
      <div>
        <Label htmlFor="password" hint="At least 10 characters.">Choose a password</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" minLength={10} required />
      </div>
      <div>
        <Label htmlFor="confirm">Confirm password</Label>
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" required />
      </div>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <SubmitButton className="w-full" pending={pending}>Create my account</SubmitButton>
    </form>
  );
}
