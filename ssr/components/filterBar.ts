// src/components/common/FilterBar.tsx
// The Radix <Select> lists live in a portal and only exist once opened, so the
// server output is the search input plus the two collapsed triggers.

import { attr } from '../html.js';
import { icon } from '../icons.js';
import { cn, input, selectTrigger } from '../ui.js';

export interface FilterBarState {
  placeholder: string;
  selectedState?: string;
  selectedInternational?: string;
  /** Present only when the page passes onInternationalChange. */
  withInternational?: boolean;
  className?: string;
}

export const renderFilterBar = ({
  placeholder,
  selectedState,
  selectedInternational,
  withInternational = false,
  className = '',
}: FilterBarState): string => `<div class="${attr(
  cn('bg-white p-4 rounded-xl shadow-sm border border-stone-100 mb-8', className)
)}">
                <div class="flex flex-col md:flex-row gap-4 items-center">
                    <div class="relative flex-grow w-full md:w-auto">
                        ${icon.search('absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4')}
                        ${input({ placeholder, className: 'pl-10 bg-stone-50 border-stone-200' })}
                    </div>
                    <div class="flex items-center gap-2 w-full md:w-auto">
                        ${icon.filter('text-orange-500 h-4 w-4')}
                        ${selectTrigger('Domestic (State)', selectedState, 'w-full md:w-[180px] bg-stone-50 border-stone-200')}
                    </div>${
                      withInternational
                        ? `
                    <div class="flex items-center gap-2 w-full md:w-auto border-l md:pl-4 border-stone-200">
                        ${icon.filter('text-blue-500 h-4 w-4')}
                        ${selectTrigger('International', selectedInternational, 'w-full md:w-[180px] bg-stone-50 border-stone-200')}
                    </div>`
                        : ''
                    }
                </div>
            </div>`;
