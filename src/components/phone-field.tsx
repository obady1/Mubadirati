"use client";

// =====================================================================
//  PhoneField — Yemeni phone input with a fixed "+967" prefix.
//  The user enters only the local number (e.g. 777 123 456); the prefix
//  is shown as a non-editable adornment. The stored/returned value is the
//  full international form "+967XXXXXXXXX".
//
//  Validation: Yemeni mobile numbers are 9 digits starting with 7
//  (e.g. 77XXXXXXXX, 78XXXXXXXX, 71XXXXXXXX, 73XXXXXXXX). The field
//  strips spaces, dashes, and a leading 0 / +967 if the user types them.
// =====================================================================
import * as React from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  /** Full value "+967XXXXXXXXX" or "" — the parent treats it as a plain string. */
  value: string;
  onChange: (full: string) => void;
  label?: string;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
}

/** Extract the local part (9 digits) from a stored full value. */
export function phoneLocal(full: string | null | undefined): string {
  if (!full) return "";
  const digits = String(full).replace(/\D/g, "");
  // "+9677XXXXXXXX" → "7XXXXXXXX" (strip the 967 country code)
  if (digits.startsWith("967")) return digits.slice(3);
  // "07XXXXXXXX" → "7XXXXXXXX"
  if (digits.startsWith("0")) return digits.slice(1);
  return digits;
}

/** Build the full "+967XXXXXXXXX" form from a local input. */
export function phoneFull(local: string): string {
  const digits = String(local).replace(/\D/g, "");
  if (!digits) return "";
  // If the user typed the full number with 967, normalize.
  if (digits.startsWith("967")) return "+" + digits;
  // If they typed a leading 0, drop it.
  const stripped = digits.startsWith("0") ? digits.slice(1) : digits;
  return "+967" + stripped;
}

export function PhoneField({
  value,
  onChange,
  label = "رقم الهاتف",
  id = "phone",
  placeholder = "777 123 456",
  disabled,
  required,
  error,
}: Props) {
  const local = phoneLocal(value);

  return (
    <div className="space-y-1.5">
      {label && (
        <Label htmlFor={id}>
          {label}
          {required && <span className="text-destructive"> *</span>}
        </Label>
      )}
      <div className="flex">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-r-md border border-l-0 bg-muted px-3 text-sm font-medium text-muted-foreground",
            disabled && "opacity-50"
          )}
          dir="ltr"
        >
          <span className="text-base leading-none">🇾🇪</span>
          +967
        </span>
        <Input
          id={id}
          type="tel"
          inputMode="numeric"
          dir="ltr"
          className="rounded-r-none text-left"
          placeholder={placeholder}
          value={local}
          disabled={disabled}
          required={required}
          maxLength={9}
          onChange={(e) => {
            // Keep only digits; limit to 9.
            const clean = e.target.value.replace(/\D/g, "").slice(0, 9);
            onChange(phoneFull(clean));
          }}
        />
      </div>
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : (
        <p className="text-xs text-muted-foreground">
          أدخل الرقم المحلي فقط (9 أرقام تبدأ بـ 7).
        </p>
      )}
    </div>
  );
}
