# Архитектура Student Management System

## Стек
Vue 3 (`<script setup>`), Quasar, Pinia, Vue Router (hash), Axios + JSON Server, localStorage (вход и тема).

## Схема
Компоненты (Vue) → Pinia store → API-модуль (Axios) → JSON Server.
Компоненты не обращаются к API напрямую — только через `store.*`.

## Компоненты
- **MainLayout** — макет: шапка, меню, тема, баннер ошибки; `onMounted → loadStudents()`.
- **IndexPage** — дашборд: статистика + список.
- **StudentsPage** — таблица/карточки/список, поиск, сортировка, пагинация, CRUD.
- **StudentPage** — детали: `q-tabs`, статус, повышение оценки.
- **LoginPage** — вход, блокировка после 3 неудач.
- **StudentDialog** — форма в `q-dialog` (`q-stepper`), валидация, `emit('save')`.
- **AboutPage**, **ErrorNotFound** — о проекте, 404.

## Store (Pinia, Setup Store)
- **students.js** — state: `students`, `loading`, `saving`, `loaded`, `error`; getters: `total`, `average`, `passedCount`, `failedCount`, `bestStudent`, `busy`; actions: `loadStudents`, `addStudent`, `updateStudent`, `removeStudent(s)`, `raiseGrade`.
- **auth.js** — `user` (`localStorage`), `isAuthenticated`, `login`, `logout`.
- **ui.js** — `themeMode` (`light`/`dark`/`auto`), `applyDarkMode`, `setTheme`, `toggleDarkMode`.

## API-модуль
- **src/api/index.js** — `axios.create({ baseURL: process.env.API_URL, timeout: 5000 })`.
- **src/services/studentsApi.js** — `getStudents`, `createStudent`, `patchStudent`, `deleteStudent`, `errorMessage`.
- **src/api/auth.js** — `findUser(username, password)`.

`API_URL` — в `quasar.config.js` (`build.env`), по умолчанию `http://localhost:3000`.

## Маршруты
| Путь | Имя | Компонент | Защита |
|---|---|---|---|
| `/login` | `login` | LoginPage | — |
| `/` | `home` | IndexPage | `requiresAuth` |
| `/about` | `about` | AboutPage | — |
| `/students` | `students` | StudentsPage | `requiresAuth` |
| `/students/:id` | `student` | StudentPage | `requiresAuth` |
| `/:catchAll(.*)*` | — | ErrorNotFound | — |

Защита: `meta.requiresAuth` + `beforeEach` → редирект на `login` с `redirect`, после входа — возврат. История: `createWebHashHistory`.

## Поток данных (добавление)
`StudentsPage` → `StudentDialog` → `emit('save')` → `store.addStudent` → `studentsApi.createStudent` → POST → `students.push(created)`.

## Ошибки
`loading`/`saving`/`error`/`busy` в store; `q-banner` в `MainLayout`; `$q.notify`; форма не закрывается (`if (!ok) return`); `finally` сбрасывает индикаторы. Без сервера — баннер/уведомление, не белый экран.

## Тема и адаптивность
Тема: `ui.js` + `localStorage` + `App.vue onMounted → applyDarkMode` + `.body--dark` в `app.scss`.
Адаптивность: `$q.screen.gt.sm` → `q-table`; `!$q.screen.xs` → карточки; иначе `q-list`; сетка `col-12 col-sm-6 col-md-3`.

## Структура
`api/` (axios, auth), `services/` (CRUD), `stores/` (students, auth, ui), `composables/` (useLocalStorage), `router/`, `layouts/`, `pages/`, `components/`, `constants.js`, `db.json`.

## Вопросы
# 1. Почему Pinia, а не просто reactive-объект в App.vue?
Pinia — единый источник истины: useStudentsStore() в любом компоненте даёт один и тот же store. Чтение через storeToRefs, изменение — через actions. reactive пришлось бы пробрасывать через props/provide, а менять напрямую в любом месте — ломает правило «данные меняет владелец».

# 2. Почему данные в stores/students.js, а не в StudentsPage.vue?
Массив нужен нескольким страницам: IndexPage (статистика), StudentsPage (таблица), StudentPage (детали). В store — один массив, все страницы реактивно обновляются. MainLayout грузит его один раз при старте.

# 3. Почему запросы в src/services/studentsApi.js, а не прямо в компоненте?
Разделение ответственности: компонент — интерфейс, store — данные, API-модуль — HTTP. axios.create с baseURL: process.env.API_URL в одном месте; errorMessage(error) централизованно. Требование проекта: CRUD в src/services/….