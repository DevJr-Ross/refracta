import type { ComponentProps } from "react";
import { Glass } from "../glass/glass";
import "./button.css";

type Kind = "solid" | "line" | "paper" | "glass";
type Props = { readonly kind?: Kind } & (({ readonly href: string } & ComponentProps<"a">) | ({ readonly href?: undefined } & ComponentProps<"button">));

/** A link when it has `href`, a button otherwise. `glass` uses the same material as the navigation. */
export function Button({ kind = "solid", className = "", ...rest }: Props) {
  const look = { className: `rf-button ${className}`, "data-kind": kind };
  const item = rest.href === undefined ? <button type="button" {...(rest as ComponentProps<"button">)} {...look} /> : <a {...(rest as ComponentProps<"a">)} {...look} />;
  return kind === "glass" ? <Glass style={{ display: "inline-flex" }}>{item}</Glass> : item;
}
