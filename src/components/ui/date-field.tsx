"use client";

// =====================================================================
//  DateField — RTL-safe date picker.
//  Replaces <Input type="date"> which renders reversed in RTL.
//  Uses Popover + Calendar (react-day-picker). Week starts Saturday,
//  Latin digits, Arabic month/weekday names, stored value = yyyy-MM-dd
//  (tz-safe). Optional min/max to prevent end-before-start at the UI.
// =====================================================================
import * as React from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { formatDate, toDateISO } from "@/lib/datetime";

const AR_WEEKDAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const AR_MONTHS_LONG = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

interface Props {
  value: string; // yyyy-MM-dd
  onChange: (iso: string) => void;
  label: string;
  id?: string;
  disabled?: boolean;
  placeholder?: string;
  /** yyyy-MM-dd — disallow selecting earlier dates (for end date). */
  min?: string;
  /** yyyy-MM-dd — disallow selecting later dates (for start date). */
  max?: string;
}

export function DateField({
  value,
  onChange,
  label,
  id,
  disabled,
  placeholder = "اختر التاريخ",
  min,
  max,
}: Props) {
  const [open, setOpen] = React.useState(false);
  const selected = React.useMemo(() => {
    if (!value) return undefined;
    const d = parseISO(value);
    return isValid(d) ? d : undefined;
  }, [value]);

  const disabledDays = React.useMemo(() => {
    const rules: any[] = [];
    if (min) {
      const d = parseISO(min);
      if (isValid(d)) rules.push({ before: d });
    }
    if (max) {
      const d = parseISO(max);
      if (isValid(d)) rules.push({ after: d });
    }
    return rules.length ? rules : undefined;
  }, [min, max]);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            className="w-full justify-between font-normal"
          >
            <span className={cn("truncate", !value && "text-muted-foreground")}>
              {value ? formatDate(value) : placeholder}
            </span>
            <CalendarIcon className="ml-2 h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selected}
            weekStartsOn={6}
            disabled={disabledDays}
            formatters={{
              formatCaption: (date) =>
                `${AR_MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`,
              formatWeekdayName: (date) => AR_WEEKDAYS[date.getDay()],
              formatDay: (date) => format(date, "d"),
            }}
            onSelect={(d) => {
              onChange(d ? toDateISO(d) : "");
              setOpen(false);
            }}
            autoFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
