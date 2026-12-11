// Fragments shared by more than one detail-page renderer.

import { attr, esc, sanitizeRichTextSsr } from '../html.js';
import { icon } from '../icons.js';
import { cn } from '../ui.js';

/**
 * A closed Radix accordion item, matching src/components/ui/accordion.tsx.
 * Pages that pass `forceMount` on the content still render it hidden while closed,
 * which is what the hydrated DOM shows before any interaction.
 */
export const accordionItem = (
  question: string,
  answer: string,
  options: {
    itemClass?: string;
    triggerClass?: string;
    contentClass?: string;
    wrapQuestionInSpan?: boolean;
    isRichAnswer?: boolean;
  } = {}
): string => {
  const label = options.wrapQuestionInSpan === false ? esc(question) : `<span>${esc(question)}</span>`;
  const renderedAnswer = options.isRichAnswer ? sanitizeRichTextSsr(answer) : esc(answer);
  return `<div data-state="closed" data-orientation="vertical" class="${attr(cn('border-b', options.itemClass))}">
                                    <h3 data-orientation="vertical" data-state="closed" class="flex">
                                        <button type="button" aria-expanded="false" data-state="closed" data-orientation="vertical" class="${attr(
                                          cn(
                                            'flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-180',
                                            options.triggerClass
                                          )
                                        )}">${label}${icon.chevronDown('h-4 w-4 shrink-0 transition-transform duration-200')}</button>
                                    </h3>
                                    <div data-state="closed" hidden class="overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down data-[state=closed]:h-0">
                                        <div class="${attr(cn('pb-4 pt-0', options.contentClass))}">
                                            ${renderedAnswer}
                                        </div>
                                    </div>
                                </div>`;
};

/**
 * Renders whatever the record carries in `structuredData` as JSON-LD.
 * Nothing is invented: if the field is absent, no script is emitted.
 * Matches the handling already used by the Darshan renderer in middleware.ts.
 */
export const structuredDataScript = (structuredData: unknown): string => {
  if (!structuredData) return '';
  const serialised =
    typeof structuredData === 'string' ? structuredData : JSON.stringify(structuredData);
  if (!serialised.trim()) return '';
  if (serialised.includes('<script')) return serialised;
  return `<script type="application/ld+json">${serialised}</script>`;
};
