import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { COURSES } from './planner'
import type { CourseId, Task } from './planner'

type TaskInput = Omit<Task, 'id'>

type TaskEditorProps = {
  task: Task | null
  tasks: readonly Task[]
  onSave: (changes: TaskInput) => string | null
  onDelete: () => string | null
  onClose: () => void
}

export function TaskEditor({ task, tasks, onSave, onDelete, onClose }: TaskEditorProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [course, setCourse] = useState<CourseId | ''>(task?.courseId ?? '')
  const [duration, setDuration] = useState(String(task?.durationDays ?? 1))
  const [prerequisites, setPrerequisites] = useState(task?.prerequisiteIds ?? [])
  const [error, setError] = useState<string | null>(null)
  const titleInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    titleInput.current?.focus()
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(onSave({
      title: title.trim(),
      courseId: course || null,
      durationDays: Number(duration),
      prerequisiteIds: prerequisites,
    }))
  }

  function deleteTask() {
    if (task && window.confirm(`“${task.title}” görevi silinsin mi?`)) {
      setError(onDelete())
    }
  }

  const options = tasks.filter(({ id }) => id !== task?.id)

  return (
    <div className="card task-editor" aria-labelledby="task-editor-title">
      <div className="section-heading">
        <h3 id="task-editor-title">{task ? 'Görevi düzenle' : 'Yeni görev'}</h3>
      </div>
      <form className="task-form" onSubmit={submit} aria-describedby={error ? 'task-form-error' : undefined}>
        <label className="field">
          Görev adı
          <input ref={titleInput} required value={title} onChange={(event) => setTitle(event.currentTarget.value)} />
        </label>
        <div className="field">
          <label htmlFor="task-course">Eğitim</label>
          <select id="task-course" value={course} onChange={(event) => setCourse(event.currentTarget.value as CourseId | '')}>
            <option value="">Ortak görev</option>
            {COURSES.map(({ id, title: courseTitle }) => <option key={id} value={id}>{courseTitle}</option>)}
          </select>
        </div>
        <label className="field">
          Süre (takvim günü)
          <input required type="number" min="1" step="1" value={duration} onChange={(event) => setDuration(event.currentTarget.value)} />
        </label>
        <fieldset className="prerequisites">
          <legend>Önce tamamlanması gereken görevler</legend>
          {options.length === 0 ? (
            <p>Önkoşul olarak seçilebilecek başka görev yok.</p>
          ) : options.map((option) => (
            <label className="prerequisite-choice" key={option.id}>
              <input
                type="checkbox"
                checked={prerequisites.includes(option.id)}
                onChange={(event) => {
                  const isChecked = event.currentTarget.checked
                  setPrerequisites((ids) => isChecked ? [...ids, option.id] : ids.filter((id) => id !== option.id))
                }}
              />
              <span>{option.title}</span>
            </label>
          ))}
        </fieldset>
        {error && <p id="task-form-error" className="form-error" role="alert">{error}</p>}
        <div className="form-actions">
          <button type="submit" className="button">Görevi kaydet</button>
          <button type="button" className="button secondary" onClick={onClose}>Vazgeç</button>
          {task && <button type="button" className="button danger" onClick={deleteTask}>Görevi sil</button>}
        </div>
      </form>
    </div>
  )
}
