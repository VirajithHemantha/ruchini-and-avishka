/** Guest naming + personalised link logic, shared by /admin and the invitation. */

export const PREFIXES = ["Mr.", "Mrs.", "Miss", "Mr. & Mrs.", "Family", "Dear"] as const;
export type Prefix = (typeof PREFIXES)[number];

// Short codes carried in the link as ?p=... "Dear" adds nothing, so it needs no code.
const PREFIX_CODES: Record<Exclude<Prefix, "Dear">, string> = {
  "Mr.": "mr",
  "Mrs.": "mrs",
  "Miss": "miss",
  "Mr. & Mrs.": "mr-mrs",
  "Family": "family",
};

/** Trims, collapses spaces, and capitalises names typed all in lower case. */
export function cleanName(name: string): string {
  const cleaned = name.trim().replace(/\s+/g, " ");
  if (cleaned !== cleaned.toLowerCase()) return cleaned;
  return cleaned.replace(/(^|[\s&/.-])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase());
}

/** The guest as they should be addressed. Never includes the word "Dear". */
export function getDisplayName(prefix: Prefix, guestName: string): string {
  const name = cleanName(guestName);
  if (prefix === "Dear") return name;
  if (prefix === "Family") return `${name} and Family`;
  return `${prefix} ${name}`;
}

export function getGreeting(prefix: Prefix, guestName: string): string {
  return `Dear ${getDisplayName(prefix, guestName)}`;
}

// encodeURIComponent leaves these alone, but chat apps can cut a link short at them.
const encodeSegment = (value: string) =>
  encodeURIComponent(value).replace(/[!'()*]|\.$/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

/** {baseURL}/{guestName}, plus ?p=... when a title or "Family" must be shown. */
export function buildInviteLink(baseUrl: string, prefix: Prefix, guestName: string): string {
  const link = `${baseUrl.replace(/\/+$/, "")}/${encodeSegment(cleanName(guestName))}`;
  return prefix === "Dear" ? link : `${link}?p=${PREFIX_CODES[prefix]}`;
}

/** Reads the guest back out of an invitation link. Returns null for the plain home page. */
export function parseGuest(pathname: string, search: string): { name: string; displayName: string } | null {
  let raw = pathname.replace(/^\/+|\/+$/g, "");
  try {
    raw = decodeURIComponent(raw);
  } catch {
    // Malformed escape in a hand-edited link: show the text as it is.
  }
  const name = cleanName(raw);
  if (!name || raw === "index.html") return null;

  const code = new URLSearchParams(search).get("p");
  const match = Object.entries(PREFIX_CODES).find(([, c]) => c === code);
  const prefix = (match?.[0] as Prefix | undefined) ?? "Dear";
  return { name, displayName: getDisplayName(prefix, name) };
}
