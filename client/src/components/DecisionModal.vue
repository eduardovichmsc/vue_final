<script setup>
import { computed, ref, watch } from 'vue'
import { useApplicationsStore } from '../store/applications.js'
import { useRequest } from '../composables/useRequest.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  application: { type: Object, default: null },
  status: { type: String, default: 'ACCEPTED' },
})
const emit = defineEmits(['update:open', 'decided'])

const applications = useApplicationsStore()
const response = ref('')
const isAccept = computed(() => props.status === 'ACCEPTED')

const TEMPLATES = {
  ACCEPTED: [
    {
      label: 'Invite to interview',
      text: 'Congratulations! We would like to invite you to an interview on [date] at [time], [address]. Please confirm by replying to [email].',
    },
    {
      label: 'Offer',
      text: 'Congratulations, you are accepted! The internship starts on [date]. We will send the details to your email.',
    },
  ],
  REJECTED: [
    {
      label: 'Polite rejection',
      text: 'Thank you for your interest! This time we chose another candidate. We encourage you to apply again next season.',
    },
    {
      label: 'Need more skills',
      text: 'Thank you for applying! For this role we need more practice with [skill]. Come back after a couple of pet projects.',
    },
  ],
}

const { loading, error, execute } = useRequest(() =>
  applications.setStatus(props.application.id, props.status, response.value),
)

watch(
  () => props.open,
  (open) => {
    if (open) {
      response.value =
        props.application?.status === props.status ? (props.application.response ?? '') : ''
      error.value = null
    }
  },
)

async function submit() {
  const updated = await execute()
  if (updated) {
    emit('decided', updated)
    emit('update:open', false)
  }
}
</script>

<template>
  <a-modal
    :open="open"
    :title="`${isAccept ? 'Accept' : 'Reject'} ${application?.student?.fullName ?? ''}`"
    :ok-text="isAccept ? 'Accept and notify' : 'Reject and notify'"
    :ok-button-props="{ danger: !isAccept }"
    :confirm-loading="loading"
    @ok="submit"
    @cancel="emit('update:open', false)"
  >
    <p class="mb-4 text-gray-500">
      The student gets a notification and sees your message next to the application.
      {{ isAccept ? 'Tell them what happens next.' : 'A short reason helps them improve.' }}
    </p>
    <a-alert v-if="error" type="error" :message="error" show-icon class="mb-4" />
    <div class="mb-2 flex flex-wrap items-center gap-2">
      <span class="text-xs text-gray-500">Templates:</span>
      <a-button
        v-for="t in TEMPLATES[status]"
        :key="t.label"
        size="small"
        @click="response = t.text"
      >
        {{ t.label }}
      </a-button>
    </div>
    <a-textarea
      v-model:value="response"
      :rows="5"
      :maxlength="1000"
      :placeholder="
        isAccept
          ? 'Next steps: interview time, place, contacts (optional)'
          : 'Reason or advice (optional)'
      "
    />
    <div class="mt-1 mb-2 text-right text-xs text-gray-400">{{ response.length }} / 1000</div>
  </a-modal>
</template>
