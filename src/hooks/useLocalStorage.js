import { useEffect, useState } from 'react'

function ler(key) {
  try {
    const item = window.localStorage.getItem(key)
    return item ? JSON.parse(item) : null
  } catch {
    return null
  }
}

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => ler(key) ?? initialValue)

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      return
    }
  }, [key, value])

  return [value, setValue]
}
