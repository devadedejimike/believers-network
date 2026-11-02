/** Base look for text fields and selects, without outer spacing. */
export const fieldClass =
  'block w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-200 focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/30 aria-[invalid=true]:border-red-600';

/** Text field spaced below its label. */
export const inputClass = `mt-2 ${fieldClass}`;

/** Card-style option used for radio buttons and checkboxes. */
export const choiceClass =
  'flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-canvas px-4 py-3 text-sm leading-relaxed text-ink transition-colors duration-200 hover:border-brand-green';
