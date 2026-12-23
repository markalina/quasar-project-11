<script setup>
import { reactive, watch, ref } from 'vue'
 
const show = defineModel({ type: Boolean, default: false })
 
const props = defineProps({
  student: { type: Object, default: null },
  saving: { type: Boolean, default: false }
})

const groupOptions = [
  {label:"ИВТ-101", value: "ИВТ-101"},
  {label:"ИВТ-102", value: "ИВТ-102"},
  {label:"ПИ-201", value: "ПИ-201"},
];



const emit = defineEmits(['save']);
 
const form = reactive({ 
  name: '', 
  grade: '',
  group: '',
  enrollmentData: '',
  status: 'active',
  expelledReason: '',
  leaveEndDate: '',
})

const step = ref(1)

const expelledReasonRules = [
  (val) => {
    if (form.status !== "expelled") return true;
    return (val && val.trim().length > 0) || "Укажите причину отчисления";
  },
];
 
// при каждом открытии окна заполняем форму
watch(
  () => props.student,
  (student) => {
    Object.assign(form,{
      name: student?.name??"",
      grade: student?.grade??"",
      group: student?.group??"",
      enrollmentData: student?.enrollmentData??"",
      status: student?.status??"active",
      expelledReason: student?.expelledReason??"",
      leaveEndDate: student?.leaveEndDate ?? '',
    }); step.value = 1
  },
  { immediate: true },  
);
 
const nameRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа'
]
 
const gradeRules = [
  (val) => (val !== '' && val !== null) || 'Введите оценку',
  (val) => (Number(val) >= 0 && Number(val) <= 100) || 'Оценка от 0 до 100'
]

const groupRules = [(val) => !!val || 'Выберите группу']
const enrollmentRules = [(val) => !!val || 'Укажите дату']

 
function onSubmit() {
  if (props.saving) return
  emit('save', {
    name: form.name.trim(),
    grade: Number(form.grade),
    group: form.group,
    enrollmentData: form.enrollmentData,
    status: form.status,
    expelledReason: form.expelledReason,
    leaveEndDate: form.status === 'leave' ? form.leaveEndDate : '',
  })
  // show.value = false больше не вызываем
}

const leaveEndDateRules = [
  (val) => {
    if (form.status !== 'leave') return true
    return (val && val.trim().length > 0) || 'Укажите дату окончания отпуска'
  },
]
</script>
 
<template>
  <q-dialog v-model="show" persistent>
    <q-card style="min-width: 340px">
      <q-card-section>
        <div class="text-h6">
          {{ student ? 'Редактирование' : 'Новый студент' }}
        </div>
      </q-card-section>
      
      <q-stepper v-model="step" vertical animated flat>
        <q-step :name="1" title="Личные данные" icon="person" :done="step > 1">
          <q-input
            v-model="form.name"
            label="Имя"
            outlined
            autofocus
            :rules="nameRules"
          />

          <q-input
            v-model="form.grade"
            label="Оценка (0-100)"
            type="number"
            outlined
            :rules="gradeRules"
          />

          <q-stepper-navigation>
            <q-btn color="primary" label="Далее" @click="step = 2" />
          </q-stepper-navigation>
        </q-step>

        <q-step :name="2" title="Учебные данные" icon="school" :done="step > 2">
          <q-select
            v-model="form.group"
            :options="groupOptions"
            label="Группа *"
            emit-value
            map-options
            :rules="[(val) => !!val || 'Выберите группа']"
          />

          <q-input
            v-model="form.enrollmentData"
            label="Дата поступления *"
            :rules="[(val) => !!val || 'Укажите дату']"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer" >
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="form.enrollmentData" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Закрыть" color="primary" flat/>
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>

          <q-option-group 
            v-model="form.status"
            :options="[
              { label:'Активен', value: 'active' },
              { label:'Академический отпуск', value: 'leave' },
              { label:'Отчислен', value: 'expelled' },
            ]"
            color="primary"
            inline
          />
          
          <q-input
            v-if="form.status === 'leave'"
            v-model="form.leaveEndDate"
            label="Дата окончания отпуска *"
            outlined
            :rules="leaveEndDateRules"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="form.leaveEndDate" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Закрыть" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>

          <q-input 
            v-if="form.status === 'expelled'"
            v-model="form.expelledReason"
            label="Причина отчисления *"
            :rules="expelledReasonRules"
          />

          <q-stepper-navigation>
            <q-btn flat label="Назад" class="q-mr-sm" @click="step = 1" />
            <q-btn color="primary" label="Далее" @click="step = 3" />
          </q-stepper-navigation>
        </q-step>

        <q-step :name="3" title="Подтверждение" icon="check">
          <div class="column q-gutter-y-sm">
            <div><strong>Имя:</strong> {{ form.name }}</div>
            <div><strong>Оценка:</strong> {{ form.grade }}</div>
            <div><strong>Группа:</strong> {{ form.group || '—' }}</div>
            <div><strong>Дата поступления:</strong> {{ form.enrollmentData || '—' }}</div>
            <div><strong>Статус:</strong> {{ form.status }}</div>
            <div v-if="form.status === 'leave'">
              <strong>Отпуск до:</strong> {{ form.leaveEndDate }}
            </div>
            <div v-if="form.status === 'expelled'">
              <strong>Причина отчисления:</strong> {{ form.expelledReason }}
            </div>
          </div>
          <q-stepper-navigation>
            <q-btn flat label="Назад" class="q-mr-sm" @click="step = 2" />
            <q-btn
              color="positive"
              label="Сохранить"
              :loading="saving"
              :disable="saving"
              @click="onSubmit"
            />
            <q-btn flat label="Отмена" v-close-popup class="q-ml-sm" :disable="saving" />
          </q-stepper-navigation>
        </q-step>
      </q-stepper>
      
    </q-card>
  </q-dialog>
</template>
