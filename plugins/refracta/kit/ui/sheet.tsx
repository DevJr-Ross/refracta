"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "./sheet.css";

interface Props {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly note?: string;
  readonly foot?: ReactNode;
  readonly close?: string;
  readonly children: ReactNode;
}

/** A native dialog: full screen on phones, a window on wide ones. Escape and a click outside close it, and focus returns to what opened it. */
export function Sheet({ open, onClose, title, note, foot, close = "Close", children }: Props) {
  const root = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const el = root.current!;
    if (open && !el.open) {
      opener.current = document.activeElement;
      el.showModal();
    } else if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={root}
      aria-label={title}
      data-lenis-prevent=""
      className="rf-sheet"
      onClose={() => {
        // Safari does not give focus back by itself.
        (opener.current as HTMLElement | null)?.focus({ preventScroll: true });
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
    >
      <div className="rf-sheet-head">
        <p><strong>{title}</strong> {note && <span className="rf-muted">{note}</span>}</p>
        <button type="button" onClick={() => root.current!.close()}>{close}</button>
      </div>
      <div className="rf-sheet-page" tabIndex={0} role="region" aria-label={title}>{children}</div>
      {foot && <div className="rf-sheet-foot">{foot}</div>}
    </dialog>
  );
}
