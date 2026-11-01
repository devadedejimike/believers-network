/**
 * Joins class names, skipping falsy values. Keeps conditional styling readable
 * without adding a dependency.
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
