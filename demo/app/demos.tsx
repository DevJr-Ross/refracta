"use client";

import { useState } from "react";
import { GlobeExplorer } from "@/refracta/effects/globe-explorer";
import { VenomLink } from "@/refracta/effects/venom-link";
import { MiniLaptop } from "@/refracta/motion/mini-laptop";
import { Orbit } from "@/refracta/motion/orbit";
import { Ring } from "@/refracta/motion/ring";
import { Shelf } from "@/refracta/motion/shelf";
import { FilterGrid } from "@/refracta/transitions/filter-grid";
import { Button } from "@/refracta/ui/button";
import { MessageForm } from "@/refracta/ui/message-form";
import { Sheet } from "@/refracta/ui/sheet";
import { Toast } from "@/refracta/ui/toast";
import { groups, words, works } from "./data";

export function ToastDemo() {
  const [shown, setShown] = useState(false);
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <Button onClick={() => setShown(true)}>Show a notice</Button>
      <Button kind="line" href="#globe">A line button</Button>
      {shown && <Toast title="Nothing went wrong" detail="demo: 200" onClose={() => setShown(false)}><p>It stays until you close it.</p></Toast>}
    </div>
  );
}

export function OrbitDemo() {
  const [chosen, choose] = useState<string | null>(null);
  return (
    <div className="mt-8 grid items-center gap-10 lg:grid-cols-2">
      <div>
        <div role="group" aria-label="Group" className="rf-chips">
          {[null, "glass", "motion", "engine"].map((g) => <button key={g} type="button" aria-pressed={chosen === g} onClick={() => choose(g)} className="rf-chip">{g ?? "all"}</button>)}
        </div>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">{words.filter((w) => !chosen || w.group === chosen).map((w) => <li key={w.word}>{w.word}</li>)}</ul>
      </div>
      <Orbit words={words} chosen={chosen} />
    </div>
  );
}

export const GridDemo = () => (
  <FilterGrid items={works} filters={[{ id: "code", name: "Code" }, { id: "design", name: "Design" }]}>
    {(work, { active }) => (
      <>
        <MiniLaptop open={active} screen={<div className="rf-photo"><img src={work.src} alt="" width={960} height={720} loading="lazy" draggable={false} /></div>} />
        <div className="p-3"><h3 className="text-xl font-semibold">{work.name}</h3><p className="rf-muted">{work.tags.join(", ")}</p></div>
      </>
    )}
  </FilterGrid>
);

export function GlobeDemo() {
  const [chosen, choose] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const group = groups.find((g) => g.id === chosen) ?? groups[0]!;
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_2fr]">
      <div className="rf-chips content-start">
        {groups.map((g) => <button key={g.id} type="button" aria-pressed={g.id === chosen} onClick={() => choose(g.id === chosen ? null : g.id)} className="rf-chip">{g.name}</button>)}
      </div>
      <GlobeExplorer groups={groups} chosen={chosen} idle={open} onChoose={choose} onArrive={() => setOpen(true)} fallback={<Shelf slides={group.slides} onOpen={() => setOpen(true)} />} />
      <Sheet open={open} onClose={() => { setOpen(false); choose(null); }} title={group.name} note={`${group.slides.length} screens`}>
        {group.slides.map((s) => <img key={s.id} src={s.src} alt={s.name} width={s.width} height={s.height} className="mx-auto mb-4" />)}
      </Sheet>
    </div>
  );
}

export function RingDemo() {
  const [shown, setShown] = useState<string | null>(null);
  const slide = groups[0]!.slides.find((s) => s.id === shown);
  return (
    <div className="mt-6">
      <Ring slides={groups[0]!.slides} onOpen={setShown} />
      <Sheet open={Boolean(slide)} onClose={() => setShown(null)} title={slide?.name ?? "Screen"}>{slide && <img src={slide.src} alt={slide.name} width={slide.width} height={slide.height} />}</Sheet>
    </div>
  );
}

export function FormDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="mb-6 max-w-[40ch]">This form sends nothing. Write “fail” as the subject to see a refusal.</p>
      <VenomLink href="#contact" light onClick={(event) => { event.preventDefault(); setOpen(true); }}>Write a message</VenomLink>
      <MessageForm open={open} onClose={() => setOpen(false)} to="Refracta" onSend={async ({ subject }) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        return subject === "fail" ? { ok: false, reason: "down" } : { ok: true };
      }} />
    </div>
  );
}
