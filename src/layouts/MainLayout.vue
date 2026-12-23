<script setup>
import { ref } from 'vue'
import { onMounted } from 'vue'
import { useStudentsStore } from '../stores/students'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useUiStore } from '@/stores/ui'


const uiStore = useUiStore()
function toggleDark() { uiStore.toggleDarkMode() }
function setTheme(mode) { uiStore.setTheme(mode) }

const $q = useQuasar()

const store = useStudentsStore()
onMounted(() => store.loadStudents())

 
const leftDrawerOpen = ref(false)
 
function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}
 
const links = [
  { title: 'Главная', icon: 'school', to: '/' },
  { title: 'О проекте', icon: 'info', to: '/about' },
  { title: 'Студенты', icon: 'info', to: '/students' },
]

const auth = useAuthStore()
const router = useRouter()

function onLogout() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>
 
<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Меню"
          @click="toggleLeftDrawer"
        />
        <q-toolbar-title>Student Management</q-toolbar-title>

        <q-btn flat round :icon="$q.dark.isActive ? 'light_mode' : 'dark_mode'" @click="toggleDark" />

        <q-btn flat round icon="settings_brightness">
          <q-menu>
            <q-list>
              <q-item clickable @click="setTheme('light')">
                <q-item-section avatar><q-icon name="light_mode" /></q-item-section>
                <q-item-section>Светлая</q-item-section>
              </q-item>
              <q-item clickable @click="setTheme('dark')">
                <q-item-section avatar><q-icon name="dark_mode" /></q-item-section>
                <q-item-section>Тёмная</q-item-section>
              </q-item>
              <q-item clickable @click="setTheme('auto')">
                <q-item-section avatar><q-icon name="brightness_auto" /></q-item-section>
                <q-item-section>Системная (auto)</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>

        <q-btn v-if="auth.isAuthenticated" flat icon="person" :label="auth.user?.name || 'Пользователь'" />
        <q-btn 
          v-if="auth.isAuthenticated"
          flat
          label="Выйти"
          @click="onLogout"
        />
      </q-toolbar>
    </q-header>
 
    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item-label header>Меню</q-item-label>
 
        <q-item
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          exact
          clickable
        >
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>
          <q-item-section>{{ link.title }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>
 
    <q-page-container>
      <q-banner v-if="store.error" class="bg-negative text-white">
        {{ store.error }}
        <template #action>
          <q-btn flat label="Обновить данные" :disable="store.busy"
            @click="store.loadStudents()" />
        </template>
      </q-banner>

      <router-view />
    </q-page-container>
  </q-layout>
</template>
