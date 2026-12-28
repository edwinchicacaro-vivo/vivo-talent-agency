'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { SiteHeader } from '@/components/site/SiteHeader'
import { Button } from '@/components/ui/button'
import { useLang } from '@/i18n/lang'

type ArtistProfile = {
  id?: string
  user_id?: string
  status?: string
  full_name?: string | null
  artistic_name?: string | null
  phone_whatsapp?: string | null
  nationality?: string | null
  main_category?: string | null
  years_experience?: number | null
  photos?: string[] | null
  videos?: string[] | null
  cv_url?: string | null
}

export default function PerfilPage() {
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [profile, setProfile] = useState<ArtistProfile>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()
  const { tr } = useLang()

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
    if (!user) return
    setSaving(true)
    setMessage('')
    const { error } = await supabase
      .from('artist_profiles')
      .update(profile)
      .eq('user_id', user.id)

    setMessage(error ? 'Error al guardar: ' + error.message : 'Perfil guardado correctamente')
    setSaving(false)
  }

  function updateField<K extends keyof ArtistProfile>(field: K, value: ArtistProfile[K]) {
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

  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-foreground"

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader page="artists" />
        <div className="flex min-h-screen items-center justify-center text-foreground">
          {tr("Cargando perfil...", "Loading profile...")}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader page="artists" />
      <div className="mx-auto max-w-4xl px-5 pb-16 pt-32 lg:px-10">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="eyebrow">{tr("Portal de artistas", "Artist portal")}</p>
            <h1 className="mt-3 font-display text-4xl">{tr("Mi perfil de artista", "My artist profile")}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{user?.email}</p>
          </div>
          <Button
            variant="luxOutline"
            onClick={() => supabase.auth.signOut().then(() => router.push('/'))}
          >
            {tr("Cerrar sesión", "Sign out")}
          </Button>
        </div>

        <div className="space-y-8">
          <section className="border border-border bg-stage p-6">
            <h2 className="mb-4 font-display text-2xl">{tr("Datos personales", "Personal details")}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("Nombre completo", "Full name")}</label>
                <input value={profile.full_name || ''} onChange={(e) => updateField('full_name', e.target.value)} className={fieldClass} />
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("Nombre artístico", "Stage name")}</label>
                <input value={profile.artistic_name || ''} onChange={(e) => updateField('artistic_name', e.target.value)} className={fieldClass} />
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("Teléfono / WhatsApp", "Phone / WhatsApp")}</label>
                <input value={profile.phone_whatsapp || ''} onChange={(e) => updateField('phone_whatsapp', e.target.value)} className={fieldClass} />
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("Nacionalidad", "Nationality")}</label>
                <input value={profile.nationality || ''} onChange={(e) => updateField('nationality', e.target.value)} className={fieldClass} />
              </div>
            </div>
          </section>

          <section className="border border-border bg-stage p-6">
            <h2 className="mb-4 font-display text-2xl">{tr("Disciplina y disponibilidad", "Discipline and availability")}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("Categoría principal", "Main category")}</label>
                <select value={profile.main_category || ''} onChange={(e) => updateField('main_category', e.target.value)} className={fieldClass}>
                  <option value="">{tr("Selecciona...", "Select...")}</option>
                  <option value="bailarines">Bailarines</option>
                  <option value="samba_garotas">Samba, Garotas y Carnaval</option>
                  <option value="musicos_cantantes">Músicos y Cantantes</option>
                  <option value="acrobatas_circo">Acróbatas y Circo</option>
                  <option value="actores">Actores y Artistas Integrales</option>
                  <option value="tecnicos">Técnicos</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("Años de experiencia", "Years of experience")}</label>
                <input type="number" value={profile.years_experience || ''} onChange={(e) => updateField('years_experience', parseInt(e.target.value) || null)} className={fieldClass} />
              </div>
            </div>
          </section>

          <section className="border border-border bg-stage p-6">
            <h2 className="mb-4 font-display text-2xl">{tr("Fotos (hasta 10)", "Photos (up to 10)")}</h2>
            <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} disabled={uploading} className="text-sm" />
            <div className="mt-4 grid grid-cols-3 gap-2 md:grid-cols-5">
              {(profile.photos || []).map((url: string, i: number) => (
                // Artist uploads come from Supabase storage; keep a plain img so remote hosts stay flexible.
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={url} alt="" className="h-24 w-full object-cover" />
              ))}
            </div>
          </section>

          <section className="border border-border bg-stage p-6">
            <h2 className="mb-4 font-display text-2xl">{tr("Videos (hasta 10 enlaces)", "Videos (up to 10 links)")}</h2>
            <textarea
              placeholder={tr("Pega los enlaces (uno por línea)", "Paste the links (one per line)")}
              value={(profile.videos || []).join('\n')}
              onChange={(e) => updateField('videos', e.target.value.split('\n').filter(Boolean))}
              rows={4}
              className={fieldClass}
            />
          </section>

          <section className="border border-border bg-stage p-6">
            <h2 className="mb-4 font-display text-2xl">{tr("CV y documentos", "CV and documents")}</h2>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("CV (PDF)", "CV (PDF)")}</label>
                <input type="file" accept=".pdf" onChange={(e) => handleDocumentUpload(e, 'cv')} disabled={uploading} />
                {profile.cv_url && <p className="mt-1 text-xs text-success">{tr("CV subido", "CV uploaded")}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("Cédula / Documento", "ID document")}</label>
                <input type="file" accept=".pdf" onChange={(e) => handleDocumentUpload(e, 'cedula')} disabled={uploading} />
              </div>
              <div>
                <label className="mb-1 block text-sm text-foreground/80">{tr("Pasaporte", "Passport")}</label>
                <input type="file" accept=".pdf" onChange={(e) => handleDocumentUpload(e, 'pasaporte')} disabled={uploading} />
              </div>
            </div>
          </section>

          <Button onClick={handleSave} disabled={saving || uploading} variant="lux" size="xl">
            {saving ? tr("Guardando...", "Saving...") : uploading ? tr("Subiendo...", "Uploading...") : tr("Guardar perfil", "Save profile")}
          </Button>

          {message && <p className="text-sm text-muted-foreground">{message}</p>}
        </div>
      </div>
    </div>
  )
}
