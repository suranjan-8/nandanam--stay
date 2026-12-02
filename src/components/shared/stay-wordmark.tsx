import Link from "next/link";
import type { MouseEventHandler } from "react";

export function StayWordmark({ className, onClick }: { className: string; onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <Link href="/" className={className} onClick={onClick}>
      <span>Nandanam</span>
      <span>Stay</span>
    </Link>
  );
}
