<template>
  <a-result
    status="404"
    title="Page not found"
    sub-title="The page you are looking for does not exist."
  >
    <template #extra>
      <router-link :to="{ name: 'home' }"
        ><a-button type="primary">Back home</a-button></router-link
      >
    </template>
  </a-result>
</template>
