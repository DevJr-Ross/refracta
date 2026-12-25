"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "./toast.css";

interface Props { readonly title: string; readonly detail?: string; readonly close?: string; readonly onClose: () => void; readonly children: ReactNode }

/** A notice above everything, an open dialog included. It stays until closed: an error that leaves by itself may never be read. */
export function Toast({ title, detail, close = "Dismiss", onClose, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => root.current?.showPopover?.(), []);
  return (
    <div ref={root} popover="manual" role="alert" className="rf-toast">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 7v6M12 16.500v.5M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19Z" /></svg>
      <div className="rf-toast-body">
        <p className="rf-toast-title">{title}</p>
        <div className="rf-toast-text">{children}</div>
        {detail && <p className="rf-toast-detail">{detail}</p>}
      </div>
      <button type="button" onClick={onClose} aria-label={close} className="rf-toast-close"><svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="m3 3 10 10M13 3 3 13" /></svg></button>
    </div>
  );
}
