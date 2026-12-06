// =====================================================================
//  VerifiedBadge — emerald "verified by Mubadirati" stamp.
//  Scalable inline SVG (serrated seal + white check), accessible
//  (aria-label + tooltip), no legal warranty implied.
// =====================================================================
import * as React from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface Props {
  size?: number;
  className?: string;
  label?: string;
}

export function VerifiedBadge({ size = 18, className, label = "موثّق من مبادرتي" }: Props) {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            role="img"
            aria-label={label}
            className={cn("inline-flex align-middle shrink-0", className)}
            style={{ width: size, height: size }}
          >
            {/* Serrated emerald seal with a white check */}
            <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
              <path
                fill="#10b981"
                d="M12 1.5l2.2 1.8 2.8-.5 1 2.7 2.7 1-.5 2.8L22 12l-1.8 2.2.5 2.8-2.7 1-1 2.7-2.8-.5L12 22.5l-2.2-1.8-2.8.5-1-2.7-2.7-1 .5-2.8L2 12l1.8-2.2-.5-2.8 2.7-1 1-2.7 2.8.5z"
              />
              <path
                fill="#fff"
                d="M10.3 14.6l-2.2-2.2 1.2-1.2 1 1 3.4-3.4 1.2 1.2z"
              />
            </svg>
          </span>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
