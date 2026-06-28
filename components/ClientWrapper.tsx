"use client"

import { useState } from "react"
import SplashScreen from "@/components/SplashScreen"

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = useState(true)

  return (
    <>
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      {children}
    </>
  )
}