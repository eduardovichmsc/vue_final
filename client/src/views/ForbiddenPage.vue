<template>
  <a-result
    status="403"
    title="Access denied"
    sub-title="You do not have permission to open this page."
  >
    <template #extra>
      <router-link :to="{ name: 'home' }"
        ><a-button type="primary">Back home</a-button></router-link
      >
    </template>
  </a-result>
</template>
