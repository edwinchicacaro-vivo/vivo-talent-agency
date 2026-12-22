export default function Home() {
  return (
    <div className="min-h-screen bg-[#0B0A0F] text-white flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-4xl md:text-6xl font-serif mb-4">
        Vivo Talent Agency
      </h1>
      <p className="text-gray-400 max-w-lg mb-10">
        Plataforma de talento latinoamericano. Registro y perfil de artistas.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <a
          href="/register"
          className="bg-[#CB1F39] hover:bg-[#a81a30] px-8 py-3 rounded font-medium"
        >
          Postúlate como artista
        </a>
        <a
          href="/login"
          className="border border-white/30 hover:bg-white/10 px-8 py-3 rounded font-medium"
        >
          Iniciar sesión
        </a>
      </div>
    </div>
  )
}
