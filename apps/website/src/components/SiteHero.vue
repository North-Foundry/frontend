<script setup lang="ts">
import { DitherUnderlay } from '@north-foundry/ui/dither-underlay';
import { onBeforeUnmount, onMounted, ref } from 'vue';

import { isChristmasSeason } from '../lib/christmas-season';
import { mountDitherShadow } from '../lib/dither-shadow';
import { useTypewriter } from '../lib/typewriter';

defineProps<{
  christmasTree: { animated: string; still: string; width: number; height: number };
}>();

/**
 * The homepage hero, ported from the MagicPath design (Project 7, "North Foundry — Homepage") and
 * set on the site's dark ground instead of the source's paper: the headline is live serif text,
 * and its extruded shadow is dithered onto a canvas behind it in a cool blue ramp.
 */
/**
 * What should exist, one word at a time. The first word is the one rendered on the server, shown
 * when motion is reduced and read out by screen readers.
 */
const TYPED_WORDS = ['tools', 'apps', 'services'] as const;

/** `null` marks the slot where the typewriter cycles through `TYPED_WORDS`. */
const lines = [
  { words: ['Some', null], classes: '' },
  { words: ['should', 'exist.'], classes: 'md:pl-[2.1em]' },
  {
    words: ['So', 'we', 'build', 'them.'],
    classes: `
      hero-closing-line

      md:pl-[0.9em]

      italic
      font-normal
    `,
  },
] as const;

/**
 * Darkest first: the shadow fades out into the night ground and brightens toward the letters.
 * The values are the `--nf-navy-800`, `--nf-navy-700`, `--nf-navy-500` and `--nf-blue-600`
 * primitives; the hero is always dark, so it does not follow the colour scheme.
 */
const SHADOW_PALETTE = ['#18222d', '#25384c', '#3b5d84', '#5b8fd6'] as const;

/**
 * The halo kept clear of the background field around the words, in the `--nf-graphite-950`
 * ground, so the dots never crowd the letters or their extruded shadow.
 */
const KNOCKOUT = { colour: '#0a0d11', radius: 64 } as const;

const { text: typed, caret } = useTypewriter(TYPED_WORDS);

const section = ref<HTMLElement | null>(null);
/** The canvases fade in once the display fonts are drawn, instead of popping in at hydration. */
const revealed = ref(false);
const canvas = ref<HTMLCanvasElement | null>(null);
const showChristmasTree = ref(false);
const HOUR_MS = 60 * 60 * 1000;

let unmount: (() => void) | null = null;
let seasonTimer: number | undefined;

/**
 * Rechecks at the next hour boundary, including Rome midnight in both standard and summer time.
 */
function syncChristmasSeason() {
  const now = new Date();
  showChristmasTree.value = isChristmasSeason(now);
  window.clearTimeout(seasonTimer);
  seasonTimer = window.setTimeout(syncChristmasSeason, HOUR_MS - now.getTime() % HOUR_MS);
}

onMounted(() => {
  syncChristmasSeason();
  document.addEventListener('visibilitychange', syncChristmasSeason);
  if (section.value && canvas.value) {
    document.fonts.ready.then(() => requestAnimationFrame(() => (revealed.value = true)));
    unmount = mountDitherShadow(section.value, canvas.value, SHADOW_PALETTE, { black: 0.04, gamma: 1.15 }, KNOCKOUT);
  }
});

onBeforeUnmount(() => {
  window.clearTimeout(seasonTimer);
  document.removeEventListener('visibilitychange', syncChristmasSeason);
  unmount?.();
});
</script>

<template>
  <!-- The section runs up under the fixed navbar, so the dither field shows through its glass. -->
  <section
    id="top"
    ref="section"
    aria-labelledby="nf-hero"
    class="relative -mt-16 overflow-hidden md:-mt-22"
  >
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 transition-opacity duration-700"
      :class="revealed ? 'opacity-100' : 'opacity-0'"
    >
      <!-- A quiet field of dots behind the headline, kept faint so the extruded shadow still leads. -->
      <DitherUnderlay
        position="top"
        animation="interference"
        :depth="1100"
        :pixel-size="2"
        :intensity="0.8"
        :duration="24"
        color="var(--nf-blue-600)"
        class="opacity-15 mask-[radial-gradient(ellipse_85%_90%_at_50%_20%,#000_35%,transparent_85%)]"
      />

      <canvas ref="canvas" class="absolute inset-0 h-full w-full [image-rendering:pixelated]"></canvas>
    </div>

    <div
      class="relative mx-auto w-full max-w-360 px-5 pt-32 pb-24 md:px-10 md:pt-46 md:pb-32 xl:px-16 xl:pt-50"
      :class="{ 'hero-seasonal': showChristmasTree }"
    >
      <h1
        id="nf-hero"
        class="hero-heading serif text-[clamp(36px,calc(15vw-6px),78px)] leading-[0.94] md:text-[clamp(52px,10.2vw,150px)] font-[480] tracking-[-0.035em] text-foreground"
        :class="{ 'lg:text-[clamp(52px,8.35vw,130px)]': showChristmasTree }"
      >
        <span v-for="(line, index) in lines" :key="index" class="block" :class="line.classes">
          <!-- One line, so the only space between words is the one rendered here. -->
          <template v-for="(word, position) in line.words" :key="position"
            ><span v-if="word !== null" data-shadow-word class="inline-block">{{ word }}</span
            ><template v-else
              ><span class="sr-only">{{ TYPED_WORDS[0] }}</span
              ><span aria-hidden="true" class="inline-block whitespace-nowrap"
                ><span data-shadow-word class="inline-block">{{ typed }}</span
                ><!-- Painted by the shadow canvas; this box only holds its place. --><span
                  :data-shadow-caret="caret ? 'on' : 'off'"
                  class="ml-[0.06em] inline-block h-[0.7em] w-[0.3em]"
                ></span></span></template
            >{{ position < line.words.length - 1 ? ' ' : '' }}</template
          >
        </span>
      </h1>

      <!-- Render in the browser so the seasonal artwork is requested only during the holiday. -->
      <picture v-if="showChristmasTree" class="hero-artwork pointer-events-none" aria-hidden="true">
        <source media="(prefers-reduced-motion: reduce)" :srcset="christmasTree.still" />
        <img
          :src="christmasTree.animated"
          :width="christmasTree.width"
          :height="christmasTree.height"
          alt=""
          draggable="false"
          decoding="async"
          class="w-full [image-rendering:pixelated]"
        />
      </picture>

      <div :class="showChristmasTree ? 'contents' : 'mt-20 grid grid-cols-1 gap-10 md:mt-28 md:grid-cols-12'">
        <a
          href="/#projects"
          class="hero-project group"
          :class="showChristmasTree ? 'justify-self-start lg:self-end' : 'self-end md:col-span-4 md:col-start-1'"
        >
          <span class="block text-[13px] tracking-[0.08em] text-faint-foreground uppercase">On the bench</span>
          <span class="mt-2 block text-[17px] leading-snug text-foreground">
            <span class="serif text-[22px] italic">Sandpost</span>{{ ' ' }}<span class="mono inline-block text-xs sm:text-sm">0.2.0-alpha.1</span>
            <span class="block text-muted-foreground">
              The first public alphas are out.
              <span class="inline-block text-signal transition-transform group-hover:translate-x-1">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  class="inline-block h-[0.8em] w-[0.8em] translate-y-px"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.4"
                >
                  <path d="M2 8h11M9 4l4 4-4 4" />
                </svg>
              </span>
            </span>
          </span>
        </a>

        <p
          class="hero-about text-[clamp(18px,1.45vw,21px)] leading-normal text-foreground"
          :class="{ 'md:col-span-5 md:col-start-8': !showChristmasTree }"
        >
          North Foundry is an independent software laboratory in Europe. We design, build and share
          software shaped by curiosity, engineering and real problems, and we keep looking after what
          we release.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-seasonal {
  display: grid;
  grid-template-areas:
    "heading heading"
    "project artwork"
    "about about";
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  align-items: center;
  column-gap: 1rem;
  row-gap: clamp(1.5rem, 5vw, 3rem);
}

.hero-heading {
  grid-area: heading;
  container-type: inline-size;
}

.hero-closing-line {
  /* Fit the complete phrase, including the desktop indent, within the headline column. */
  font-size: min(1em, 12.8cqi);
  white-space: nowrap;
}

.hero-artwork {
  grid-area: artwork;
  width: min(100%, 15rem);
  justify-self: end;
}

.hero-seasonal .hero-project {
  grid-area: project;
}

.hero-seasonal .hero-about {
  grid-area: about;
}

@media (width >= 64rem) {
  .hero-seasonal {
    grid-template-areas:
      "heading heading heading heading heading heading heading heading heading artwork artwork artwork"
      "project project project project . . . about about about about about";
    grid-template-columns: repeat(12, minmax(0, 1fr));
    column-gap: 2.5rem;
    row-gap: 7rem;
  }

  .hero-artwork {
    width: 100%;
  }
}
</style>
