<template>
  <div class="toast-container">
    <div
      v-for="t in toasts"
      :key="t.id"
      class="toast"
      :class="t.type"
      @click="remove(t.id)"
    >
      <span :style="t.type === 'success' ? 'color:var(--green)' : t.type === 'error' ? 'color:var(--red)' : 'color:var(--cyan)'">
        {{ t.icon }}
      </span>
      {{ t.message }}
    </div>
  </div>
</template>

<script setup lang="ts">
const { toasts, remove } = useToast()
</script>
