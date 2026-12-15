<script setup>
import { useOptions } from '../composables/useOptions.js'

const props = defineProps({
  filters: { type: Object, required: true },
  activeCount: { type: Number, default: 0 },
})
const emit = defineEmits(['update:filters', 'reset'])

const { FORMATS, FIELDS, CITIES, SORTS } = useOptions()

function update(key, value) {
  emit('update:filters', { ...props.filters, [key]: value, page: 1 })
}
</script>

<template>
  <div class="rounded-xl bg-white p-4 shadow-sm">
    <a-input-search
      :value="filters.search"
      placeholder="Search by title, description or company"
      allow-clear
      size="large"
      @update:value="update('search', $event)"
    />

    <div class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <a-select
        :value="filters.city || undefined"
        :options="CITIES"
        placeholder="City"
        allow-clear
        @update:value="update('city', $event ?? '')"
      />
      <a-select
        :value="filters.format || undefined"
        :options="FORMATS"
        placeholder="Format"
        allow-clear
        @update:value="update('format', $event ?? '')"
      />
      <a-select
        :value="filters.field || undefined"
        :options="FIELDS"
        placeholder="Field"
        allow-clear
        @update:value="update('field', $event ?? '')"
      />
      <a-select
        :value="filters.paid === '' ? undefined : filters.paid"
        placeholder="Payment"
        allow-clear
        :options="[
          { value: true, label: 'Paid' },
          { value: false, label: 'Unpaid' },
        ]"
        @update:value="update('paid', $event ?? '')"
      />
      <a-select :value="filters.sort" :options="SORTS" @update:value="update('sort', $event)" />
    </div>

    <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
      <a-checkbox :checked="filters.onlyOpen" @update:checked="update('onlyOpen', $event)">
        Only open internships
      </a-checkbox>
      <a-button v-if="activeCount > 0" type="link" @click="emit('reset')">
        Reset filters ({{ activeCount }})
      </a-button>
    </div>
  </div>
</template>
