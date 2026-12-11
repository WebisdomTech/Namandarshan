import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import type { RenderResult } from '../types.js';

export const renderAiKundali = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<div class="min-h-screen bg-background">
      <section class="relative overflow-hidden pt-36 md:pt-48 lg:pt-52">
        <div class="absolute inset-0 bg-gradient-to-br from-primary/8 via-background to-accent/5 pointer-events-none"></div>
        <div class="relative z-10 container max-w-6xl mx-auto px-4 py-12 md:py-8">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-primary/10 mb-8">
            <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
              <a href="/" class="hover:text-primary transition-colors">Home</a>
              <span>/</span>
              <span class="text-primary font-medium">Ai Kundali</span>
            </nav>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-bold tracking-widest uppercase mb-5">
                <span>🔱</span>
                AI-POWERED · FREE · INSTANT
              </div>
              <p class="font-devanagari text-primary/70 text-sm mb-2 tracking-wide">
                ॥ श्री गणेशाय नमः ॥
              </p>
              <h1 class="text-4xl md:text-5xl font-black text-foreground mb-1 leading-tight tracking-tight">
                जन्म <span class="text-primary">कुण्डली</span>
              </h1>
              <p class="text-lg font-semibold text-foreground/60 mb-4 tracking-wide">
                Vedic Birth Chart Generator
              </p>
              <p class="text-muted-foreground leading-relaxed mb-6 text-sm md:text-base">
                The ancient science of <em>Jyotish</em> — Light of the Vedas — reveals your cosmic
                dharma through precise positions of the nine Grahas at your moment of birth.
                Enter your details to receive a complete chart with AI-powered spiritual reading.
              </p>
              <div class="grid grid-cols-2 gap-3 mb-8">
                <div class="flex gap-3 p-3 rounded-xl border border-border bg-card">
                  <span class="text-xl shrink-0 mt-0.5">🪐</span>
                  <div>
                    <p class="text-xs font-bold text-foreground">Planetary Positions</p>
                    <p class="text-xs text-muted-foreground leading-tight">Full Graha analysis with Nakshatra & Pada</p>
                  </div>
                </div>
                <div class="flex gap-3 p-3 rounded-xl border border-border bg-card">
                  <span class="text-xl shrink-0 mt-0.5">📜</span>
                  <div>
                    <p class="text-xs font-bold text-foreground">Vimshottari Dasha</p>
                    <p class="text-xs text-muted-foreground leading-tight">Your life timeline mapped to planetary periods</p>
                  </div>
                </div>
                <div class="flex gap-3 p-3 rounded-xl border border-border bg-card">
                  <span class="text-xl shrink-0 mt-0.5">💎</span>
                  <div>
                    <p class="text-xs font-bold text-foreground">Vedic Remedies</p>
                    <p class="text-xs text-muted-foreground leading-tight">Personalised Gemstone & Mantra remedies</p>
                  </div>
                </div>
                <div class="flex gap-3 p-3 rounded-xl border border-border bg-card">
                  <span class="text-xl shrink-0 mt-0.5">🤖</span>
                  <div>
                    <p class="text-xs font-bold text-foreground">AI Pandit Chat</p>
                    <p class="text-xs text-muted-foreground leading-tight">Ask your chart anything — powered by Gemini and Groq</p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <div class="bg-card border border-border rounded-2xl p-6 md:p-8 card-glow relative overflow-hidden">
                <div class="text-center mb-5">
                  <p class="font-devanagari text-primary/60 text-xs mb-1">॥ जन्म विवरण ॥</p>
                  <h2 class="font-display text-sm tracking-[0.25em] uppercase text-muted-foreground">
                    Enter Your Birth Details
                  </h2>
                </div>
                <div id="ai-kundali-form">
                  <!-- Hydrated form goes here -->
                  <div class="min-h-[380px] animate-pulse bg-gray-100 rounded-xl"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>`
  );

  return {
    head: {
      title: 'Free AI Kundali Generator – Vedic Birth Chart | Naman Darshan',
      description: 'Generate your free Vedic Janma Kundali powered by AI. Get planetary positions, Vimshottari Dasha, Yoga analysis, Dosha status and a personalised AI Jyotishi reading.',
      canonical,
      keywords: 'kundali, janam kundali, vedic astrology, birth chart, jyotish, free kundali, AI kundali',
    },
    body,
  };
};
