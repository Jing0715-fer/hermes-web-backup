'use client'

import { useState, useEffect } from 'react'

// A hydration-safe hook that returns true only on the client after mount.
// Uses useState + useEffect pattern: initial render returns false (matching SSR),
// then useEffect fires after hydration and sets to true, causing a client-only re-render.
// This avoids hydration mismatch because both server and client initially render with false.
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false)

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true) }, [])

  return mounted
}
