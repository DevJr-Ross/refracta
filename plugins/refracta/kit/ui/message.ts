export type Field = "email" | "name" | "subject" | "message";
export type Message = Readonly<Record<Field, string>>;
export type Problem = "missing" | "invalid" | "long";
export type Problems = Partial<Record<Field, Problem>>;
/** `reason` picks one of your texts. `detail` is for developers: do not send it in production. */
export type Reply = { readonly ok: true } | { readonly ok: false; readonly reason?: string; readonly detail?: string; readonly fields?: Problems };

export const FIELDS: readonly Field[] = ["email", "name", "subject", "message"];
export const LIMITS: Readonly<Record<Field, number>> = { name: 100, email: 200, subject: 150, message: 4000 };

/** Run it in the browser and again on the server: the browser can be skipped. */
export function checkMessage(raw: Readonly<Record<string, unknown>>): { readonly value: Message; readonly fields: Problems } {
  const read = (key: Field) => (typeof raw[key] === "string" ? raw[key].trim() : "");
  // One line only: breaks in the name or subject are used to forge headers.
  const value: Message = { name: read("name").replace(/\s+/g, " "), email: read("email"), subject: read("subject").replace(/\s+/g, " "), message: read("message") };
  const fields: Problems = {};
  for (const key of FIELDS) {
    if (!value[key] && key !== "subject") fields[key] = "missing";
    else if (value[key].length > LIMITS[key]) fields[key] = "long";
  }
  if (!fields.email && !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(value.email)) fields.email = "invalid";
  return { value, fields };
}
