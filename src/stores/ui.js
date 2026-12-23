import { defineStore } from 'pinia'
import { useLocalStorage } from '@/composables/useLocalStorage'
import { Dark } from 'quasar'

export const useUiStore = defineStore('ui', () => {
  const themeMode = useLocalStorage('theme-mode', 'light')

  function applyDarkMode() {
    if (themeMode.value === 'auto') {
      Dark.set('auto')
    } else if (themeMode.value === 'dark') {
      Dark.set(true)
    } else {
      Dark.set(false)
    }
  }

  function setTheme(mode) {
    themeMode.value = mode
    applyDarkMode()
  }

  function toggleDarkMode() {
    const isDark = themeMode.value === 'dark' || (themeMode.value === 'auto' && Dark.isActive)
    themeMode.value = isDark ? 'light' : 'dark'
    applyDarkMode()
  }

  return { themeMode, applyDarkMode, setTheme, toggleDarkMode }
})