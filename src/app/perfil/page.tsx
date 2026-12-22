'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function PerfilPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)

      const { data: existing } = await supabase
        .from('artist_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (existing) {
        setProfile(existing)
      } else {
        const { data: newProfile } = await supabase
          .from('artist_profiles')
          .insert({ user_id: user.id, status: 'nuevo' })
          .select()
          .single()
        setProfile(newProfile || {})
      }
      setLoading(false)
    }
    load()
  }, [router])

  async function handleSave() {
    setSaving(true)
    setMessage('')
    const { error } = await supabase
      .from('artist_profiles')
      .update(profile)
      .eq('user_id', user.id)

    setMessage(error ? 'Error al guardar: ' + error.message : 'Perfil guardado correctamente')
    setSaving(false)
  }

  function updateField(field: string, value: any) {
    setProfile({ ...profile, [field]: value })
  }

  async function uploadFile(file: File, bucket: string) {
    if (!user) return null
    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}/${Date.now()}.${fileExt}`
    const { error } = await supabase.storage.from(bucket).upload(fileName, file)
    if (error) {
      setMessage('Error al subir archivo: ' + error.message)
      return null
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName)
    return data.publicUrl
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return
    setUploading(true)
    const urls: string[] = []
    for (const file of Array.from(files).slice(0, 10)) {
      const url = await uploadFile(file, 'artist-photos')
      if (url) urls.push(url)
    }
    updateField('photos', [...(profile.photos || []), ...urls].slice(0, 10))
    setUploading(false)
    setMessage('Fotos subidas')
  }

  async function handleDocumentUpload(e: React.ChangeEvent<HTMLInputElement>, type: string) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const url = await uploadFile(file, 'artist-documents')
    if (url) {
      if (type === 'cv') {
        updateField('cv_url', url)
      } else {
        // Guardar en artist_documents
        await supabase.from('artist_documents').insert({
          artist_id: profile.id,
          document_type: type,
          file_name: file.name,
          file_url: url
        })
      }
      setMessage('Documento subido')
    }
    setUploading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0A0F] flex items-center justify-center text-white">
        Cargando perfil...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0B0A0F] text-white p-6 md:p-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-serif">Mi perfil de artista</h1>
            <p className="text-gray-400 text-sm">{user?.email}</p>
          </div>
          <button
            onClick={() => supabase.auth.signOut().then(() => router.push('/'))}
            className="text-sm text-gray-400 hover:text-white border border-white/20 px-4 py-2 rounded"
          >
            Cerrar sesión
          </button>
        </div>

        <div className="space-y-8">
          {/* Datos personales */}
          <section className="bg-black/40 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-serif mb-4">Datos personales</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">Nombre completo</label>
                <input value={profile.full_name || ''} onChange={(e) => updateField('full_name', e.target.value)} className="w-full bg-black/50 border border-white/20 rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Nombre artístico</label>
                <input value={profile.artistic_name || ''} onChange={(e) => updateField('artistic_name', e.target.value)} className="w-full bg-black/50 border border-white/20 rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Teléfono / WhatsApp</label>
                <input value={profile.phone_whatsapp || ''} onChange={(e) => updateField('phone_whatsapp', e.target.value)} className="w-full bg-black/50 border border-white/20 rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Nacionalidad</label>
                <input value={profile.nationality || ''} onChange={(e) => updateField('nationality', e.target.value)} className="w-full bg-black/50 border border-white/20 rounded px-3 py-2" />
              </div>
            </div>
          </section>

          {/* Disciplina */}
          <section className="bg-black/40 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-serif mb-4">Disciplina y disponibilidad</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">Categoría principal</label>
                <select value={profile.main_category || ''} onChange={(e) => updateField('main_category', e.target.value)} className="w-full bg-black/50 border border-white/20 rounded px-3 py-2">
                  <option value="">Selecciona...</option>
                  <option value="bailarines">Bailarines</option>
                  <option value="samba_garotas">Samba, Garotas y Carnaval</option>
                  <option value="musicos_cantantes">Músicos y Cantantes</option>
                  <option value="acrobatas_circo">Acróbatas y Circo</option>
                  <option value="actores">Actores y Artistas Integrales</option>
                  <option value="tecnicos">Técnicos</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Años de experiencia</label>
                <input type="number" value={profile.years_experience || ''} onChange={(e) => updateField('years_experience', parseInt(e.target.value) || null)} className="w-full bg-black/50 border border-white/20 rounded px-3 py-2" />
              </div>
            </div>
          </section>

          {/* Fotos */}
          <section className="bg-black/40 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-serif mb-4">Fotos (hasta 10)</h2>
            <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} disabled={uploading} className="text-sm" />
            <div className="grid grid-cols-3 md:grid-cols-5 gap-2 mt-4">
              {(profile.photos || []).map((url: string, i: number) => (
                <img key={i} src={url} alt="" className="w-full h-24 object-cover rounded" />
              ))}
            </div>
          </section>

          {/* Videos */}
          <section className="bg-black/40 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-serif mb-4">Videos (hasta 10 enlaces)</h2>
            <textarea
              placeholder="Pega los enlaces (uno por línea)"
              value={(profile.videos || []).join('\n')}
              onChange={(e) => updateField('videos', e.target.value.split('\n').filter(Boolean))}
              rows={4}
              className="w-full bg-black/50 border border-white/20 rounded px-3 py-2"
            />
          </section>

          {/* Documentos */}
          <section className="bg-black/40 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-serif mb-4">CV y documentos</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-300 mb-1">CV (PDF)</label>
                <input type="file" accept=".pdf" onChange={(e) => handleDocumentUpload(e, 'cv')} disabled={uploading} />
                {profile.cv_url && <p className="text-xs text-green-400 mt-1">CV subido</p>}
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Cédula / Documento</label>
                <input type="file" accept=".pdf" onChange={(e) => handleDocumentUpload(e, 'cedula')} disabled={uploading} />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Pasaporte</label>
                <input type="file" accept=".pdf" onChange={(e) => handleDocumentUpload(e, 'pasaporte')} disabled={uploading} />
              </div>
            </div>
          </section>

          <button onClick={handleSave} disabled={saving || uploading} className="bg-[#CB1F39] hover:bg-[#a81a30] px-8 py-3 rounded font-medium">
            {saving ? 'Guardando...' : uploading ? 'Subiendo...' : 'Guardar perfil'}
          </button>

          {message && <p className="text-sm text-gray-300">{message}</p>}
        </div>
      </div>
    </div>
  )
}
