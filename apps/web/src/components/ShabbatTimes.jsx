import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchShabbatTimes } from '../features/shabbat/shabbatSlice'

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString('he-IL', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jerusalem',
  })

export default function ShabbatTimes() {
  const dispatch = useDispatch()
  const { status, times } = useSelector((state) => state.shabbat)

  useEffect(() => {
    if (status === 'idle') dispatch(fetchShabbatTimes())
  }, [status, dispatch])

  if (status === 'failed') return null

  return (
    <aside className="shabbat-card" aria-live="polite">
      <h2>זמני שבת</h2>
      {status === 'succeeded' && times ? (
        <>
          <dl>
            {times.parasha && (
              <div>
                <dt>פרשת השבוע</dt>
                <dd>{times.parasha.replace(/^פרשת /, '')}</dd>
              </div>
            )}
            {times.candles && (
              <div>
                <dt>הדלקת נרות</dt>
                <dd>{formatTime(times.candles)}</dd>
              </div>
            )}
            {times.havdalah && (
              <div>
                <dt>הבדלה</dt>
                <dd>{formatTime(times.havdalah)}</dd>
              </div>
            )}
          </dl>
          <p className="shabbat-city">לפי {times.city}</p>
        </>
      ) : (
        <p>טוען…</p>
      )}
    </aside>
  )
}
