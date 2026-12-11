"use client";

import type { MouseEvent, ReactNode } from "react";

/**
 * A button-styled link to the page's search field. Without JavaScript the href still jumps to the field
 * (#targetId); with JavaScript the field also gets focus, so the reader can type straight away.
 */
export function SearchJump({ targetId, children }: { targetId: string; children: ReactNode }) {
  function jump(event: MouseEvent<HTMLAnchorElement>) {
    const field = document.getElementById(targetId);
    if (!field) return;
    event.preventDefault();
    field.scrollIntoView({ block: "center" });
    field.focus({ preventScroll: true });
    history.replaceState(null, "", `#${targetId}`);
  }
  return (
    <a className="rs-button" href={`#${targetId}`} onClick={jump}>
      {children}
    </a>
  );
}
