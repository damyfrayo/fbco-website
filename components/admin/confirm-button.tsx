"use client";

import { buttonClass } from "./ui";

/** Submit button that asks for confirmation first (for deletes). */
export function ConfirmButton({ message, children, variant = "danger", className }: { message: string; children: React.ReactNode; variant?: "danger" | "secondary" | "ghost"; className?: string }) {
  return (
    <button
      type="submit"
      className={buttonClass(variant, className)}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
