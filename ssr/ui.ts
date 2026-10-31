import { attr, esc } from './html.js';

export type ClassValue = string | number | boolean | undefined | null | { [key: string]: any } | ClassValue[];

export const cn = (...inputs: ClassValue[]): string => {
  const classes: string[] = [];

  const process = (val: ClassValue) => {
    if (!val) return;
    if (typeof val === 'string' || typeof val === 'number') {
      classes.push(String(val));
    } else if (Array.isArray(val)) {
      val.forEach(process);
    } else if (typeof val === 'object') {
      for (const key in val) {
        if (val[key]) classes.push(key);
      }
    }
  };

  inputs.forEach(process);
  return classes.filter(Boolean).join(' ');
};

type ButtonVariant =
  | 'default'
  | 'destructive'
  | 'outline'
  | 'secondary'
  | 'ghost'
  | 'link'
  | 'sacred'
  | 'hero'
  | 'heroOutline'
  | 'gold'
  | 'warm'
  | 'glass';

type ButtonSize = 'default' | 'sm' | 'lg' | 'xl' | 'icon';

// Mirrors buttonVariants in src/components/ui/button.tsx
const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-md hover:shadow-lg',
  destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
  link: 'text-primary underline-offset-4 hover:underline',
  sacred:
    'bg-gradient-to-r from-primary to-accent text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 active:scale-100',
  hero: 'bg-primary text-primary-foreground font-semibold px-8 py-3 text-base shadow-lg hover:shadow-xl hover:scale-105 active:scale-100',
  heroOutline:
    'border-2 border-white/80 text-white font-semibold px-8 py-3 text-base hover:bg-white/10 backdrop-blur-sm',
  gold: 'bg-gradient-to-r from-amber-600 to-amber-400 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105',
  warm: 'bg-primary text-white hover:bg-primary/80 shadow-md hover:shadow-lg',
  glass: 'bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  default: 'h-10 px-4 py-2',
  sm: 'h-9 rounded-md px-3',
  lg: 'h-12 rounded-xl px-8 text-base',
  xl: 'h-14 rounded-xl px-10 text-lg',
  icon: 'h-10 w-10',
};

export const buttonClass = (
  options: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}
): string =>
  cn(
    BUTTON_BASE,
    BUTTON_VARIANTS[options.variant || 'default'],
    BUTTON_SIZES[options.size || 'default'],
    options.className
  );

/** <Button> — always a plain <button>; click handlers are attached on hydration. */
export const button = (
  content: string,
  options: { variant?: ButtonVariant; size?: ButtonSize; className?: string; type?: string } = {}
): string =>
  `<button${options.type ? ` type="${attr(options.type)}"` : ''} class="${attr(buttonClass(options))}">${content}</button>`;

/** <Badge variant="default"> from src/components/ui/badge.tsx */
export const badge = (content: string, className = ''): string =>
  `<div class="${attr(
    cn(
      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-primary-foreground hover:bg-primary/80',
      className
    )
  )}">${content}</div>`;

/** <Card> from src/components/ui/card.tsx */
export const card = (content: string, className = ''): string =>
  `<div class="${attr(cn('rounded-lg border bg-card text-card-foreground shadow-sm', className))}">${content}</div>`;

export const cardContent = (content: string, className = ''): string =>
  `<div class="${attr(cn('p-6 pt-0', className))}">${content}</div>`;

export const cardFooter = (content: string, className = ''): string =>
  `<div class="${attr(cn('flex items-center p-6 pt-0', className))}">${content}</div>`;

/** <Input> from src/components/ui/input.tsx */
export const input = (options: { placeholder?: string; className?: string; type?: string } = {}): string =>
  `<input type="${attr(options.type || 'text')}"${options.placeholder ? ` placeholder="${attr(options.placeholder)}"` : ''} class="${attr(
    cn(
      'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
      options.className
    )
  )}" value="" />`;

/**
 * <Select> collapsed: Radix renders only the trigger until it is opened, and the
 * content list lives in a portal. Rendering just the trigger keeps SSR and the
 * hydrated DOM in agreement.
 */
export const selectTrigger = (placeholder: string, value: string | undefined, className = ''): string => {
  const hasValue = value && value !== 'all' && value !== '';
  return `<button type="button" role="combobox" aria-expanded="false" aria-autocomplete="none" dir="ltr" data-state="closed" class="${attr(
    cn(
      'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1',
      className
    )
  )}"><span style="pointer-events:none">${hasValue ? esc(value) : esc(placeholder)}</span><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down h-4 w-4 opacity-50" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>`;
};
