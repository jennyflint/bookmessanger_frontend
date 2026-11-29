<template>
  <button
    type="button"
    class="group relative flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 rounded-full text-[12px] text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm hover:shadow-md hover:-translate-y-px active:translate-y-0 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
    aria-haspopup="dialog"
    :title="$t('beta.button_hint')">
    <span class="uppercase tracking-wide">Beta</span>
    <span class="border-l border-white/40 pl-1.5">
      {{ $t('beta.button_label') }}
    </span>
    <svg
      class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="3"
        d="M9 5l7 7-7 7" />
    </svg>
    <!-- Pulsing dot that draws the eye to the button -->
    <span class="absolute -top-0.5 -right-0.5 flex w-2.5 h-2.5" aria-hidden="true">
      <span class="absolute inline-flex w-full h-full rounded-full bg-[#ff6b6b] opacity-75 animate-ping motion-reduce:animate-none" />
      <span class="relative inline-flex w-2.5 h-2.5 rounded-full bg-[#ff6b6b]" />
    </span>
  </button>
</template>
