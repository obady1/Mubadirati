"use client";

// =====================================================================
//  LocationSelect — governorate → district picker for Yemen.
//  Replaces every free-text city field. Searchable (Combobox pattern),
//  tolerant of spelling (uses normalizeArabic on the filter). Emits the
//  canonical Arabic governorate name as `city` and the canonical Arabic
//  district name as `district`.
// =====================================================================
import * as React from "react";
import { Check, ChevronsUpDown, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import {
  listGovernorates,
  districtsOf,
  findGovernorate,
  normalizeArabic,
} from "@/lib/locations";

export interface LocationValue {
  city: string;
  district?: string | null;
}

interface Props {
  value: LocationValue;
  onChange: (v: LocationValue) => void;
  disabled?: boolean;
  /** Hide the district field (e.g. for simple profile forms). */
  hideDistrict?: boolean;
  idPrefix?: string;
}

export function LocationSelect({
  value,
  onChange,
  disabled,
  hideDistrict,
  idPrefix = "loc",
}: Props) {
  const [govOpen, setGovOpen] = React.useState(false);
  const [distOpen, setDistOpen] = React.useState(false);

  const govs = React.useMemo(() => listGovernorates(), []);
  const govPcode = React.useMemo(
    () => findGovernorate(value.city)?.pcode ?? null,
    [value.city]
  );
  const districts = React.useMemo(
    () => (govPcode ? districtsOf(govPcode) : []),
    [govPcode]
  );

  function selectGovernorate(ar: string) {
    const g = findGovernorate(ar);
    if (!g) return;
    // Changing governorate clears the district (it may not belong to the new gov).
    onChange({ city: g.ar, district: "" });
    setGovOpen(false);
  }

  function selectDistrict(ar: string) {
    onChange({ ...value, district: ar });
    setDistOpen(false);
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {/* Governorate */}
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-gov`}>المحافظة</Label>
        <Popover open={govOpen} onOpenChange={setGovOpen}>
          <PopoverTrigger asChild>
            <Button
              id={`${idPrefix}-gov`}
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={govOpen}
              disabled={disabled}
              className="w-full min-w-[12rem] justify-between font-normal"
            >
              <span className={cn("truncate", !value.city && "text-muted-foreground")}>
                {value.city || "اختر المحافظة"}
              </span>
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-[14rem] p-0" align="start">
            <Command>
              <CommandInput placeholder="ابحث عن محافظة…" />
              <CommandList>
                <CommandEmpty>لا توجد نتائج</CommandEmpty>
                <CommandGroup>
                  {govs.map((g) => (
                    <CommandItem
                      key={g.pcode}
                      value={`${g.ar} ${g.en} ${g.pcode}`}
                      onSelect={() => selectGovernorate(g.ar)}
                    >
                      <Check
                        className={cn(
                          "mr-1 h-4 w-4",
                          value.city === g.ar ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <MapPin className="h-3.5 w-3.5 opacity-50" />
                      <span>{g.ar}</span>
                      <span className="text-xs text-muted-foreground mr-auto">{g.pcode}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* District */}
      {!hideDistrict && (
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-dist`}>المديرية (اختياري)</Label>
          <Popover open={distOpen} onOpenChange={setDistOpen}>
            <PopoverTrigger asChild>
              <Button
                id={`${idPrefix}-dist`}
                type="button"
                variant="outline"
                role="combobox"
                aria-expanded={distOpen}
                disabled={disabled || !govPcode}
                className="w-full justify-between font-normal"
              >
                <span className={cn("truncate", !value.district && "text-muted-foreground")}>
                  {value.district || (govPcode ? "اختر المديرية" : "اختر المحافظة أولاً")}
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-[14rem] p-0" align="start">
              <Command filter={(item, query) =>
                normalizeArabic(item).includes(normalizeArabic(query)) ? 1 : 0
              }>
                <CommandInput placeholder="ابحث عن مديرية…" />
                <CommandList>
                  <CommandEmpty>لا توجد نتائج</CommandEmpty>
                  <CommandGroup>
                    {districts.map((d) => (
                      <CommandItem
                        key={d.pcode}
                        value={`${d.ar} ${d.en}`}
                        onSelect={() => selectDistrict(d.ar)}
                      >
                        <Check
                          className={cn(
                            "mr-1 h-4 w-4",
                            value.district === d.ar ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <span>{d.ar}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
      )}
    </div>
  );
}
