<script setup>
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const { students, total, average, passedCount, failedCount, loading,loaded, bestStudent } =
  storeToRefs(store)
</script>

<template>
  <q-page padding>
    <q-spinner v-if="loading" color="primary" size="40px" />
    <div v-else-if="!loaded">Данные ещё не загружены.</div>
    <div v-else>
      <h4 class="q-mt-none">Управление студентами</h4>

        <q-card flat bordered class="q-mb-md">
          <q-card-section>
            <div>Всего студентов: {{ total }}</div>
            <div>Средний балл: {{ average }}</div>
            <div>Сдали: {{ passedCount }}</div>
            <div>Не сдали: {{ failedCount }}</div>

            <!-- Лучший студент -->
            <div class="q-mt-sm">
              <span class="text-weight-bold">Лучший студент: </span>
              <span v-if="bestStudent">
                {{ bestStudent.name }} (оценка {{ bestStudent.grade }})
              </span>
              <span v-else class="text-grey">нет данных</span>
            </div>
          </q-card-section>
        </q-card>

        <q-list bordered separator>
          <q-item
            v-for="student in students"
            :key="student.id"
            clickable
            :to="{ name: 'student', params: { id: student.id } }"
          >
            <q-item-section>{{ student.name }}</q-item-section>
            <q-item-section side>{{ student.grade }}</q-item-section>
          </q-item>
        </q-list>

        <q-btn class="q-mt-md" color="primary" label="К таблице" :to="{ name: 'students' }" />
    </div>

    
  </q-page>
</template>