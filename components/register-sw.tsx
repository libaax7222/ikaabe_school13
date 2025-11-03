"use client"

import { useEffect } from "react"

export function RegisterServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            // Service Worker registered successfully
          })
          .catch((error) => {
            // Service Worker registration failed
          })
      })
    }
  }, [])

  return null
}
