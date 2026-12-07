import assert from 'node:assert/strict'
import test from 'node:test'
import {
  COURSES,
  DEADLINE,
  REQUIREMENTS,
  STORAGE_KEY,
  createEmptyPlan,
  createExamplePlan,
  formatCalendarDay,
  parseCalendarDay,
  readPlan,
  schedulePlan,
  writePlan,
} from '../src/planner.ts'

function task(id, durationDays = 1, prerequisiteIds = [], courseId = 'web') {
  return { id, title: id, courseId, durationDays, prerequisiteIds }
}

function localStorageFixture(value) {
  const entries = new Map()
  if (value !== undefined) entries.set(STORAGE_KEY, value)

  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, nextValue) => entries.set(key, nextValue),
  }
}

test('dört eğitim ve sekiz teslim alanı boş planla sabit kalır', () => {
  const plan = createEmptyPlan()
  assert.deepEqual(COURSES.map(({ id }) => id), ['python', 'web', 'content', 'ml'])
  assert.deepEqual(REQUIREMENTS.map(({ id }) => id), [
    'python-report', 'python-slides', 'python-colab', 'web-live', 'web-screenshot', 'web-github', 'content-canva', 'ml-report',
  ])
  assert.equal(plan.planStartDate, '2026-12-05')
  assert.deepEqual(Object.values(plan.checked), Array(8).fill(false))
  assert.deepEqual(schedulePlan(plan), { tasks: [], finishDay: null, marginDays: null })
})

test('taslaktaki paralel görevler ve ortak kontrol süreleri birebir hesaplanır', () => {
  const example = createExamplePlan()
  const schedule = schedulePlan(example)
  const dec = (date) => parseCalendarDay(`2026-12-${String(date).padStart(2, '0')}`)

  assert.deepEqual(schedule.tasks.map(({ task: row, startDay, finishDay }) => [row.id, startDay, finishDay]), [
    ['python-review', dec(8), dec(8)],
    ['web-build', dec(8), dec(10)],
    ['content-plan', dec(8), dec(9)],
    ['ml-model', dec(8), dec(10)],
    ['content-canva', dec(10), dec(12)],
    ['web-publish', dec(11), dec(12)],
    ['ml-report-review', dec(11), dec(12)],
    ['final-review', dec(13), dec(13)],
  ])
  assert.deepEqual(schedule.tasks.filter((row) => !row.isCritical).map((row) => row.task.id), ['python-review'])
  assert.equal(schedule.finishDay, dec(13))
  assert.equal(schedule.marginDays, 1)
  assert.deepEqual(Object.keys(example.checked).filter((id) => example.checked[id]), [
    'python-report', 'python-slides', 'python-colab',
  ])
})

test('dersler arası zincir önkoşulun ertesi günü başlar ve teslim günü marjı sıfırdır', () => {
  const plan = {
    ...createEmptyPlan(),
    planStartDate: '2026-12-13',
    tasks: [task('canva', 1, ['rapor'], 'content'), task('rapor', 1, [], 'python')],
  }
  const exact = schedulePlan(plan)
  const deadlineDay = parseCalendarDay(DEADLINE)
  assert.deepEqual(exact.tasks.map(({ task: row, startDay, finishDay }) => [row.id, startDay, finishDay]), [
    ['rapor', deadlineDay - 1, deadlineDay - 1], ['canva', deadlineDay, deadlineDay],
  ])
  assert.equal(exact.marginDays, 0)

  plan.tasks[0].durationDays = 2
  assert.equal(schedulePlan(plan).marginDays, -1)
})

test('geçersiz görevler ve bağımlılık grafikleri reddedilir', () => {
  const cases = [
    [[task('a', 0)], /Süre/],
    [[task('a', 1.5)], /Süre/],
    [[task('a', Number.MAX_SAFE_INTEGER)], /aralığını/],
    [[task('a'), task('a')], /benzersiz/],
    [[task('a', 1, ['a'])], /kendisine/],
    [[task('a', 1, ['b'])], /bulunamadı/],
    [[task('a', 1, ['b', 'b']), task('b')], /yalnızca bir kez/],
    [[task('a', 1, ['b']), task('b', 1, ['a'])], /döngüsü/],
  ]

  for (const [tasks, error] of cases) {
    assert.throws(() => schedulePlan({ ...createEmptyPlan(), tasks }), error)
  }
  assert.throws(() => schedulePlan({
    ...createEmptyPlan(),
    planStartDate: '9999-12-31',
    tasks: [task('a'), task('b', 1, ['a'])],
  }), /aralığını/)
})

test('takvim tarihleri artık günü doğrular ve Türkçe biçimde gösterilir', () => {
  assert.equal(parseCalendarDay('2024-03-01') - parseCalendarDay('2024-02-29'), 1)
  assert.equal(parseCalendarDay('2026-01-01') - parseCalendarDay('2025-12-31'), 1)
  for (const value of ['2026-02-29', '2026-04-31', '2026-12-1', '0000-01-01', '2026-12-14T00:00:00Z']) {
    assert.throws(() => parseCalendarDay(value), /takvim tarihi/)
  }
  assert.equal(formatCalendarDay(parseCalendarDay(DEADLINE)), '14 Aralık')
  assert.equal(formatCalendarDay(parseCalendarDay(DEADLINE), true), '14 Aralık 2026')
  assert.throws(() => formatCalendarDay(Number.MAX_SAFE_INTEGER), /aralığın/)
})

test('geçerli kayıt aynı görev ve kontrollerle açılır', () => {
  const storage = localStorageFixture()
  assert.deepEqual(readPlan(storage), { plan: createEmptyPlan(), writable: true, warning: null })

  const plan = createExamplePlan()
  writePlan(storage, plan)
  assert.deepEqual(readPlan(storage), { plan, writable: true, warning: null })
})

test('bozuk kayıt, bilinmeyen sürüm ve geçersiz görevler boş oturum açarken korunur', () => {
  const empty = createEmptyPlan()
  const badValues = [
    '{',
    JSON.stringify({ ...empty, version: 2 }),
    JSON.stringify({ ...empty, planStartDate: '2026-12-40' }),
    JSON.stringify({ ...empty, checked: { ...empty.checked, 'python-report': 'true' } }),
    JSON.stringify({ ...empty, tasks: [task('a', 1, ['a'])] }),
  ]
  for (const raw of badValues) {
    const storage = localStorageFixture(raw)
    const result = readPlan(storage)
    assert.deepEqual(result.plan, empty)
    assert.equal(result.writable, false)
    assert.match(result.warning, /kayıt korundu/)
    assert.equal(storage.getItem(STORAGE_KEY), raw)
  }
})

test('tarayıcı okuma ve yazma hataları ayrı davranışlar üretir', () => {
  const denied = new Error('Storage denied')
  const storage = {
    getItem() { throw denied },
    setItem() { throw denied },
  }
  const result = readPlan(storage)
  assert.deepEqual(result.plan, createEmptyPlan())
  assert.equal(result.writable, false)
  assert.match(result.warning, /erişilemedi/)
  assert.throws(() => writePlan(storage, result.plan), (error) => error === denied)
})
