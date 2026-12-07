import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { CourseCards, SubmissionChecklist, TaskTimeline } from './Dashboard'
import { TaskEditor } from './TaskEditor'
import {
  DEADLINE,
  REQUIREMENTS,
  createEmptyPlan,
  createExamplePlan,
  formatCalendarDay,
  parseCalendarDay,
  readPlan,
  schedulePlan,
  writePlan,
} from './planner'
import type { CalendarDate, PlannerStateV1, RequirementId, Task } from './planner'

const EXAMPLE_PLAN = createExamplePlan()
const DEADLINE_DAY = parseCalendarDay(DEADLINE)

function loadLocalPlan() {
  try {
    return readPlan(window.localStorage)
  } catch {
    return {
      plan: createEmptyPlan(),
      writable: false,
      warning: 'Tarayıcı kaydına erişilemedi. Değişiklikler bu oturumda kalır.',
    }
  }
}

function PlanStartField({
  date,
  onSave,
}: {
  date: CalendarDate
  onSave: (date: string) => string | null
}) {
  const [draft, setDraft] = useState<string>(date)
  const [error, setError] = useState<string | null>(null)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(onSave(draft))
  }

  return (
    <form className="start-field" onSubmit={submit}>
      <label className="field">
        Planın başlangıcı
        <input
          type="date"
          required
          value={draft}
          aria-invalid={error !== null}
          aria-describedby={error ? 'plan-start-error' : undefined}
          onChange={(event) => {
            setDraft(event.currentTarget.value)
            setError(null)
          }}
        />
      </label>
      <button type="submit" className="button secondary" disabled={draft === date}>Başlangıcı kaydet</button>
      {error && <p id="plan-start-error" className="form-error" role="alert">{error}</p>}
    </form>
  )
}

export function App() {
  const [saved] = useState(loadLocalPlan)
  const [plan, setPlan] = useState(saved.plan)
  const [warning, setWarning] = useState(saved.warning)
  const [example, setExample] = useState(false)
  const [editor, setEditor] = useState<{ task: Task | null } | null>(null)
  const addTaskButton = useRef<HTMLButtonElement>(null)
  const editorTrigger = useRef<HTMLButtonElement | null>(null)

  const activePlan = example ? EXAMPLE_PLAN : plan
  const schedule = schedulePlan(activePlan)
  const verifiedCount = REQUIREMENTS.filter(({ id }) => activePlan.checked[id]).length
  const margin = schedule.marginDays

  function persist(next: PlannerStateV1) {
    setPlan(next)
    if (!saved.writable) return

    try {
      writePlan(window.localStorage, next)
      setWarning(null)
    } catch {
      setWarning('Plan bu tarayıcıya kaydedilemedi. Değişiklikler bu oturumda kalır.')
    }
  }

  function updateSchedule(next: PlannerStateV1): string | null {
    try {
      schedulePlan(next)
    } catch (error) {
      return error instanceof Error ? error.message : 'Görev takvimi hesaplanamadı.'
    }

    persist(next)
    return null
  }

  function saveStartDate(value: string) {
    return updateSchedule({ ...plan, planStartDate: value as CalendarDate })
  }

  function openEditor(task: Task | null, trigger: HTMLButtonElement) {
    editorTrigger.current = trigger
    setEditor({ task })
  }

  function closeEditor() {
    const trigger = editorTrigger.current
    setEditor(null)
    requestAnimationFrame(() => {
      if (trigger?.isConnected) trigger.focus()
      else addTaskButton.current?.focus()
    })
  }

  function saveTask(changes: Omit<Task, 'id'>) {
    const current = editor?.task
    const updated = { ...changes, id: current?.id ?? crypto.randomUUID() }
    const tasks = current
      ? plan.tasks.map((task) => task.id === current.id ? updated : task)
      : [...plan.tasks, updated]
    const error = updateSchedule({ ...plan, tasks })
    if (!error) closeEditor()
    return error
  }

  function deleteTask() {
    const current = editor?.task
    if (!current) return null

    const dependents = plan.tasks.filter((task) => task.prerequisiteIds.includes(current.id))
    if (dependents.length) {
      return `Bu görevi silmeden önce ${dependents.map(({ title }) => `“${title}”`).join(', ')} görevlerindeki önkoşulu kaldır.`
    }

    const error = updateSchedule({ ...plan, tasks: plan.tasks.filter(({ id }) => id !== current.id) })
    if (!error) closeEditor()
    return error
  }

  function checkRequirement(id: RequirementId, checked: boolean) {
    persist({ ...plan, checked: { ...plan.checked, [id]: checked } })
  }

  let marginLabel = '—'
  if (margin === 0) marginLabel = 'Son teslim günü'
  if (margin !== null && margin > 0) marginLabel = `${margin} gün`
  if (margin !== null && margin < 0) marginLabel = 'Sığmıyor'

  return (
    <>
      <a className="skip" href="#main">Ana içeriğe geç</a>
      <header>
        <div className="wrap">
          <div className="identity">
            <span className="mark" aria-hidden="true"><i /><i /><i /><i /></span>
            TNC Software · 32. Dönem
          </div>
          <nav aria-label="Plan bölümleri">
            <a href="#egitimler">Eğitimler</a>
            <a href="#takvim">Görev takvimi</a>
            <a href="#teslim">Teslim kontrolü</a>
          </nav>
        </div>
      </header>

      <main id="main" className="wrap">
        <div className="hero">
          <div>
            <h1>Teslim Takvimi</h1>
            <p>Dört eğitimin görevlerini planla, dosya ve bağlantılarını tek yerden kontrol et.</p>
          </div>
          <div className="deadline">
            <p>Resmî son teslim</p>
            <time dateTime={`${DEADLINE}T23:59:00+03:00`}>{formatCalendarDay(DEADLINE_DAY, true)} <b>· 23.59</b></time>
          </div>
        </div>

        <dl className="summary-grid" aria-label="Plan özeti" aria-live="polite" aria-atomic="true">
          <div><dt>Tahmini bitiş</dt><dd>{schedule.finishDay === null ? '—' : formatCalendarDay(schedule.finishDay)}</dd></div>
          <div><dt>Teslim payı</dt><dd>{marginLabel}</dd></div>
          <div><dt>Kontrol edilen alanlar</dt><dd>{verifiedCount} / {REQUIREMENTS.length}</dd></div>
        </dl>

        {warning && !example && <p className="notice warning" role="status">{warning}</p>}
        {example && <p className="notice" role="status">Örnek planı görüntülüyorsun. Görevler ve kontrol işaretleri kurgusal.</p>}
        {margin !== null && margin < 0 && (
          <p className="notice warning" role="status">Plan teslim tarihine sığmıyor. Görev sürelerini ve önkoşulları gözden geçir.</p>
        )}

        <CourseCards checked={activePlan.checked} />

        <section aria-labelledby="takvim">
          <div className="section-heading">
            <h2 id="takvim">Görev takvimi</h2>
            <div className="action-group">
              <button type="button" className="button secondary" disabled={editor !== null} onClick={() => setExample(!example)}>
                {example ? 'Kendi planıma dön' : 'Örnek planı aç'}
              </button>
              {!example && (
                <button
                  ref={addTaskButton}
                  type="button"
                  className="button"
                  disabled={editor !== null}
                  onClick={(event) => openEditor(null, event.currentTarget)}
                >
                  Görev ekle
                </button>
              )}
            </div>
          </div>

          {!example && <PlanStartField date={plan.planStartDate} onSave={saveStartDate} />}
          {editor && (
            <TaskEditor
              key={editor.task?.id ?? 'new-task'}
              task={editor.task}
              tasks={plan.tasks}
              onSave={saveTask}
              onDelete={deleteTask}
              onClose={closeEditor}
            />
          )}
          <TaskTimeline
            planStartDate={activePlan.planStartDate}
            schedule={schedule}
            editing={editor !== null}
            onEdit={example ? undefined : openEditor}
          />
        </section>

        <SubmissionChecklist checked={activePlan.checked} example={example} onCheck={checkRequirement} />
      </main>

      <footer><p className="wrap">Teslim kontrolleri hazırlık durumunu gösterir. Resmî gönderim Google Form üzerinden yapılır.</p></footer>
    </>
  )
}
