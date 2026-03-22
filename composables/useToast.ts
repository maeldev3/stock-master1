// composables/useToast.ts
interface Toast {
  id: number
  message: string
  type: 'success' | 'error' | 'info'
  icon: string
}

const toasts = ref<Toast[]>([])
let nextId = 0

export function useToast() {
  function add(message: string, type: 'success' | 'error' | 'info' = 'success') {
    const icons = { success: '✓', error: '✕', info: 'ℹ' }
    const id = ++nextId
    toasts.value.push({ id, message, type, icon: icons[type] })
    setTimeout(() => remove(id), 3500)
  }

  function remove(id: number) {
    const idx = toasts.value.findIndex(t => t.id === id)
    if (idx !== -1) toasts.value.splice(idx, 1)
  }

  return { toasts: readonly(toasts), add, remove }
}
