import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import type { RenderResult } from '../types.js';

export const renderAstroChat = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<div class="flex h-screen flex-col overflow-hidden bg-gray-100">
      <main class="container mx-auto flex min-h-0 flex-1 flex-col px-3 pb-3 pt-[calc(var(--header-height,176px)+0.5rem)] sm:px-5">
        <div class="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col">
          <div class="flex shrink-0 flex-col gap-3 rounded-t-xl border bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-4">
             <div class="flex min-w-0 items-center gap-3">
                <div class="h-10 w-10 shrink-0 rounded-full bg-gray-200 animate-pulse sm:h-12 sm:w-12"></div>
                <div class="min-w-0">
                  <h2 class="truncate text-base font-bold sm:text-lg text-gray-800">Pandit Chat</h2>
                  <p class="text-sm text-gray-400">Loading...</p>
                </div>
             </div>
          </div>
          <div class="flex-1 overflow-y-auto bg-[#F9F6EE] p-4 sm:p-6 bg-[url('/assets/chat-bg-pattern.png')] bg-repeat bg-opacity-20 flex items-center justify-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        </div>
      </main>
    </div>`
  );

  return {
    head: {
      title: 'Chat with Astrologers | Naman Darshan',
      description: 'Connect with verified pandits and astrologers for live chat consultations.',
      canonical,
      keywords: 'Pandits, Astrologers, Chat, Consultation, Astrology',
    },
    body,
  };
};
