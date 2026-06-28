"use client"

import { useEffect, useRef } from "react"

export default function SplashScreen({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // auto close
  useEffect(() => {
    const timer = setTimeout(onDone, 3000)
    return () => clearTimeout(timer)
  }, [onDone])

  // particles
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let w = (canvas.width = window.innerWidth)
    let h = (canvas.height = window.innerHeight)

    const particles = Array.from({ length: 60 }).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2 + 1,
      dx: (Math.random() - 0.5) * 0.6,
      dy: (Math.random() - 0.5) * 0.6,
    }))

    const animate = () => {
      ctx.clearRect(0, 0, w, h)

      for (const p of particles) {
        p.x += p.dx
        p.y += p.dy

        if (p.x < 0 || p.x > w) p.dx *= -1
        if (p.y < 0 || p.y > h) p.dy *= -1

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = "rgba(255,255,255,0.5)"
        ctx.fill()
      }

      requestAnimationFrame(animate)
    }

    animate()

    const resize = () => {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }

    window.addEventListener("resize", resize)
    return () => window.removeEventListener("resize", resize)
  }, [])

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden">

      {/* 🌌 BACKGROUND IMAGE */}
      <div
        className="absolute inset-0 bg-center bg-cover scale-110 animate-bg"
        style={{
          backgroundImage: "url('/splash-bg.jpg')",
        }}
      />

      {/* DARK OVERLAY */}
      <div className="absolute inset-0 bg-black/80" />

      {/* PARTICLES */}
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* LOGO */}
      <div className="relative flex items-center justify-center animate-fadeIn">
        <svg
          viewBox="0 0 700 150"
          className="w-[85vw] max-w-3xl"
          style={{ overflow: "visible" }}
        >
          <text
            x="50%"
            y="110"
            textAnchor="middle"
            fontFamily="'Great Vibes', cursive"
            fontSize="110"
            fill="white"
            className="animate-draw neon-text"
          >
            Band.Store
          </text>
        </svg>
      </div>

      {/* STYLES */}
      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap');

        /* 🌊 background drift */
        .animate-bg {
          animation: bgMove 18s ease-in-out infinite alternate;
        }

        @keyframes bgMove {
          0% {
            transform: scale(1.1) translate3d(0px, 0px, 0);
          }
          50% {
            transform: scale(1.15) translate3d(-20px, 10px, 0);
          }
          100% {
            transform: scale(1.1) translate3d(15px, -10px, 0);
          }
        }

        /* ✨ entrance */
        .animate-draw {
          animation: draw 2.5s ease forwards;
        }

        @keyframes draw {
          from {
            opacity: 0;
            transform: translateY(6px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 1s ease-out forwards;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        /* ⚡ CLEAN NEON GLOW (no box edges) */
        .neon-text {
          filter:
            drop-shadow(0 0 4px rgba(255,255,255,0.9))
            drop-shadow(0 0 10px rgba(255,255,255,0.6))
            drop-shadow(0 0 18px rgba(255,255,255,0.35));

          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }
      `}</style>
    </div>
  )
}