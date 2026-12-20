"use client";

import { useActionState } from "react";
import { signInAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { idleAdminFormState } from "@/lib/admin/form-state";

/**
 * The only public form in the admin area. It shows one fixed failure message,
 * keeps the email on screen after a failed attempt (the browser does that) and
 * disables the button while the action runs, so a double submit is impossible.
 */
export function LoginForm() {
  const [state, formAction, pending] = useActionState(signInAction, idleAdminFormState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        inputMode="email"
        required
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        minLength={12}
        required
      />

      <p aria-live="polite" className="min-h-5 text-small text-danger">
        {state.status === "error" ? state.message : null}
      </p>

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
