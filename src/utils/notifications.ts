import { ref } from 'vue'

export type ToastVariant = 'info' | 'success' | 'warning' | 'danger'

export interface ToastMessage {
  id: number
  title?: string
  message: string
  variant: ToastVariant
}

const toasts = ref<ToastMessage[]>([])
let nextToastId = 1

export function useNotifications() {
  function pushToast(input: Omit<ToastMessage, 'id'>): number {
    const id = nextToastId++
    toasts.value.push({ ...input, id })
    return id
  }

  function removeToast(id: number): void {
    toasts.value = toasts.value.filter((item) => item.id !== id)
  }

  return {
    toasts,
    pushToast,
    removeToast,
  }
}
