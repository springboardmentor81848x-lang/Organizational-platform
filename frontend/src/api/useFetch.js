import { useCallback, useEffect, useState } from 'react'
import api, { errorMessage } from './client'

/** Loads a GET endpoint and exposes loading / error state plus a reload function. */
export default function useFetch(url) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(url)
      setData(res.data)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [url])

  useEffect(() => { load() }, [load])
  return { data, loading, error, reload: load, setData }
}
