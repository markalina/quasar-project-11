<script setup>
  import { ref, computed, onMounted, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useStudentsStore } from '../stores/students'
  import { PASS_GRADE } from '../constants'

  const route = useRoute()
  const router = useRouter()
  const store = useStudentsStore()

  const studentId = computed(() => Number(route.params.id))

  const student = computed(() =>
    store.students.find(s => s.id === studentId.value) || null)

  function raise() {
    store.raiseGrade(studentId.value)
  }

  const tab = ref('info')

  const history = [
    { date: '2024-09-01', text: 'Студент зачислен' },
    { date: '2024-12-15', text: 'Изменена оценка' },
    { date: '2025-01-10', text: 'Изменён статус обучения' },
  ]

  function enrollmentLabel(status){
  return {
    active: "Активен",
    leave: "Академический отпуск",
    expelled: "Отчислен",
  }[status];
}
function enrollmentColor(status){
  return {
    active: "positive",
    leave: "warning",
    expelled: "negative",
  }[status];
}

onMounted(() => {
  const q = route.query.tab
  if (q === 'info' || q === 'history') {
    tab.value = q
  }
})

watch(tab, (value) => {
  router.replace({ query: { ...route.query, tab: value } })
})
</script>
<template>
  <q-page padding>
    <q-btn flat icon="arrow_back" label="Назад к списку"
      :to="{ name: 'students' }" class="q-mb-md" />
    <q-spinner v-if="store.loading" color="primary" size="40px" />
    <div v-else-if="!store.loaded">Данные ещё не загружены.</div>
    <q-card v-else-if="student" flat bordered class="full-width">
      <q-tabs v-model="tab" class="text-primary" align="left">
        <q-tab name="info" label="Информация" />
        <q-tab name="history" label="История изменений" />
      </q-tabs>
      <q-separator />

      <q-tab-panels v-model="tab" animated>
        <q-tab-panel name="info">
          <div class="column items-start q-gutter-y-md">
            <div class="text-h5">{{ student.name }}</div>
            <p>ID: {{ student.id }}</p>
            <p>Оценка: {{ student.grade }}</p>
            <div class="flex column items-start q-gutter-y-md">
              <q-badge :color="student.grade >= PASS_GRADE ? 'positive' : 'negative'">
                {{ student.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал' }}
              </q-badge>

              <div class="text-subtitle1">Группа: {{ student.group }}</div>
              <div class="text-subtitle1">Дата поступления: {{ student.enrollmentData }}</div>
              <q-badge :color="enrollmentColor(student.status)">
                {{ enrollmentLabel(student.status) }}
              </q-badge>
              <div v-if="student.status === 'leave'" class="text-caption">
                Отпуск до: {{ student.leaveEndDate }}
              </div>
              <div v-if="student.status === 'expelled'" class="text-caption text-negative">
                Причина отчисления: {{ student.expelledReason }}
              </div>
              <q-btn
                class="q-mt-md"
                color="primary"
                icon="trending_up"
                label="Повысить оценку на 5"
                :disable="student.grade >= 100 || store.busy"
                @click="raise"
              />
            </div>
          </div>
        </q-tab-panel>

        <q-tab-panel name="history">
          <q-list bordered separator>
            <q-item v-for="(h, i) in history" :key="i">
              <q-item-section avatar>
                <q-icon name="history" color="grey-7" />
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ h.text }}</q-item-label>
                <q-item-label caption>{{ h.date }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>
    <q-banner v-else class="bg-negative text-white">
      Студент с ID {{ route.params.id }} не найден.
    </q-banner>
  </q-page>
</template>
