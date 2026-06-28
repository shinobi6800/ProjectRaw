"use client"

import Link from "next/link"
import { Instagram, Music2, Ghost } from "lucide-react"

export default function Footer() {
  return (
    <footer className="w-full border-t bg-background border-border mt-20">
      <div className="container mx-auto px-6 py-10">
        
        {/* Top Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">

          {/* Brand */}
          <div className="text-center md:text-left">
            <h2 className="text-lg font-semibold tracking-wide">
              Bandstore
            </h2>
            <p className="text-sm text-muted-foreground">
              Powered by  Buy It
            </p>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-6">
            <Link
              href="#"
              className="text-muted-foreground hover:text-foreground transition"
            >
              <Instagram className="h-5 w-5" />
            </Link>

            {/* TikTok substitute icon */}
            <Link
              href="#"
              className="text-muted-foreground hover:text-foreground transition"
            >
              <Music2 className="h-5 w-5" />
            </Link>

            {/* Snapchat substitute icon */}
            <Link
              href="#"
              className="text-muted-foreground hover:text-foreground transition"
            >
              <Ghost className="h-5 w-5" />
            </Link>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-8 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          © 2026 BuyIt . All rights reserved.
        </div>
      </div>
    </footer>
  )
}
