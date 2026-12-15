<script setup>
import UserAvatar from './UserAvatar.vue'
import { computed } from 'vue'
import dayjs from 'dayjs'
import StatusTag from './StatusTag.vue'
import { useOptions } from '../composables/useOptions.js'

const props = defineProps({
  internship: { type: Object, required: true },
  showFavorite: { type: Boolean, default: false },
})
const emit = defineEmits(['favorite', 'open'])

const { formatLabel, formatSalary } = useOptions()

const deadline = computed(() => dayjs(props.internship.deadline).format('D MMM YYYY'))
</script>

<template>
  <a-card
    hoverable
    class="h-full"
    :body-style="{ height: '100%' }"
    @click="emit('open', internship.id)"
  >
    <div class="flex h-full flex-col gap-3">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0 flex-1">
          <h3 class="truncate text-base font-semibold text-gray-900" :title="internship.title">
            {{ internship.title }}
          </h3>
          <router-link
            :to="{ name: 'company', params: { id: internship.company.id } }"
            class="text-sm text-gray-500 hover:text-blue-600"
            @click.stop
          >
            {{ internship.company.name }}
          </router-link>
        </div>
        <a-button
          v-if="showFavorite"
          type="text"
          shape="circle"
          :aria-label="internship.favorite ? 'Remove from favorites' : 'Add to favorites'"
          @click.stop="emit('favorite', internship)"
        >
          <StarFilled v-if="internship.favorite" class="text-amber-400" />
          <StarOutlined v-else />
        </a-button>
      </div>

      <div class="flex flex-wrap gap-1">
        <a-tag>{{ internship.city }}</a-tag>
        <a-tag>{{ formatLabel(internship.format) }}</a-tag>
        <a-tag color="blue">{{ internship.field }}</a-tag>
      </div>

      <div class="font-medium" :class="internship.paid ? 'text-green-700' : 'text-gray-500'">
        {{ formatSalary(internship) }}
      </div>

      <div class="mt-auto flex items-center justify-between text-sm text-gray-500">
        <span>
          <CalendarOutlined /> {{ deadline }}
          <span v-if="internship.closingSoon" class="text-orange-500"
            >· {{ internship.daysLeft }}d left</span
          >
        </span>
        <StatusTag :status="internship.isExpired ? 'CLOSED' : 'OPEN'" />
      </div>

      <div
        v-if="$slots.actions"
        class="flex flex-wrap gap-2 border-t border-gray-100 pt-3"
        @click.stop
      >
        <slot name="actions" :internship="internship" />
      </div>
    </div>
  </a-card>
</template>
