import { FormDemo, GlobeDemo, GridDemo, OrbitDemo, RingDemo, ToastDemo } from "./demos";
import { heroRows } from "./data";
import { HoloCards } from "@/refracta/effects/holo-cards";
import { LightBars } from "@/refracta/effects/light-bars";
import { MarqueeHero } from "@/refracta/effects/marquee-hero";
import { PageReader } from "@/refracta/effects/page-reader";
import { VenomLink } from "@/refracta/effects/venom-link";
import { Glass } from "@/refracta/glass/glass";
import { Clock } from "@/refracta/motion/clock";
import { FoldingPhone } from "@/refracta/motion/folding-phone";
import { IsoStack } from "@/refracta/motion/iso-stack";
import { Laptop } from "@/refracta/motion/laptop";
import { SlideToAnswer } from "@/refracta/motion/slide-to-answer";
import { RisingPanel } from "@/refracta/transitions/rising-panel";
import { Button } from "@/refracta/ui/button";
import { NavPill } from "@/refracta/ui/nav-pill";
import { Quotes } from "@/refracta/ui/quotes";

const sections = [["top", "Refracta"], ["glass", "Glass"], ["phone", "Folding phone"], ["orbit", "Orbit"], ["stack", "Stack"], ["grid", "Liquid grid"], ["globe", "Globe"], ["laptop", "Laptop"], ["reader", "Page reader"], ["holo", "Holographic"], ["quotes", "Quotes"], ["contact", "Contact"]].map(([id, name]) => ({ id: id!, name: name! }));
const Art = ({ src }: { src: string }) => <img src={src} alt="" width={960} height={720} loading="lazy" />;
const title = "text-title font-semibold text-balance";

export default function Page() {
  return (
    <>
      <NavPill sections={sections} actions={<a href="#contact" className="rf-pill-item" data-kind="solid">Contact</a>} />
      <main>
        <section id="top" tabIndex={-1}>
          <MarqueeHero rows={heroRows}>
            <h1>Glass that bends light.</h1>
            <p className="mt-6 max-w-[34ch] text-lead">A design system of glass, motion and light, with a fallback for every effect.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <VenomLink href="#grid">See the pieces</VenomLink>
              <Button kind="glass" href="#glass">Start with glass</Button>
            </div>
          </MarqueeHero>
        </section>

        <section id="glass" tabIndex={-1} className="rf-section">
          <h2 className={title} data-reveal>One material, three depths</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {([["glass", "light", "Glass", "Tinted and blurred. For controls and navigation."], ["frost", "dark", "Glassmorphism", "Nearly clear. For cards over light and colour."], ["liquid", "light", "Liquid glass", "Its edge bends what is behind it."]] as const).map(([material, tone, name, note], i) => (
              <div key={name} className="relative grid min-h-80 place-items-center overflow-hidden rounded-3xl bg-cover p-6" style={{ backgroundImage: material === "frost" ? "radial-gradient(circle at 30% 20%, var(--rf-accent), transparent 60%), radial-gradient(circle at 80% 90%, #7a3f5c, #060608 60%)" : `url(/art/wide-${i * 5 + 1}.webp)` }}>
                <Glass material={material} tone={tone} style={{ borderRadius: "1.75rem" }}>
                  <div className="p-6"><h3 className="text-xl font-semibold">{name}</h3><p className="mt-2">{note}</p></div>
                </Glass>
              </div>
            ))}
          </div>
          <ToastDemo />
        </section>

        <section id="phone" tabIndex={-1}>
          <FoldingPhone title={<h2 className={title}>One value, from closed to open</h2>} cover={<div className="rf-photo"><Art src="/art/phone-2.webp" /></div>} lock={<Clock timeZone="Africa/Luanda" place="Luanda" />} photo={<div className="rf-photo"><Art src="/art/phone-4.webp" /></div>}>
            <p><strong>Scroll, drag or press.</strong></p>
            <p>All three move the same spring, so you can change your mind half way.</p>
            <p>Without motion it is simply open.</p>
          </FoldingPhone>
        </section>

        <section id="orbit" tabIndex={-1} className="rf-section"><h2 className={title} data-reveal>Words in orbit</h2><OrbitDemo /></section>

        <section id="stack" tabIndex={-1}>
          <IsoStack title={<h2 className="text-lead font-semibold">Steps, one at a time</h2>} items={[
            { id: "a", meta: "Step 1", title: "Ask what the project needs", text: "Scope, brand, devices and what to change.", mark: "Ask" },
            { id: "b", meta: "Step 2", title: "Write the page in plain HTML", text: "It has to work before anything moves.", image: <Art src="/art/wide-3.webp" /> },
            { id: "c", meta: "Step 3", title: "Add one protagonist per section", text: "The rest of the section stays quiet.", image: <Art src="/art/wide-8.webp" /> },
            { id: "d", meta: "Step 4", title: "Measure", text: "Contrast, frames, keyboard and reduced motion.", mark: "60" },
          ]} />
        </section>

        <section id="grid" tabIndex={-1}>
          <RisingPanel><h2 className={title}>Glass that melts together</h2></RisingPanel>
          <GridDemo />
        </section>

        <section id="globe" tabIndex={-1} className="rf-dark rf-section"><h2 className={title} data-reveal>A globe to dive into</h2><GlobeDemo /></section>

        <section id="laptop" tabIndex={-1}>
          <Laptop screen={<div className="rf-photo"><Art src="/art/wide-6.webp" /></div>}><h2>The lid follows your scroll</h2><p className="mt-4">Plain CSS 3D: no model, no library.</p></Laptop>
        </section>

        <section id="reader" tabIndex={-1} className="rf-section">
          <h2 className={title} data-reveal>Long pages that curl</h2>
          <div className="mt-10"><PageReader label="A long page" strips={[0, 1].map((i) => ({ src: `/art/long-${i}.webp`, width: 1440, height: 3600 }))} /></div>
          <h3 className="mt-20 text-lead font-semibold">Screens in a ring</h3>
          <RingDemo />
        </section>

        <section id="holo" tabIndex={-1} className="rf-section">
          <h2 className={title} data-reveal>Holographic cards</h2>
          <HoloCards>
            {["Verified", "Member", "Winner", "Speaker"].map((name) => <div key={name}><p className="rf-label">Example</p><h3 className="mt-2 text-2xl font-semibold">{name}</h3><p>The text is always HTML.</p></div>)}
          </HoloCards>
        </section>

        <section id="quotes" tabIndex={-1} className="rf-section">
          <h2 className={`${title} mb-8`} data-reveal>Quiet by design</h2>
          <Quotes quotes={[
            { id: "1", example: true, author: "Example author", role: "Placeholder", text: "One section in the page should have no effect at all, so the others can be heard." },
            { id: "2", example: true, author: "Example author", role: "Placeholder", text: "Words arrive with a spring and then become running text again, ready to copy." },
          ]} />
        </section>

        <section id="contact" tabIndex={-1} className="rf-dark rf-section overflow-x-clip">
          <h2 className={title} data-reveal>Send something</h2>
          <div className="mt-10 grid gap-12 lg:grid-cols-2">
            <FormDemo />
            <SlideToAnswer name="Refracta" cover={<div className="rf-photo"><Art src="/art/phone-1.webp" /></div>}
              left={<div className="rf-call-face"><ul><li><a href="#top">Back to top</a></li><li><a href="#glass">Glass</a></li></ul></div>}
              right={<ul><li><a href="#grid">Liquid grid</a></li><li><a href="#globe">Globe</a></li></ul>} />
          </div>
        </section>
      </main>
      <footer className="rf-dark"><p className="p-gutter">Refracta. MIT licence.</p><LightBars /></footer>
    </>
  );
}
