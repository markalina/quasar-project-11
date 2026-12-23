<script setup>
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '../stores/students'
import { useQuasar } from 'quasar'
import { PASS_GRADE } from '../constants'

import StudentDialog from '../components/StudentDialog.vue'
const $q = useQuasar()
const store = useStudentsStore()
const { students, average, loading, saving, busy, loaded } = storeToRefs(store)
const columns = [
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
  { name: 'group', label: 'Группа', field: 'group', align: 'left', sortable: true },
  { name: 'grade', label: 'Оценка', field: 'grade', sortable: true },
  { name: 'status', label: 'Статус', align: 'center',
    field: row => row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал' },
  { name: 'enrollmentStatus', label: 'Статус обучения', field: 'status', align: 'center' },
  { name: 'actions', label: 'Действия', field: 'actions' },
]
const filter = ref('')
const selected = ref([])
const pagination = ref({ sortBy: 'name', descending: false, page: 1, rowsPerPage: 5 })
const dialogOpen = ref(false)
const editing = ref(null)
function openAdd() {
  editing.value = null
  dialogOpen.value = true
}
function openEdit(row) {
  editing.value = row
  dialogOpen.value = true
}
async function onSave(data) {
  const ok = editing.value
    ? await store.updateStudent(editing.value.id, data)
    : await store.addStudent(data)
  if (!ok) {
    $q.notify({ type: 'negative', message: store.error || 'Повторите позже' })
    return
  }
  selected.value = []
  dialogOpen.value = false
  $q.notify({ type: 'positive', message: 'Данные сохранены' })
}
function confirmDelete(row) {
  confirmIds([row.id])
}
function confirmDeleteSelected() {
  confirmIds(selected.value.map(s => s.id))
}
function confirmIds(ids) {
  $q.dialog({
    title: 'Удаление', message: `Удалить студентов (${ids.length})?`,
    cancel: 'Отмена', ok: { label: 'Удалить', color: 'negative' },
    persistent: true
  }).onOk(async () => {
    const ok = await store.removeStudents(ids)
    selected.value = []
    $q.notify({
      type: ok ? 'positive' : 'negative',
      message: ok ? 'Удалено' : store.error || 'Повторите позже'
    })
  })
}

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
</script>
<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="text-h5">Студенты</div>
      <q-space />
      <q-badge color="primary">Средний балл: {{ average }}</q-badge>
    </div>

    <!-- Десктоп: таблица -->
    <q-table
      v-if="$q.screen.gt.sm"
      title="Список студентов"
      :rows="students"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]"
      selection="multiple"
      v-model:selected="selected"
      :loading="loading"
      flat
      bordered
      :no-data-label="loaded ? 'Студентов нет' : 'Данные не загружены'"
    >
      <template #top-right>
        <q-btn flat icon="refresh" aria-label="Обновить" :disable="busy"
          @click="selected = []; store.loadStudents()" />
        <q-btn v-if="selected.length" flat color="negative" icon="delete"
          :label="`Удалить (${selected.length})`" :disable="busy || !loaded"
          @click="confirmDeleteSelected" />
        <q-input v-model="filter" dense outlined debounce="300"
          placeholder="Поиск" class="q-mr-sm" />
        <q-btn color="primary" icon="add" label="Добавить"
          :disable="busy || !loaded" @click="openAdd" />
      </template>

      <template #body-cell-grade="props">
        <q-td :props="props">
          <q-badge :label="props.row.grade"
            :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'" />
        </q-td>
      </template>

      <template #body-cell-enrollmentStatus="props">
        <q-td :props="props">
          <q-badge :color="enrollmentColor(props.row.status)">
            {{ enrollmentLabel(props.row.status) }}
          </q-badge>
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn flat round dense icon="visibility" aria-label="Подробнее"
            :to="{ name: 'student', params: { id: props.row.id } }" />
          <q-btn flat round dense icon="edit" color="primary"
            aria-label="Редактировать" :disable="busy || !loaded"
            @click="openEdit(props.row)" />
          <q-btn flat round dense icon="delete" color="negative"
            aria-label="Удалить" :disable="busy || !loaded"
            @click="confirmDelete(props.row)" />
        </q-td>
      </template>
    </q-table>

    <!-- Планшет: карточки (sm) -->
    <div v-else-if="!$q.screen.xs" class="q-gutter-sm">
      <q-card v-for="s in students" :key="s.id" flat bordered>
        <q-card-section>
          <div class="text-subtitle1">{{ s.name }}</div>
          <div class="text-caption text-grey">{{ s.group }} · {{ s.status }}</div>
          <div class="q-mt-xs">
            <q-badge :color="s.grade >= PASS_GRADE ? 'positive' : 'negative'">
              {{ s.grade }}
            </q-badge>
          </div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat dense icon="visibility"
            :to="{ name: 'student', params: { id: s.id } }" />
          <q-btn flat dense icon="edit" color="primary"
            :disable="busy || !loaded" @click="openEdit(s)" />
          <q-btn flat dense icon="delete" color="negative"
            :disable="busy || !loaded" @click="confirmDelete(s)" />
        </q-card-actions>
      </q-card>
    </div>

    <!-- Очень узкий экран (xs): компактный список -->
    <q-list v-else bordered separator>
      <q-item
        v-for="s in students"
        :key="s.id"
        clickable
        :to="{ name: 'student', params: { id: s.id } }"
      >
        <q-item-section>
          <q-item-label>{{ s.name }}</q-item-label>
          <q-item-label caption>{{ s.group }}</q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-badge :color="s.grade >= PASS_GRADE ? 'positive' : 'negative'">
            {{ s.grade }}
          </q-badge>
        </q-item-section>
      </q-item>
    </q-list>

    <StudentDialog v-model="dialogOpen" :student="editing"
      :saving="saving" @save="onSave" />
  </q-page>
</template>
