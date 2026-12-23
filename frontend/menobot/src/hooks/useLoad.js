import { useCallback, useEffect, useState } from 'react'

// Loads data when a page opens, and again when `arg` changes or reload() is called.
// `load` must be a function defined outside the component, such as one from services/api.js.
export function useLoad(load, arg) {
  const [result, setResult] = useState({ data: null, error: '', version: -1, isDone: false })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let isCurrent = true

    load(arg).then(
      (data) => isCurrent && setResult({ data, error: '', version, isDone: true }),
      (error) => isCurrent && setResult({ data: null, error: error.message, version, isDone: true }),
    )

    return () => {
      isCurrent = false
    }
  }, [load, arg, version])

  const reload = useCallback(() => setVersion((current) => current + 1), [])
  return { data: result.data, error: result.error, isLoading: !result.isDone, isRefreshing: result.version !== version, reload }
}
