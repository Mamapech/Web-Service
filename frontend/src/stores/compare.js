import { defineStore } from "pinia"
import { ref, watch } from "vue"

const storageKey = "pws_compare"
export const MAX_COMPARE = 3

export const useCompareStore = defineStore("compare", () => {
  const ids = ref(JSON.parse(localStorage.getItem(storageKey) || "[]"))
  watch(ids, (value) => localStorage.setItem(storageKey, JSON.stringify(value)), { deep: true })

  const has = (id) => ids.value.includes(id)

  function toggle(id) {
    if (has(id)) {
      ids.value = ids.value.filter((x) => x !== id)
      return true
    }
    if (ids.value.length >= MAX_COMPARE) return false
    ids.value.push(id)
    return true
  }

  function remove(id) {
    ids.value = ids.value.filter((x) => x !== id)
  }

  function clear() {
    ids.value = []
  }

  return { ids, has, toggle, remove, clear }
})
