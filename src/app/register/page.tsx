'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import { SiteHeader } from '@/components/site/SiteHeader'
import { PostulateBanner } from '@/components/site/PostulateBanner'
import { Button } from '@/components/ui/button'
import { useLang } from '@/i18n/lang'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const { tr } = useLang()

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setMessage(error.message === 'Failed to fetch' ? 'No pudimos conectar. Inténtalo de nuevo.' : error.message)
    } else {
      setMessage('Cuenta creada. Revisa tu correo para confirmar.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 pb-16 pt-28 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-10 lg:px-10 lg:pt-32">
        <PostulateBanner className="h-56 w-full lg:sticky lg:top-28 lg:h-[calc(100vh-8.5rem)]" />
        <div className="flex justify-center lg:justify-start lg:pt-6">
        <div className="w-full max-w-md border border-border bg-stage p-8">
          <p className="eyebrow">{tr("Portal de artistas", "Artist portal")}</p>
          <h1 className="mt-4 font-display text-4xl text-foreground">{tr("Postúlate como artista", "Join the roster")}</h1>
          <p className="mt-3 text-muted-foreground">{tr("Crea tu cuenta para completar tu perfil.", "Create your account to complete your profile.")}</p>

          <form onSubmit={handleRegister} className="mt-8 space-y-4">
            <div>
              <label className="mb-1 block text-sm text-foreground/80">{tr("Correo electrónico", "Email")}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-input bg-background px-3 py-2 text-foreground"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-foreground/80">{tr("Contraseña", "Password")}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full border border-input bg-background px-3 py-2 text-foreground"
              />
            </div>
            <Button type="submit" variant="lux" size="xl" disabled={loading} className="w-full">
              {loading ? tr("Creando cuenta...", "Creating account...") : tr("Crear cuenta", "Create account")}
            </Button>
          </form>

          {message && <p className="mt-4 text-center text-sm text-muted-foreground">{message}</p>}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {tr("¿Ya tienes cuenta?", "Already have an account?")}{' '}
            <Link href="/login" className="text-gold hover:underline">{tr("Inicia sesión", "Sign in")}</Link>
          </p>
        </div>
        </div>
      </div>
    </div>
  )
}
