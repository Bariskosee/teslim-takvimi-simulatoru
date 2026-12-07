import type { CSSProperties } from 'react'
import {
  COURSES,
  DEADLINE,
  REQUIREMENTS,
  formatCalendarDay,
  parseCalendarDay,
} from './planner'
import type { PlannerStateV1, RequirementId, Schedule, Task } from './planner'

const MAX_TIMELINE_DAYS = 14
const DAY_IN_MILLISECONDS = 86_400_000

export function CourseCards({ checked }: { checked: PlannerStateV1['checked'] }) {
  return (
    <section aria-labelledby="egitimler">
      <div className="section-heading"><h2 id="egitimler">Eğitimler</h2></div>
      <div className="course-grid">
        {COURSES.map((course) => {
          const items = REQUIREMENTS.filter((item) => item.courseId === course.id)
          const verifiedItems = items.filter((item) => checked[item.id]).length

          return (
            <a key={course.id} className="card course-card" href={`#teslim-${course.id}`}>
              <h3>{course.title}</h3>
              <span>{verifiedItems} / {items.length} alan kontrol edildi</span>
              <progress value={verifiedItems} max={items.length} aria-label={`${course.shortTitle} teslim hazırlığı`} />
            </a>
          )
        })}
      </div>
    </section>
  )
}

type ChecklistProps = {
  checked: PlannerStateV1['checked']
  example: boolean
  onCheck: (requirementId: RequirementId, value: boolean) => void
}

export function SubmissionChecklist({ checked, example, onCheck }: ChecklistProps) {
  return (
    <section aria-labelledby="teslim">
      <div className="section-heading">
        <h2 id="teslim">Teslim kontrolü</h2>
        <p>Resmî formdaki sekiz proje alanı</p>
      </div>
      <div className="delivery-grid">
        {COURSES.map((course) => (
          <article
            key={course.id}
            id={`teslim-${course.id}`}
            className="card delivery-card"
            aria-labelledby={`teslim-baslik-${course.id}`}
          >
            <h3 id={`teslim-baslik-${course.id}`}>{course.title}</h3>
            <ul>
              {REQUIREMENTS.filter((item) => item.courseId === course.id).map((item) => (
                <li key={item.id} data-requirement={item.id}>
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={checked[item.id]}
                      disabled={example}
                      aria-labelledby={`${item.id}-name`}
                      aria-describedby={`${item.id}-description`}
                      onChange={(event) => onCheck(item.id, event.currentTarget.checked)}
                    />
                    <span className="check-copy">
                      <strong id={`${item.id}-name`}>{item.title}</strong>
                      <small id={`${item.id}-description`}>{item.description}</small>
                    </span>
                    <span aria-hidden="true" className={checked[item.id] ? 'state verified' : 'state'}>
                      {checked[item.id] ? 'Kontrol edildi' : 'Kontrol edilecek'}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}

type TimelineProps = {
  planStartDate: PlannerStateV1['planStartDate']
  schedule: Schedule
  editing: boolean
  onEdit?: (task: Task, trigger: HTMLButtonElement) => void
}

function rangeLabel(startDay: number, endDay: number) {
  if (startDay === endDay) return formatCalendarDay(startDay)
  return `${formatCalendarDay(startDay)} – ${formatCalendarDay(endDay)}`
}

export function TaskTimeline({ planStartDate, schedule, editing, onEdit }: TimelineProps) {
  if (schedule.finishDay === null) {
    return <p className="card empty-state">Takvimin oluşması için ilk görevi ekle.</p>
  }

  const chartStart = parseCalendarDay(planStartDate)
  const deadline = parseCalendarDay(DEADLINE)
  const planEnd = Math.max(deadline, schedule.finishDay)
  const chartEnd = Math.min(chartStart + MAX_TIMELINE_DAYS - 1, planEnd)
  const days = Array.from({ length: chartEnd - chartStart + 1 }, (_, index) => chartStart + index)
  const deadlineColumn = deadline >= chartStart && deadline <= chartEnd
    ? deadline - chartStart + 1
    : undefined
  const columns = { '--days': days.length, '--deadline': deadlineColumn } as CSSProperties

  return (
    <>
      <p className="due-caption">
        {rangeLabel(chartStart, chartEnd)}
        {chartEnd < planEnd ? ' · Gün ızgarasında ilk 14 gün' : ''}
      </p>
      <div className="schedule card" style={columns}>
        <div className="schedule-head" aria-hidden="true">
          <span>Görev</span>
          <div className="day-grid">
            {days.map((day) => (
              <span key={day} className={day === deadline ? 'due' : undefined} title={formatCalendarDay(day, true)}>
                {new Date(day * DAY_IN_MILLISECONDS).getUTCDate()}
              </span>
            ))}
          </div>
        </div>

        {schedule.tasks.map(({ task, startDay, finishDay, isCritical }) => {
          const course = COURSES.find(({ id }) => id === task.courseId)
          const barStyle = {
            '--from': Math.max(startDay, chartStart) - chartStart + 1,
            '--to': Math.min(finishDay, chartEnd) - chartStart + 2,
          } as CSSProperties

          return (
            <div key={task.id} className={task.courseId === null ? 'timeline-row shared' : 'timeline-row'}>
              <div className="task-details">
                <div>
                  <p className="task-name">{task.title}</p>
                  <p className="task-meta">{course?.shortTitle ?? 'Ortak görev'} · {rangeLabel(startDay, finishDay)}</p>
                  {isCritical && <span className="critical-label">Bitişi belirliyor</span>}
                </div>
                {onEdit && (
                  <div className="task-actions">
                    <button
                      type="button"
                      className="button secondary"
                      disabled={editing}
                      aria-label={`${task.title} görevini düzenle`}
                      onClick={(event) => onEdit(task, event.currentTarget)}
                    >
                      Düzenle
                    </button>
                  </div>
                )}
              </div>
              <div className="track" aria-hidden="true">
                {days.map((day, index) => (
                  <span
                    key={day}
                    className="day-column"
                    style={{ '--column': index + 1 } as CSSProperties}
                  />
                ))}
                {deadlineColumn !== undefined && <span className="deadline-column" />}
                {startDay <= chartEnd && finishDay >= chartStart && <span className="bar" style={barStyle} />}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
