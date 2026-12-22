'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setMessage(error.message)
    } else {
      router.push('/perfil')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0B0A0F] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-black/50 border border-white/10 rounded-xl p-8">
        <h1 className="text-3xl font-serif text-white mb-2">Iniciar sesión</h1>
        <p className="text-gray-400 mb-6">Accede a tu perfil de artista.</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-black/50 border border-white/20 rounded px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-black/50 border border-white/20 rounded px-3 py-2 text-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#CB1F39] hover:bg-[#a81a30] text-white py-3 rounded font-medium"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        {message && <p className="mt-4 text-sm text-center text-red-400">{message}</p>}

        <p className="mt-6 text-center text-sm text-gray-400">
          ¿No tienes cuenta?{' '}
          <a href="/register" className="text-[#F5A623] hover:underline">Regístrate</a>
        </p>
      </div>
    </div>
  )
}
