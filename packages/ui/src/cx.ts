export type ClassValue = string | false | null | undefined;

/** Shartli klasslarni birlashtirish. */
export const cx = (...classes: ClassValue[]): string => classes.filter(Boolean).join(' ');
