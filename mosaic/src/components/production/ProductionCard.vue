<template>
  <div
    @click="!disabled && $emit('open')"
    :class="disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-blue-400 hover:shadow-md'"
    class="rounded-xl border border-gray-200 bg-white p-4 transition-[border-color,box-shadow] duration-100"
  >
    <div class="flex items-center gap-3">
      <span class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z" /><path d="M6 17h12" />
        </svg>
      </span>
      <div class="min-w-0">
        <h2 class="truncate text-base font-bold text-gray-900">{{ title }}</h2>
        <p class="text-xs text-gray-500">Production Unit</p>
      </div>
    </div>

    <div class="mt-4 grid grid-cols-3 gap-2">
      <div class="rounded-lg bg-blue-50 p-3 text-center">
        <div class="text-2xl font-extrabold tabular-nums text-blue-600">{{ activeOrders }}</div>
        <div class="mt-0.5 text-xs font-medium text-gray-600">Active</div>
      </div>
      <div class="rounded-lg bg-green-50 p-3 text-center">
        <div class="text-2xl font-extrabold tabular-nums text-green-600">{{ servedOrders }}</div>
        <div class="mt-0.5 text-xs font-medium text-gray-600">Served</div>
      </div>
      <div class="rounded-lg bg-gray-100 p-3 text-center">
        <div class="text-2xl font-extrabold tabular-nums text-gray-900">{{ totalOrders }}</div>
        <div class="mt-0.5 text-xs font-medium text-gray-600">Total</div>
      </div>
    </div>

    <p class="mt-4 text-xs font-medium text-gray-500">Click to view KOTs</p>
  </div>
</template>

<script>
export default {
  name: "ProductionCard",

  emits: ["open"],

  props: {
    title: {
      type: String,
      required: true,
    },

    activeOrders: {
      type: Number,
      default: 0,
    },

    servedOrders: {
      type: Number,
      default: 0,
    },

    totalOrders: {
      type: Number,
      default: 0,
    },

    disabled: {
      type: Boolean,
      default: false,
    },
  },
};
</script>
