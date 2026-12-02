import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
export function Input({className,...props}:ComponentProps<"input">){return <input className={cn("min-h-11 w-full rounded-sm border border-line bg-transparent px-3 py-2 text-base disabled:opacity-50 aria-invalid:border-red-700",className)} {...props}/>;}
