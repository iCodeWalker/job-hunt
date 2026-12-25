"use client";

import Image from "next/image";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/actions/sign-out";

type Props = { photo?: string; initial: string };

export function AccountMenu({ photo, initial }: Props): React.JSX.Element {
  const menu = useRef<HTMLDetailsElement>(null);
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const segment = useSelectedLayoutSegment();

  useEffect(() => {
    const element = menu.current;
    if (!element) return;
    element.open = false;
    function dismiss(event: PointerEvent): void {
      if (element?.open && !element.contains(event.target as Node)) element.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [segment]);

  return (
    <details
      ref={menu}
      className="relative"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false;
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary
        aria-label="Account options"
        className="grid size-10 cursor-pointer list-none place-items-center overflow-hidden rounded-full bg-accent-light font-semibold text-accent-dark ring-1 ring-border-light focus-visible:outline-accent [&::-webkit-details-marker]:hidden"
      >
        {photo && failedPhoto !== photo ? (
          <Image
            src={photo}
            alt=""
            width={40}
            height={40}
            unoptimized
            referrerPolicy="no-referrer"
            className="size-10 object-cover"
            onError={() => setFailedPhoto(photo)}
          />
        ) : initial}
      </summary>
      <form
        action={signOut.bind(null, "header")}
        className="absolute right-0 top-full z-50 mt-2 w-36 rounded-xl border border-border-light bg-surface p-1 shadow-sm"
      >
        <button type="submit" className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-accent-muted focus-visible:outline-accent">
          Log out
        </button>
      </form>
    </details>
  );
}
