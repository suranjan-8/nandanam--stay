import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
export function Button({asChild=false,variant="primary",className,...props}:ComponentProps<"button"> & {asChild?:boolean;variant?:"primary"|"outline"}){const Comp=asChild?Slot:"button";return <Comp className={cn("inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2 text-sm font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none",variant==="primary"?"bg-forest text-ivory hover:bg-charcoal":"border border-forest text-forest hover:bg-linen",className)} {...props}/>;}
