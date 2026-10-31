// SSR for /consultation — src/pages/Consultation/Consultation.tsx
//
// A public lead-capture page. The markup is fully static: every field starts
// empty and `isLoading` is false, so the server output is the pristine form.
// Submission stays entirely client-side after hydration.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { container, layout } from '../components/layout.js';
import { buttonClass, cn } from '../ui.js';
import type { RenderResult } from '../types.js';

const INPUT_BASE =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';

const TEXTAREA_BASE =
  'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

const FIELD_CLASS =
  'h-12 border-stone-200 rounded-xl focus:border-orange-500 focus:ring-orange-500 text-base';

const field = (options: {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  className?: string;
  note?: string;
}): string =>
  `<div class="space-y-1">
                                <label for="${attr(options.id)}" class="text-sm font-semibold text-stone-600 ml-1">${esc(options.label)}</label>
                                <input${options.type ? ` type="${attr(options.type)}"` : ' type="text"'} id="${attr(options.id)}"${
                                  options.placeholder ? ` placeholder="${attr(options.placeholder)}"` : ''
                                } class="${attr(cn(INPUT_BASE, options.className || FIELD_CLASS))}" required value="" />${
                                  options.note
                                    ? `
                                <p class="text-[10px] text-stone-400 ml-2 mt-1 italic">${esc(options.note)}</p>`
                                    : ''
                                }
                            </div>`;

export const renderConsultation = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    container(
      `<div class="w-full max-w-[500px] bg-white rounded-3xl overflow-hidden shadow-2xl relative">
                    <div class="bg-gradient-to-r from-orange-500 to-red-500 p-8 text-center relative text-white">
                        <h1 class="text-3xl md:text-4xl font-display font-bold mb-2 tracking-wide">
                            Namaste 🙏 नमस्ते
                        </h1>
                        <p class="text-orange-50 font-medium text-sm md:text-base tracking-wide">
                            ${esc('Secure your visit • अपनी यात्रा सुरक्षित करें')}
                        </p>
                        <button class="absolute top-4 right-4 text-white hover:text-orange-100 transition-colors">
                            ${icon.x('w-6 h-6')}
                            <span class="sr-only">Close</span>
                        </button>
                    </div>

                    <form class="p-8 md:p-10 space-y-6">
                        <div class="space-y-4">
                            ${field({ id: 'name', label: 'Full Name / पूरा नाम *', placeholder: 'Your Name' })}

                            ${field({
                              id: 'whatsapp',
                              label: 'Whatsapp Number / व्हाट्सएप नंबर *',
                              type: 'tel',
                              placeholder: 'Contact Number',
                            })}

                            ${field({
                              id: 'email',
                              label: 'Email / ईमेल *',
                              type: 'email',
                              placeholder: 'Email Address',
                            })}

                            ${field({
                              id: 'date',
                              label: 'Preferred Date / तिथि चुनें *',
                              type: 'date',
                              // The empty-value branch of the conditional class.
                              className: `${FIELD_CLASS} text-stone-400`,
                              note: 'Format: dd-mm-yyyy',
                            })}

                            <div class="space-y-1">
                                <label for="request" class="text-sm font-semibold text-stone-600 ml-1">${esc('Special Request / विशेष अनुरोध (Optional)')}</label>
                                <textarea id="request" placeholder="Any specific requirements?" class="${attr(
                                  cn(
                                    TEXTAREA_BASE,
                                    'min-h-[100px] border-stone-200 rounded-xl focus:border-orange-500 focus:ring-orange-500 text-base resize-none p-4'
                                  )
                                )}"></textarea>
                            </div>
                        </div>

                        <button type="submit" class="${attr(
                          buttonClass({
                            className:
                              'w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold text-sm sm:text-base md:text-lg h-auto min-h-[3.5rem] py-3 px-4 rounded-2xl mt-4 transition-all duration-300 shadow-xl shadow-orange-200/50 transform hover:-translate-y-0.5 whitespace-normal leading-tight',
                          })
                        )}">${esc('Confirm Consultation/ परामर्श की पुष्टि करें')}</button>
                    </form>
                </div>`,
      'py-8 md:py-12 flex justify-center items-center'
    )
  );

  return {
    head: {
      title: 'Book Consultation | Naman Darshan',
      description: 'Connect with our experts for a detailed analysis of your spiritual journey.',
      canonical,
    },
    body,
  };
};
