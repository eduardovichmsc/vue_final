<script setup>
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-gray-200 bg-white">
    <div class="mx-auto flex justify-end max-w-6xl gap-1 px-4 py-6 text-sm text-gray-500">
      <span>© {{ year }}</span>
    </div>
  </footer>
</template>
