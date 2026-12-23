import { ref, watch } from 'vue'
 
export function useLocalStorage(key, defaultValue) {
  const data = ref(defaultValue)
 
  try {
    const saved = localStorage.getItem(key)
    if (saved !== null) {
      data.value = JSON.parse(saved)
    }
  } catch (e) {
    console.warn('Не удалось прочитать', key, e)
  }
 
  watch(
    data,
    (value) => localStorage.setItem(key, JSON.stringify(value)),
    { deep: true }
  )
 
  return data
}
