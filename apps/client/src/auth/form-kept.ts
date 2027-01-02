/**
 * What the sign-in screen held, over the one reload a language change makes
 * (language/change.ts): which form, and the name, email and nickname typed
 * in it. Kept in this tab only, and taken out as soon as it is read.
 * Passwords are never kept: they would have to be written to storage.
 */
const KEY = "ea-auth-form";
const MODES = ["login", "signup", "forgot"] as const;
const FIELDS = ["displayName", "email", "nickname"] as const;

type KeptMode = (typeof MODES)[number];
export interface KeptForm {
  mode: KeptMode;
  fields: Partial<Record<(typeof FIELDS)[number], string>>;
  /** "Remember me", on the log-in form. */
  remember?: boolean;
}

const box = (name: string) =>
  document.querySelector<HTMLInputElement>(
    `#gate-auth .auth-panel input[name="${name}"]`,
  );
const rememberBox = () =>
  document.querySelector<HTMLInputElement>("#gate-auth #auth-remember");

/** Keep the form on the sign-in screen; nothing where there is none. */
export function keepAuthForm() {
  const mode = document.querySelector<HTMLElement>("#gate-auth .auth-panel")
    ?.dataset.mode as KeptMode | undefined;
  if (!mode || !MODES.includes(mode)) return;
  const kept: KeptForm = { mode, fields: {} };
  for (const name of FIELDS) {
    const value = box(name)?.value;
    if (value) kept.fields[name] = value;
  }
  const remember = rememberBox();
  if (remember) kept.remember = remember.checked;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    /* No storage: the form comes back empty. */
  }
}

/** The form kept before the reload, once. */
export function takeAuthForm(): KeptForm | null {
  try {
    const text = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    const kept = JSON.parse(text ?? "null") as KeptForm | null;
    if (!kept || !MODES.includes(kept.mode)) return null;
    return { ...kept, fields: kept.fields ?? {} };
  } catch {
    return null;
  }
}

/** Put it back in the form now on screen. */
export function fillAuthForm(kept: KeptForm) {
  for (const name of FIELDS) {
    const input = box(name),
      value = kept.fields[name];
    if (input && typeof value === "string") input.value = value;
  }
  const remember = rememberBox();
  if (remember && kept.remember !== undefined) remember.checked = kept.remember;
}
