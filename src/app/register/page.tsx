'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Cuenta creada. Revisa tu correo para confirmar.')
      // Opcional: redirigir al perfil
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0B0A0F] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-black/50 border border-white/10 rounded-xl p-8">
        <h1 className="text-3xl font-serif text-white mb-2">Postúlate como artista</h1>
        <p className="text-gray-400 mb-6">Crea tu cuenta para completar tu perfil.</p>

        <form onSubmit={handleRegister} className="space-y-4">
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
              minLength={6}
              className="w-full bg-black/50 border border-white/20 rounded px-3 py-2 text-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#CB1F39] hover:bg-[#a81a30] text-white py-3 rounded font-medium"
          >
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        {message && <p className="mt-4 text-sm text-center text-gray-300">{message}</p>}
      </div>
    </div>
  )
}
