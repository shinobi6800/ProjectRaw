"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { MessageCircle, Mail, Loader2, CheckCircle } from "lucide-react"

export default function SupportPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      })

      if (!res.ok) throw new Error("Failed to send message")

      setSent(true)
      setName("")
      setEmail("")
      setMessage("")
    } catch (err) {
      setError("Something went wrong. Try WhatsApp instead.")
    } finally {
      setLoading(false)
    }
  }

  const whatsappUrl = `https://wa.me/233532758188?text=${encodeURIComponent(
    "Hi! I need help with my order on Bandstore."
  )}`

  return (
    <div className="container mx-auto px-4 py-10 max-w-xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Support</h1>
        <p className="text-muted-foreground text-sm">
          Got an issue? Reach out and we'll get back to you.
        </p>
      </div>

      {/* WhatsApp Button */}
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
        <Button className="w-full h-12 text-base gap-2 bg-green-500 hover:bg-green-600 text-white">
          <MessageCircle className="h-5 w-5" />
          Chat on WhatsApp
        </Button>
      </a>

      <div className="flex items-center gap-3">
        <div className="flex-1 border-t" />
        <span className="text-xs text-muted-foreground">or send a message</span>
        <div className="flex-1 border-t" />
      </div>

      {/* Contact Form */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Contact Us
          </CardTitle>
        </CardHeader>

        <CardContent>
          {sent ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
              <CheckCircle className="h-12 w-12 text-green-500" />
              <p className="font-medium">Message sent!</p>
              <p className="text-sm text-muted-foreground">
                We'll get back to you at {email} as soon as possible.
              </p>
              <Button variant="outline" onClick={() => setSent(false)}>
                Send another
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea
                  placeholder="Describe your issue..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  required
                />
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <Button type="submit" disabled={loading} className="w-full h-12">
                {loading ? <Loader2 className="animate-spin h-4 w-4" /> : "Send Message"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        You can also email us directly at{" "}
        <a href="mailto:nigelxmk1@gmail.com" className="underline">
          nigelxmk1@gmail.com
        </a>
      </p>
    </div>
  )
}