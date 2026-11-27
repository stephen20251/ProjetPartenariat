/** Assemble les classes conditionnelles (Tailwind / clsx-like) en une chaîne. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}