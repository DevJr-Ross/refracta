"use client";

import { useEffect, useLayoutEffect, useRef, useState, type SyntheticEvent } from "react";
import type { SendWave } from "../effects/send-wave";
import { useGraphics } from "../engine/provider";
import { checkMessage, FIELDS, LIMITS, type Field, type Message, type Problem, type Problems, type Reply } from "./message";
import { Toast } from "./toast";
import "./button.css";
import "./message-form.css";

const TEXT = {
  title: "New message", to: "To", name: "Name", email: "From", subject: "Subject", message: "Message", placeholder: "Write your message", send: "Send", sending: "Sending",
  sentTitle: "Sent", sentTo: "Sent to", finish: "Done", close: "Close", note: "", failed: "The message was not sent", kept: "Your text is still here.", down: "The service did not answer.", offline: "You are offline.",
  missing: "Required", invalid: "Check this address", long: "Too long",
};
type Text = typeof TEXT & Record<string, string>;

interface Props {
  readonly open: boolean;
  readonly onClose: () => void;
  /** Who receives it, as shown to the visitor. */
  readonly to: string;
  /** Your request. Answer `{ ok: true }` only when the service really accepted the message. */
  readonly onSend: (message: Message) => Promise<Reply>;
  /** Any text above, plus one per `reason` your server can answer with. */
  readonly text?: Partial<Text>;
  /** 0 keeps the wave's own colours, 1 paints it with your accent. */
  readonly tint?: number;
}

/** The least the contraction lasts, so it is noticed even with an instant answer. */
const HOLD = 650;

/** A message window. What was written disappears only after it was accepted. */
export function MessageForm({ open, onClose, to, onSend, text: given, tint = 0 }: Props) {
  const text = { ...TEXT, ...given } as Text;
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLParagraphElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const wave = useRef<SendWave | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [failure, setFailure] = useState<{ reason: string; detail?: string } | null>(null);
  const [problems, setProblems] = useState<Problems>({});
  const { level } = useGraphics();

  useEffect(() => {
    const el = dialog.current!;
    if (!open) {
      if (el.open) el.close();
      return;
    }
    let alive = true;
    if (!el.open) {
      opener.current = document.activeElement as HTMLElement;
      el.showModal();
      form.current?.querySelector<HTMLElement>("[name=email]")?.focus();
    }
    if (level !== "c") void import("../effects/send-wave").then(({ createSendWave }) => {
      if (alive) wave.current = createSendWave(panel.current!, { tint });
    }).catch(() => {});
    return () => {
      alive = false;
      wave.current?.dispose();
      wave.current = null;
    };
  }, [open, level, tint]);

  // Before paint: the confirmation is already in the window, and the wave uncovers it.
  useLayoutEffect(() => {
    if (form.current) form.current.noValidate = true;
    if (state === "sent") {
      dialog.current!.scrollTo({ top: 0 });
      wave.current?.release();
      done.current?.focus({ preventScroll: true });
    } else if (state !== "sending") {
      panel.current!.style.minHeight = "";
      wave.current?.back();
    }
  }, [state]);

  function show(fields: Problems) {
    setProblems(fields);
    const first = FIELDS.find((f) => fields[f]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }
  function closed() {
    setFailure(null);
    setState((now) => (now === "sent" ? "idle" : now));
    opener.current?.focus({ preventScroll: true });
    onClose();
  }
  async function send(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    setFailure(null);
    const { value, fields } = checkMessage(Object.fromEntries(new FormData(event.currentTarget)));
    show(fields);
    if (Object.keys(fields).length) return;
    // The confirmation takes the same window, without a jump.
    panel.current!.style.minHeight = `${panel.current!.offsetHeight}px`;
    try {
      wave.current?.hold();
    } catch {
      wave.current = null;
    }
    setState("sending");
    const least = new Promise((resolve) => setTimeout(resolve, wave.current ? HOLD : 0));
    const reply = await onSend(value).catch((): Reply => ({ ok: false, reason: navigator.onLine ? "down" : "offline" }));
    await least;
    if (reply.ok) return setState("sent");
    if (reply.fields && Object.keys(reply.fields).length) {
      setState("idle");
      return show(reply.fields);
    }
    setFailure({ reason: reply.reason ?? "down", detail: reply.detail });
    setState("failed");
  }

  const head = (title: string) => (
    <div className="rf-mail-head">
      <h2 id="rf-mail-title">{title}</h2>
      <button type="button" onClick={() => dialog.current!.close()} aria-label={text.close} className="rf-mail-close"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="m3 3 10 10M13 3 3 13" /></svg></button>
    </div>
  );
  const field = (name: Field) => ({
    id: `rf-mail-${name}`, name, required: name !== "subject", maxLength: LIMITS[name],
    "aria-invalid": problems[name] ? true : undefined, "aria-describedby": problems[name] ? `rf-mail-${name}-problem` : undefined,
  });
  const problem = (name: Field) => problems[name] && <p id={`rf-mail-${name}-problem`} className="rf-mail-problem">{text[problems[name] as Problem]}</p>;
  const row = (name: Exclude<Field, "message">, extra: React.ComponentProps<"input">) => (
    <div className="rf-mail-row"><label htmlFor={`rf-mail-${name}`}>{text[name]}</label><input {...field(name)} {...extra} />{problem(name)}</div>
  );

  return (
    <dialog ref={dialog} aria-labelledby="rf-mail-title" data-lenis-prevent="" className="rf-mail" onClose={closed} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <div ref={panel} className="rf-mail-panel rf-dark">
        {state === "sent" ? (
          <>
            {head(text.sentTitle)}
            <div className="rf-mail-sent">
              <span className="rf-mail-check"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 12.500 4 4 8-9" /></svg></span>
              <p ref={done} tabIndex={-1} role="status"><span className="rf-muted">{text.sentTo}</span> <strong>{to}</strong></p>
            </div>
            <div className="rf-mail-foot"><button type="button" data-knob="" onClick={() => dialog.current!.close()} className="rf-button" data-kind="paper">{text.finish}</button></div>
          </>
        ) : (
          <form ref={form} onSubmit={send} className="rf-mail-form">
            {head(text.title)}
            <p className="rf-mail-row"><span>{text.to}</span><span className="rf-mail-to">{to}</span></p>
            {row("email", { type: "email", autoComplete: "email", inputMode: "email" })}
            {row("name", { autoComplete: "name" })}
            {row("subject", { autoComplete: "off" })}
            <div className="rf-mail-body">
              <label htmlFor="rf-mail-message" className="rf-sr-only">{text.message}</label>
              {problem("message")}
              <textarea {...field("message")} placeholder={text.placeholder} />
            </div>
            <div className="rf-mail-foot">
              {text.note && <p className="rf-muted">{text.note}</p>}
              <button type="submit" data-knob="" aria-disabled={state === "sending"} className="rf-button" data-kind="paper">{state === "sending" ? text.sending : text.send}</button>
            </div>
          </form>
        )}
        {failure && (
          <Toast title={text.failed} detail={failure.detail} onClose={() => { setFailure(null); form.current?.querySelector<HTMLElement>("[data-knob]")?.focus(); }}>
            <p>{text[failure.reason] ?? text.down} {text.kept}</p>
          </Toast>
        )}
      </div>
    </dialog>
  );
}
