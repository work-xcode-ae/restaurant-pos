<template>
  <header class="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-gray-200 bg-white pl-3 pr-4 shadow-sm">
    <div class="flex min-w-0 items-center gap-4">
      <router-link to="/" class="flex-shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
        <img
          v-if="branding.app_logo"
          :src="branding.app_logo"
          :alt="branding.app_name"
          class="h-10 w-auto max-w-[10rem] object-contain"
        />
        <span
          v-else
          class="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-lg font-bold text-white shadow-md"
        >{{ (branding.app_name || "K").charAt(0).toUpperCase() }}</span>
      </router-link>
      <div class="min-w-0">
        <p class="truncate text-base font-bold leading-tight text-gray-900">{{ $route.params.production || branding.app_name }}</p>
        <p class="truncate text-xs text-gray-500">{{ $route.params.production ? branding.app_name : "Kitchen" }}</p>
      </div>
      <div class="flex flex-shrink-0 items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-semibold tabular-nums text-gray-900">
        <svg class="h-4 w-4 text-blue-600" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
        </svg>
        {{ time }}
      </div>
    </div>
    <button
      type="button"
      class="flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      @click="reloadKOT"
    >
      <svg class="h-4 w-4 text-blue-600" aria-hidden="true" fill="none" viewBox="0 0 18 20">
        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 1v5h-5M2 19v-5h5m10-4a8 8 0 0 1-14.947 3.97M1 10a8 8 0 0 1 14.947-3.97" />
      </svg>
      Refresh
    </button>
  </header>
</template>

<script>
// import KOT from './kot.vue';

const clockTime = () => new Date().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });

export default {
  name: "Header",
  data() {
    return {
      branding: window.ury_branding || {},
      time: clockTime(),
    };
  },
  mounted() {
    this.clockTimer = setInterval(() => (this.time = clockTime()), 1000);
  },
  beforeUnmount() {
    clearInterval(this.clockTimer);
  },
  methods: {
    reloadKOT() {
      // KOT.methods.fetchKOT(this);
      window.location.reload();
    },
  },
};
</script>
