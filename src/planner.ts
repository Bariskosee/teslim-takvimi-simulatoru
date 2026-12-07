export type CourseId = 'python' | 'web' | 'content' | 'ml'

export type RequirementId =
  | 'python-report'
  | 'python-slides'
  | 'python-colab'
  | 'web-live'
  | 'web-screenshot'
  | 'web-github'
  | 'content-canva'
  | 'ml-report'

export type CalendarDate = `${number}-${number}-${number}`

export type Task = {
  id: string
  title: string
  courseId: CourseId | null
  durationDays: number
  prerequisiteIds: string[]
}

export type PlannerStateV1 = {
  version: 1
  planStartDate: CalendarDate
  tasks: Task[]
  checked: Record<RequirementId, boolean>
}

export type ScheduledTask = {
  task: Task
  startDay: number
  finishDay: number
  isCritical: boolean
}

export type Schedule = {
  tasks: ScheduledTask[]
  finishDay: number | null
  marginDays: number | null
}

type Course = { id: CourseId; title: string; shortTitle: string }

type Requirement = { id: RequirementId; courseId: CourseId; title: string; description: string }

export const COURSES: readonly Readonly<Course>[] = [
  { id: 'python', title: 'Basitleştirilmiş Python', shortTitle: 'Python' },
  { id: 'web', title: 'Web Geliştirme ve Yapay Zeka', shortTitle: 'Web' },
  { id: 'content', title: 'Yapay Zeka ile İçerik Üretimi', shortTitle: 'İçerik Üretimi' },
  { id: 'ml', title: 'Makine ve Derin Öğrenme Uygulamaları', shortTitle: 'Makine ve Derin Öğrenme' },
]

export const REQUIREMENTS: readonly Readonly<Requirement>[] = [
  { id: 'python-report', courseId: 'python', title: 'Rapor', description: 'Bir PDF veya DOCX dosyası · En fazla 1 GB' },
  { id: 'python-slides', courseId: 'python', title: 'Sunum', description: 'Bir PPTX dosyası · En fazla 10 MB' },
  { id: 'python-colab', courseId: 'python', title: 'Colab not defteri', description: 'Değerlendiricinin açabildiği Google Colab bağlantısı' },
  { id: 'web-live', courseId: 'web', title: 'Canlı site', description: 'Yayımlanmış uygulama bağlantısı' },
  { id: 'web-screenshot', courseId: 'web', title: 'Ekran görüntüsü', description: 'En az bir görüntü, tek görsel veya PDF · En fazla 1 GB' },
  { id: 'web-github', courseId: 'web', title: 'GitHub deposu', description: 'README içeren herkese açık GitHub deposu bağlantısı' },
  { id: 'content-canva', courseId: 'content', title: 'Canva sunumu', description: 'Değerlendiricinin görüntüleyebildiği Canva bağlantısı' },
  { id: 'ml-report', courseId: 'ml', title: 'Proje raporu', description: 'Bir PDF veya belge · En fazla 1 GB · Kod bağlantısı raporun içinde' },
]

export const PROGRAM_START = '2026-12-05'
export const DEADLINE = '2026-12-14'
export const STORAGE_KEY = 'tnc-32-teslim-takvimi'

const DAY_MS = 86_400_000
const MIN_DAY = parseCalendarDay('0001-01-01')
const MAX_DAY = parseCalendarDay('9999-12-31')
const DEADLINE_DAY = parseCalendarDay(DEADLINE)
const shortDateFormatter = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const fullDateFormatter = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function parseCalendarDay(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) {
    throw new Error('Geçerli bir takvim tarihi girin.')
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  const time = date.getTime()
  if (!Number.isFinite(time) || date.toISOString().slice(0, 10) !== value) {
    throw new Error('Geçerli bir takvim tarihi girin.')
  }

  return time / DAY_MS
}

export function formatCalendarDay(day: number, includeYear = false): string {
  if (!Number.isSafeInteger(day) || day < MIN_DAY || day > MAX_DAY) {
    throw new Error('Takvim tarihi desteklenen aralığın dışında.')
  }

  const formatter = includeYear ? fullDateFormatter : shortDateFormatter
  return formatter.format(day * DAY_MS)
}

export function createEmptyPlan(): PlannerStateV1 {
  return {
    version: 1,
    planStartDate: PROGRAM_START,
    tasks: [],
    checked: Object.fromEntries(REQUIREMENTS.map(({ id }) => [id, false])) as PlannerStateV1['checked'],
  }
}

export function createExamplePlan(): PlannerStateV1 {
  const { checked } = createEmptyPlan()
  return {
    version: 1,
    planStartDate: '2026-12-08',
    checked: { ...checked, 'python-report': true, 'python-slides': true, 'python-colab': true },
    tasks: [
      { id: 'python-review', title: 'Rapor ve sunumu gözden geçir', courseId: 'python', durationDays: 1, prerequisiteIds: [] },
      { id: 'web-build', title: 'Arayüz ve görev takvimini geliştir', courseId: 'web', durationDays: 3, prerequisiteIds: [] },
      { id: 'content-plan', title: 'Marka ve içerik planını hazırla', courseId: 'content', durationDays: 2, prerequisiteIds: [] },
      { id: 'ml-model', title: 'Veriyi hazırla ve modeli değerlendir', courseId: 'ml', durationDays: 3, prerequisiteIds: [] },
      { id: 'content-canva', title: 'Canva sunumunu hazırla', courseId: 'content', durationDays: 3, prerequisiteIds: ['content-plan'] },
      { id: 'web-publish', title: 'Mobil test ve yayın', courseId: 'web', durationDays: 2, prerequisiteIds: ['web-build'] },
      { id: 'ml-report-review', title: 'Raporu ve kod bağlantısını doğrula', courseId: 'ml', durationDays: 2, prerequisiteIds: ['ml-model'] },
      {
        id: 'final-review',
        title: 'Dört envanterin son kontrolü',
        courseId: null,
        durationDays: 1,
        prerequisiteIds: ['python-review', 'web-publish', 'content-canva', 'ml-report-review'],
      },
    ],
  }
}

type TaskNode = {
  task: Task
  prerequisites: TaskNode[]
  dependents: TaskNode[]
  remaining: number
  startDay: number
  finishDay: number
}

function isCourseId(value: unknown): value is CourseId {
  return COURSES.some(({ id }) => id === value)
}

function buildTaskGraph(tasks: Task[], startDay: number): Map<string, TaskNode> {
  const graph = new Map<string, TaskNode>()

  for (const task of tasks) {
    if (!task.id.trim() || graph.has(task.id)) {
      throw new Error('Görev kimlikleri dolu ve benzersiz olmalı.')
    }
    if (!task.title.trim()) {
      throw new Error('Görev adını girin.')
    }
    if (task.courseId !== null && !isCourseId(task.courseId)) {
      throw new Error('Geçerli bir eğitim seçin.')
    }
    if (!Number.isSafeInteger(task.durationDays) || task.durationDays < 1) {
      throw new Error('Süre en az 1 takvim günü ve tam sayı olmalı.')
    }

    graph.set(task.id, {
      task,
      prerequisites: [],
      dependents: [],
      remaining: task.prerequisiteIds.length,
      startDay,
      finishDay: startDay,
    })
  }

  for (const node of graph.values()) {
    const ids = new Set(node.task.prerequisiteIds)
    if (ids.size !== node.remaining) {
      throw new Error('Aynı önkoşul bir göreve yalnızca bir kez eklenebilir.')
    }

    for (const id of ids) {
      if (id === node.task.id) {
        throw new Error('Bir görev kendisine bağlı olamaz.')
      }
      const prerequisite = graph.get(id)
      if (!prerequisite) {
        throw new Error('Seçilen önkoşul görevlerden biri planda bulunamadı.')
      }

      node.prerequisites.push(prerequisite)
      prerequisite.dependents.push(node)
    }
  }

  return graph
}

function findCriticalTasks(nodes: TaskNode[], finishDay: number): Set<string> {
  const critical = new Set<string>()
  const queue = nodes.filter((node) => node.finishDay === finishDay)

  for (const node of queue) {
    if (critical.has(node.task.id)) continue
    critical.add(node.task.id)

    for (const prerequisite of node.prerequisites) {
      if (prerequisite.finishDay + 1 === node.startDay) {
        queue.push(prerequisite)
      }
    }
  }

  return critical
}

export function schedulePlan(plan: PlannerStateV1): Schedule {
  const startDay = parseCalendarDay(plan.planStartDate)
  const graph = buildTaskGraph(plan.tasks, startDay)

  if (graph.size === 0) {
    return { tasks: [], finishDay: null, marginDays: null }
  }

  const nodes = [...graph.values()]
  const ready = nodes.filter((node) => node.remaining === 0)
  let finishDay = startDay

  for (const node of ready) {
    if (node.task.durationDays > MAX_DAY - node.startDay + 1) {
      throw new Error('Görev bitişi desteklenen takvim aralığını aşıyor.')
    }

    node.finishDay = node.startDay + node.task.durationDays - 1
    finishDay = Math.max(finishDay, node.finishDay)

    for (const dependent of node.dependents) {
      dependent.startDay = Math.max(dependent.startDay, node.finishDay + 1)
      dependent.remaining -= 1
      if (dependent.remaining === 0) ready.push(dependent)
    }
  }

  if (ready.length !== graph.size) {
    throw new Error('Bu önkoşullar bir bağımlılık döngüsü oluşturuyor.')
  }

  const critical = findCriticalTasks(nodes, finishDay)
  const tasks = nodes
    .map((node): ScheduledTask => ({
      task: node.task,
      startDay: node.startDay,
      finishDay: node.finishDay,
      isCritical: critical.has(node.task.id),
    }))
    .sort((left, right) => left.startDay - right.startDay)

  return { tasks, finishDay, marginDays: DEADLINE_DAY - finishDay }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasTaskFields(value: unknown): value is Task {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    (value.courseId === null || isCourseId(value.courseId)) &&
    typeof value.durationDays === 'number' &&
    Array.isArray(value.prerequisiteIds) &&
    value.prerequisiteIds.every((id) => typeof id === 'string')
}

function hasPlanFields(value: unknown): value is PlannerStateV1 {
  if (!isRecord(value) || value.version !== 1) return false

  const { checked, planStartDate, tasks } = value
  return typeof planStartDate === 'string' &&
    Array.isArray(tasks) &&
    tasks.every(hasTaskFields) &&
    isRecord(checked) &&
    Object.keys(checked).length === REQUIREMENTS.length &&
    REQUIREMENTS.every(({ id }) => typeof checked[id] === 'boolean')
}

type PlanReadResult = { plan: PlannerStateV1; writable: boolean; warning: string | null }

export function readPlan(storage: Pick<Storage, 'getItem'>): PlanReadResult {
  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return {
      plan: createEmptyPlan(),
      writable: false,
      warning: 'Tarayıcı kaydına erişilemedi. Değişiklikler bu oturumda kalır.',
    }
  }

  if (raw === null) return { plan: createEmptyPlan(), writable: true, warning: null }

  try {
    const saved: unknown = JSON.parse(raw)
    if (hasPlanFields(saved)) {
      schedulePlan(saved)
      return { plan: saved, writable: true, warning: null }
    }
  } catch {
    // Leave the original value in storage when its JSON or schedule is invalid.
  }

  return {
    plan: createEmptyPlan(),
    writable: false,
    warning: 'Önceki plan okunamadı ve kayıt korundu. Değişiklikler bu oturumda kalır.',
  }
}

export function writePlan(storage: Pick<Storage, 'setItem'>, plan: PlannerStateV1): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(plan))
}
