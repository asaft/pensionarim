import { useState } from 'react'
import {
  useCreateEventTypeMutation,
  useDeleteEventTypeMutation,
  useGetEventTypesQuery,
  useUpdateEventTypeMutation,
} from '../features/eventTypes/eventTypesApi'
import ErrorMessage from '../components/ErrorMessage'

export default function EventTypesPage() {
  const { data: eventTypes = [], isLoading, error } = useGetEventTypesQuery()
  const [createEventType, createState] = useCreateEventTypeMutation()
  const [updateEventType, updateState] = useUpdateEventTypeMutation()
  const [deleteEventType, deleteState] = useDeleteEventTypeMutation()

  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState(null) // { id, name }
  const [confirmingId, setConfirmingId] = useState(null)

  // Show only the error from the most recent action.
  const [lastAction, setLastAction] = useState(null)
  const actionError = { create: createState.error, update: updateState.error, delete: deleteState.error }[lastAction]

  const handleCreate = async (event) => {
    event.preventDefault()
    setLastAction('create')
    try {
      await createEventType({ name: newName.trim() }).unwrap()
      setNewName('')
    } catch {
      // Shown through actionError.
    }
  }

  const handleUpdate = async (event) => {
    event.preventDefault()
    setLastAction('update')
    try {
      await updateEventType({ id: editing.id, name: editing.name.trim() }).unwrap()
      setEditing(null)
    } catch {
      // Shown through actionError.
    }
  }

  const handleDelete = async (id) => {
    setLastAction('delete')
    try {
      await deleteEventType(id).unwrap()
    } catch {
      // Shown through actionError.
    }
    setConfirmingId(null)
  }

  const startEditing = (eventType) => {
    setConfirmingId(null)
    setEditing({ id: eventType.id, name: eventType.name })
  }

  return (
    <>
      <h1>סוגי אירועים</h1>

      <form className="inline-form" onSubmit={handleCreate}>
        <label htmlFor="new-event-type">סוג אירוע חדש</label>
        <input
          id="new-event-type"
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          placeholder="למשל: שיעור תורה"
          required
          maxLength={100}
        />
        <button type="submit" className="button button-primary" disabled={createState.isLoading || !newName.trim()}>
          הוספה
        </button>
      </form>

      <ErrorMessage error={error ?? actionError} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">שם</th>
              <th scope="col">
                <span className="visually-hidden">פעולות</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {eventTypes.length === 0 && (
              <tr>
                <td colSpan={2} className="empty-row">
                  {isLoading ? 'טוען…' : error ? 'לא ניתן לטעון את הנתונים.' : 'אין עדיין סוגי אירועים.'}
                </td>
              </tr>
            )}
            {eventTypes.map((eventType) => (
              <tr key={eventType.id}>
                {editing?.id === eventType.id ? (
                  <td colSpan={2}>
                    <form className="inline-form" onSubmit={handleUpdate}>
                      <label htmlFor={`edit-${eventType.id}`} className="visually-hidden">
                        שם סוג האירוע
                      </label>
                      <input
                        id={`edit-${eventType.id}`}
                        value={editing.name}
                        onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                        onKeyDown={(event) => event.key === 'Escape' && setEditing(null)}
                        required
                        maxLength={100}
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="button button-primary"
                        disabled={updateState.isLoading || !editing.name.trim()}
                      >
                        שמירה
                      </button>
                      <button type="button" className="button" onClick={() => setEditing(null)}>
                        ביטול
                      </button>
                    </form>
                  </td>
                ) : (
                  <>
                    <td>{eventType.name}</td>
                    <td className="actions">
                      {confirmingId === eventType.id ? (
                        <>
                          <span>למחוק את &quot;{eventType.name}&quot;?</span>
                          <button
                            type="button"
                            className="button button-danger"
                            onClick={() => handleDelete(eventType.id)}
                            disabled={deleteState.isLoading}
                          >
                            כן, למחוק
                          </button>
                          <button type="button" className="button" onClick={() => setConfirmingId(null)}>
                            ביטול
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="button"
                            onClick={() => startEditing(eventType)}
                            aria-label={`עריכת ${eventType.name}`}
                          >
                            עריכה
                          </button>
                          <button
                            type="button"
                            className="button"
                            onClick={() => setConfirmingId(eventType.id)}
                            aria-label={`מחיקת ${eventType.name}`}
                          >
                            מחיקה
                          </button>
                        </>
                      )}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
