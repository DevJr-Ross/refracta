import type { ReactNode } from "react";

/** The object itself. Whoever uses it decides the lid (--v) and the angle. */
export function LaptopBody({ screen }: { screen: ReactNode }) {
  return (
    <div className="rf-laptop-body">
      <div className="rf-laptop-base" aria-hidden="true"><div className="rf-laptop-keys" /><div className="rf-laptop-pad" /><div className="rf-laptop-edge" /></div>
      <div className="rf-laptop-lid">
        <div className="rf-laptop-face rf-laptop-screen">{screen}</div>
        <div className="rf-laptop-face rf-laptop-shell" aria-hidden="true" />
      </div>
    </div>
  );
}
