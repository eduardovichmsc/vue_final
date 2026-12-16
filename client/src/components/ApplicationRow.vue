<script setup>
import { computed, ref } from 'vue'
import dayjs from 'dayjs'
import StatusTag from './StatusTag.vue'
import ConfirmAction from './ConfirmAction.vue'
import UserAvatar from './UserAvatar.vue'

const props = defineProps({
  application: { type: Object, required: true },
  mode: { type: String, default: 'student' },
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['withdraw', 'change-status'])

const expanded = ref(false)
const sentAt = computed(() => dayjs(props.application.createdAt).format('D MMM YYYY'))
const decidedAt = computed(
  () => props.application.decidedAt && dayjs(props.application.decidedAt).format('D MMM YYYY'),
)
const isPending = computed(() => props.application.status === 'PENDING')
const student = computed(() => props.application.student)
</script>

<template>
  <div class="rounded-xl bg-white p-5 shadow-sm">
    <div class="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
      <div class="min-w-0">
        <template v-if="mode === 'student'">
          <router-link
            :to="{ name: 'internship', params: { id: application.internship.id } }"
            class="text-base font-semibold text-gray-900 hover:text-blue-600"
          >
            {{ application.internship.title }}
          </router-link>
          <div class="text-sm text-gray-500">
            {{ application.internship.company.name }} · sent {{ sentAt }}
          </div>
        </template>
        <div v-else class="flex items-center gap-3">
          <UserAvatar :src="student.avatarUrl" :name="student.fullName" :size="44" />
          <div class="min-w-0">
            <div class="text-base font-semibold text-gray-900">{{ student.fullName }}</div>
            <div class="text-sm text-gray-500">
              {{ student.studentProfile?.university }}, course
              {{ student.studentProfile?.course }} · {{ student.email }} · sent {{ sentAt }}
            </div>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <StatusTag :status="application.status" :label="application.statusLabel" />
        <slot name="extra" />

        <ConfirmAction
          v-if="mode === 'student' && isPending"
          title="Withdraw this application?"
          ok-text="Withdraw"
          @confirm="emit('withdraw', application.id)"
        >
          <a-button size="small" danger :loading="busy">Withdraw</a-button>
        </ConfirmAction>

        <template v-if="mode === 'employer'">
          <a-button
            size="small"
            type="primary"
            :disabled="application.status === 'ACCEPTED'"
            :loading="busy"
            @click="emit('change-status', { id: application.id, status: 'ACCEPTED' })"
          >
            Accept
          </a-button>
          <a-button
            size="small"
            danger
            :disabled="application.status === 'REJECTED'"
            :loading="busy"
            @click="emit('change-status', { id: application.id, status: 'REJECTED' })"
          >
            Reject
          </a-button>
        </template>
      </div>
    </div>

    <p class="mt-3 whitespace-pre-line text-gray-700">{{ application.message }}</p>

    <div
      v-if="application.response"
      class="mt-3 rounded-lg border-l-4 p-3"
      :class="
        application.status === 'ACCEPTED'
          ? 'border-green-500 bg-green-50'
          : 'border-red-400 bg-red-50'
      "
    >
      <div class="mb-1 text-xs font-medium text-gray-500">
        {{
          mode === 'student'
            ? `Response from ${application.internship.company.name}`
            : 'Your message to the student'
        }}
        <span v-if="decidedAt"> · {{ decidedAt }}</span>
      </div>
      <p class="whitespace-pre-line text-gray-800">{{ application.response }}</p>
    </div>

    <template v-if="mode === 'employer' && student.studentProfile">
      <a-button type="link" class="px-0" @click="expanded = !expanded">
        {{ expanded ? 'Hide profile' : 'Show full profile' }}
      </a-button>
      <a-descriptions v-if="expanded" :column="{ xs: 1, md: 2 }" size="small" bordered class="mt-2">
        <a-descriptions-item label="Specialty">{{
          student.studentProfile.specialty
        }}</a-descriptions-item>
        <a-descriptions-item label="Course">{{
          student.studentProfile.course
        }}</a-descriptions-item>
        <a-descriptions-item label="Skills" :span="2">
          <a-tag v-for="skill in student.studentProfile.skills" :key="skill">{{ skill }}</a-tag>
          <span v-if="!student.studentProfile.skills.length" class="text-gray-400">—</span>
        </a-descriptions-item>
        <a-descriptions-item label="About" :span="2">{{
          student.studentProfile.about || '—'
        }}</a-descriptions-item>
        <a-descriptions-item v-if="student.studentProfile.phone" label="Phone">
          {{ student.studentProfile.phone }}
        </a-descriptions-item>
        <a-descriptions-item v-if="student.studentProfile.githubUrl" label="GitHub">
          <a :href="student.studentProfile.githubUrl" target="_blank" rel="noopener">{{
            student.studentProfile.githubUrl
          }}</a>
        </a-descriptions-item>
      </a-descriptions>
    </template>
  </div>
</template>
