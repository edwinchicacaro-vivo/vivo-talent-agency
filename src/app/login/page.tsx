'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { SiteHeader } from '@/components/site/SiteHeader'
import { Button } from '@/components/ui/button'
import { useLang } from '@/i18n/lang'
import { checkIsAdmin } from '@/lib/auth'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()
  const { tr } = useLang()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setMessage(error.message === 'Failed to fetch' ? 'No pudimos conectar. Inténtalo de nuevo.' : error.message)
    } else {
      const next = new URLSearchParams(window.location.search).get('next')
      const admin = await checkIsAdmin()
      router.push(admin ? '/admin' : next && next.startsWith('/') ? next : '/perfil')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader page="artists" />
      <div className="flex min-h-screen items-center justify-center px-4 pt-24">
        <div className="w-full max-w-md border border-border bg-stage p-8">
          <p className="eyebrow">{tr("Acceso de artistas", "Artist access")}</p>
          <h1 className="mt-4 font-display text-4xl text-foreground">{tr("Iniciar sesión", "Sign in")}</h1>
          <p className="mt-3 text-muted-foreground">{tr("Accede a tu perfil de artista.", "Access your artist profile.")}</p>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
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
                className="w-full border border-input bg-background px-3 py-2 text-foreground"
              />
            </div>
            <Button type="submit" variant="lux" size="xl" disabled={loading} className="w-full">
              {loading ? tr("Entrando...", "Signing in...") : tr("Entrar", "Sign in")}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm">
            <Link href="/recuperar-contrasena" className="text-gold hover:underline">
              {tr("¿Olvidaste tu contraseña?", "Forgot your password?")}
            </Link>
          </p>

          {message && <p className="mt-4 text-center text-sm text-destructive">{message}</p>}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {tr("¿No tienes cuenta?", "Don't have an account?")}{' '}
            <Link href="/register" className="text-gold hover:underline">{tr("Regístrate", "Register")}</Link>
          </p>
          <p className="mt-3 text-center text-sm">
            <Link href="/crear-cuenta-equipo" className="text-gold hover:underline">
              {tr("Crear mi cuenta de equipo", "Create my team account")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
