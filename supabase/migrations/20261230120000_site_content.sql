-- Public site copy and images. Anyone can read. Only a superadmin can write.

create table if not exists public.site_content (
  key text primary key,
  page text not null,
  section text not null,
  kind text not null check (kind in ('text', 'textarea', 'image')),
  value_es text,
  value_en text,
  image_url text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create index if not exists site_content_page_section_idx
  on public.site_content (page, section);

alter table public.site_content enable row level security;

drop policy if exists site_content_select_public on public.site_content;
drop policy if exists site_content_insert_superadmin on public.site_content;
drop policy if exists site_content_update_superadmin on public.site_content;
drop policy if exists site_content_delete_superadmin on public.site_content;

create policy site_content_select_public
  on public.site_content for select
  to anon, authenticated
  using (true);

create policy site_content_insert_superadmin
  on public.site_content for insert
  to authenticated
  with check ((select public.is_superadmin()));

create policy site_content_update_superadmin
  on public.site_content for update
  to authenticated
  using ((select public.is_superadmin()))
  with check ((select public.is_superadmin()));

create policy site_content_delete_superadmin
  on public.site_content for delete
  to authenticated
  using ((select public.is_superadmin()));

grant select on table public.site_content to anon, authenticated;
grant insert, update, delete on table public.site_content to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-images',
  'site-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists site_images_select on storage.objects;
drop policy if exists site_images_insert on storage.objects;
drop policy if exists site_images_update on storage.objects;
drop policy if exists site_images_delete on storage.objects;

create policy site_images_select
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'site-images');

create policy site_images_insert
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'site-images' and (select public.is_superadmin()));

create policy site_images_update
  on storage.objects for update
  to authenticated
  using (bucket_id = 'site-images' and (select public.is_superadmin()))
  with check (bucket_id = 'site-images' and (select public.is_superadmin()));

create policy site_images_delete
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'site-images' and (select public.is_superadmin()));

insert into public.site_content (key, page, section, kind, value_es, value_en, image_url)
values
  ('nav.about', 'inicio', 'menu', 'text', 'Quiénes somos', 'About us', null),
  ('nav.talent', 'inicio', 'menu', 'text', 'Talento', 'Talent', null),
  ('nav.productions', 'inicio', 'menu', 'text', 'Producciones', 'Productions', null),
  ('nav.apply', 'inicio', 'menu', 'text', 'Postúlate como artista', 'Join the roster', null),
  ('nav.contact', 'inicio', 'menu', 'text', 'Contacto', 'Contact', null),
  ('hero.title', 'inicio', 'hero', 'text', 'Talento para los grandes', 'Talent for the world''s', null),
  ('hero.title_em', 'inicio', 'hero', 'text', 'escenarios del mundo.', 'greatest stages.', null),
  ('hero.body', 'inicio', 'hero', 'textarea', 'Más de 20 años conectando artistas y técnicos con cruceros, teatros, hoteles, festivales y parques temáticos internacionales.', 'Over 20 years connecting artists and technicians with international cruise lines, theatres, hotels, festivals and theme parks.', null),
  ('hero.cta_apply', 'inicio', 'hero', 'text', 'Postúlate como artista', 'Join the roster', null),
  ('hero.cta_talent', 'inicio', 'hero', 'text', 'Solicita un talento', 'Request talent', null),
  ('hero.cover.1', 'inicio', 'hero', 'image', 'Pareja de artistas con vestuario blanco', 'Artist duo in white costumes', '/media/vivo-dance-duo.jpeg'),
  ('hero.cover.2', 'inicio', 'hero', 'image', 'Artista en aro aéreo de Las Vegas Cabaret', 'Aerial hoop performer in Las Vegas Cabaret', '/media/vivo-aerial-hoop.jpg'),
  ('hero.cover.3', 'inicio', 'hero', 'image', 'Bailarinas con alas bajo luces violetas', 'Dancers with wings under violet lights', '/media/vivo-stage-violet.jpg'),
  ('hero.cover.4', 'inicio', 'hero', 'image', 'Trío de músicos de metales en escena', 'Brass trio performing on stage', '/media/vivo-brass-trio.webp'),
  ('hero.cover.5', 'inicio', 'hero', 'image', 'Bailarina de Garotas con plumas verdes y naranjas', 'Garotas dancer with green and orange feathers', '/media/vivo-garotas.jpg'),
  ('hero.cover.6', 'inicio', 'hero', 'image', 'Bailarina con vestido rojo y cinta roja en un escenario oscuro', 'Dancer in a red dress with a red ribbon on a dark stage', '/media/vivo-ribbon-dancer.webp'),
  ('hero.cover.7', 'inicio', 'hero', 'image', 'Elenco de Un Amor Hecho Salsa', 'Cast of Un Amor Hecho Salsa', '/media/vivo-salsa-cast.jpg'),
  ('hero.cover.8', 'inicio', 'hero', 'image', 'Bailarina de Un Amor Hecho Salsa', 'Dancer in Un Amor Hecho Salsa', '/media/vivo-salsa-solo.jpg'),
  ('hero.cover.9', 'inicio', 'hero', 'image', 'Artista de Cristal con maquillaje y tocado de cristales', 'Cristal performer with crystal makeup and headdress', '/media/vivo-cristal.jpg'),
  ('about.title', 'inicio', 'about', 'text', 'Quiénes somos', 'About us', null),
  ('about.p1', 'inicio', 'about', 'textarea', 'Somos una de las agencias de talento líderes del entretenimiento en Cali, Colombia. Creemos que las artes escénicas transforman espacios, emocionan a las audiencias y crean una conexión emocional profunda entre el artista y el público. Nuestra vocación es llevar el talento, la energía, el color y la profundidad artística de Colombia, Latinoamérica y el mundo a producciones de alto nivel internacional.', 'We are one of the leading talent agencies in entertainment in Cali, Colombia. We believe the performing arts transform spaces, move audiences and create a deep emotional connection between the artist and the public. Our calling is to bring the talent, energy, colour and artistic depth of Colombia, Latin America and the world to high-level international productions.', null),
  ('about.p2', 'inicio', 'about', 'textarea', 'Este liderazgo es fruto de más de 20 años de trayectoria artística. En estas dos décadas hemos formado a miles de artistas, hemos llevado nuestros espectáculos de gira por el mundo y hemos sido campeones en diversas competencias de danza, gracias a un gran equipo humano en las áreas artística, técnica, de vestuario y administrativa. Ese recorrido nos dejó nuestra mayor fortaleza: sabemos descubrir, preparar e impulsar el talento, y conocemos de primera mano lo que exige un escenario internacional.', 'This leadership is the fruit of over 20 years of artistic experience. Over these two decades we have trained thousands of artists, taken our shows on tour around the world and won championships in various dance competitions, thanks to a great human team across the artistic, technical, costume and administrative areas. That journey left us our greatest strength: we know how to discover, prepare and elevate talent, and we understand first-hand what an international stage demands.', null),
  ('about.values_eyebrow', 'inicio', 'about', 'text', 'Lo que nos define', 'What defines us', null),
  ('about.value1.title', 'inicio', 'about', 'text', 'Talento, disciplina y excelencia', 'Talent, discipline and excellence', null),
  ('about.value1.text', 'inicio', 'about', 'textarea', 'son nuestros pilares, porque el brillo en el escenario nace del trabajo serio detrás del telón, y así preparamos talento capaz de conquistar cualquier escenario del mundo.', 'are our pillars, because the brilliance on stage is born from serious work behind the curtain, and that is how we prepare talent able to conquer any stage in the world.', null),
  ('about.value2.title', 'inicio', 'about', 'text', 'Innovación con alma', 'Innovation with soul', null),
  ('about.value2.text', 'inicio', 'about', 'textarea', 'propuestas vibrantes, llenas de color, movimiento y frescura, que tocan corazones y elevan el estándar del entretenimiento internacional.', 'vibrant proposals full of colour, movement and freshness, that touch hearts and raise the standard of international entertainment.', null),
  ('about.value3.title', 'inicio', 'about', 'text', 'Cercanía real', 'Genuine closeness', null),
  ('about.value3.text', 'inicio', 'about', 'textarea', 'rigor profesional con calidez humana, en relaciones honestas y confiables con cada cliente y cada artista.', 'professional rigour with human warmth, in honest and trustworthy relationships with every client and every artist.', null),
  ('talent.eyebrow', 'inicio', 'talent', 'text', 'Nuestro talento', 'Our talent', null),
  ('talent.title', 'inicio', 'talent', 'text', 'Artistas y técnicos para cada', 'Performers and technicians for every', null),
  ('talent.title_em', 'inicio', 'talent', 'text', 'escenario', 'stage', null),
  ('talent.cat.dancers', 'inicio', 'talent', 'text', 'Bailarines', 'Dancers', null),
  ('talent.cat.musicians', 'inicio', 'talent', 'text', 'Músicos y Cantantes', 'Musicians & Singers', null),
  ('talent.cat.acrobats', 'inicio', 'talent', 'text', 'Acróbatas', 'Acrobats', null),
  ('talent.cat.technicians', 'inicio', 'talent', 'text', 'Técnicos', 'Technicians', null),
  ('talent.img.dancers', 'inicio', 'talent', 'image', 'Bailarines', 'Dancers', '/media/talent-dancers.jpg'),
  ('talent.img.musicians', 'inicio', 'talent', 'image', 'Músicos y cantantes', 'Musicians and singers', '/media/talent-singers.jpg'),
  ('talent.img.acrobats', 'inicio', 'talent', 'image', 'Acróbatas', 'Acrobats', '/media/acrobats-circus-33.jpg'),
  ('talent.img.technicians', 'inicio', 'talent', 'image', 'Técnicos de sonido y luces', 'Sound and lighting technicians', '/media/vivo-technicians.jpg'),
  ('talent.body', 'inicio', 'talent', 'textarea', 'Seleccionamos, preparamos y representamos a cada artista según los estándares y las necesidades de nuestros clientes y aliados, y cuidamos cada detalle hasta su llegada al escenario. Así, nuestros clientes encuentran artistas confiables, y nuestros artistas, una agencia que los representa con respeto, transparencia y visión internacional.', 'We select, prepare and represent every artist to the standards and needs of our clients and partners, and we care for every detail until they reach the stage. That way our clients find reliable artists, and our artists find an agency that represents them with respect, transparency and international vision.', null),
  ('talent.cta', 'inicio', 'talent', 'text', 'Solicita un talento', 'Request talent', null),
  ('prod.eyebrow', 'inicio', 'productions', 'text', 'CREACIÓN Y PRODUCCIÓN', 'CREATION AND PRODUCTION', null),
  ('prod.title', 'inicio', 'productions', 'text', 'Espectáculos creados', 'Shows created', null),
  ('prod.title_em', 'inicio', 'productions', 'text', 'a su medida', 'just for you', null),
  ('prod.intro', 'inicio', 'productions', 'textarea', 'Desde un solo artista hasta producciones completas de gran formato, creamos experiencias únicas e inolvidables para públicos exigentes de todo el mundo.', 'From a single artist to complete large-scale productions, we create unique, unforgettable experiences for discerning audiences around the world.', null),
  ('prod.image', 'inicio', 'productions', 'image', 'Artistas en escena con alas luminosas y luces teatrales', 'Performers on stage with luminous wings and theatrical lighting', '/media/vivo-production-stage.jpg'),
  ('prod.body', 'inicio', 'productions', 'textarea', 'El talento de nuestros artistas, el brillo de nuestros vestuarios, las luces y la magia que toma vida en cada escenario nos permiten crear espectáculos que permanecen en la memoria del público. Gracias a nuestra dirección artística y a nuestro equipo creativo, convertimos las necesidades de cada cliente en una puesta en escena llena de color, alegría, pasión y elegancia, donde fusionamos músicos, cantantes, actores, acróbatas y bailarines.', 'The talent of our artists, the sparkle of our costumes, the lights and the magic that comes alive on every stage allow us to create shows that stay in the audience''s memory. With our artistic direction and creative team, we turn each client''s needs into a staging full of colour, joy, passion and elegance, bringing together musicians, singers, actors, acrobats and dancers.', null),
  ('prod.creates_title', 'inicio', 'productions', 'text', 'Lo que creamos', 'What we create', null),
  ('prod.service1.title', 'inicio', 'productions', 'text', 'Concepto y dirección artística', 'Concept and artistic direction', null),
  ('prod.service1.text', 'inicio', 'productions', 'textarea', 'diseñamos la idea del espectáculo y la guiamos de principio a fin.', 'we design the show''s concept and guide it from start to finish.', null),
  ('prod.service2.title', 'inicio', 'productions', 'text', 'Coreografía y música', 'Choreography and music', null),
  ('prod.service2.text', 'inicio', 'productions', 'textarea', 'creamos coreografías y partituras originales para cada producción.', 'we create original choreography and musical scores for every production.', null),
  ('prod.service3.title', 'inicio', 'productions', 'text', 'Diseño y fabricación de vestuario', 'Costume design and creation', null),
  ('prod.service3.text', 'inicio', 'productions', 'textarea', 'vestuarios extravagantes y llenos de brillo, hechos a la medida de cada show.', 'extravagant, dazzling costumes, tailor-made for each show.', null),
  ('prod.service4.title', 'inicio', 'productions', 'text', 'Diseño de luces', 'Lighting design', null),
  ('prod.service4.text', 'inicio', 'productions', 'textarea', 'iluminación que transforma el escenario y potencia cada momento.', 'lighting that transforms the stage and enhances every moment.', null),
  ('prod.service5.title', 'inicio', 'productions', 'text', 'Elencos completos', 'Complete casts', null),
  ('prod.service5.text', 'inicio', 'productions', 'textarea', 'bailarines, cantantes, músicos, actores y acróbatas, en el formato que su evento requiera.', 'dancers, singers, musicians, actors and acrobats, in the format your event requires.', null),
  ('prod.closing', 'inicio', 'productions', 'textarea', 'Diseñamos espectáculos a la medida de cada cliente, con la calidad y el profesionalismo que exige la industria internacional del entretenimiento.', 'We design shows tailored to each client, with the quality and professionalism the international entertainment industry demands.', null),
  ('prod.cta', 'inicio', 'productions', 'text', 'Solicitar una propuesta', 'Request a proposal', null),
  ('post.eyebrow', 'postulate', 'intro', 'text', 'Portal de artistas', 'Artist portal', null),
  ('post.title', 'postulate', 'intro', 'text', 'Postúlate a nuestro', 'Apply to join our', null),
  ('post.title_em', 'postulate', 'intro', 'text', 'elenco internacional.', 'international roster.', null),
  ('post.body', 'postulate', 'intro', 'textarea', 'Crea tu cuenta y completa tu ficha de artista: datos, experiencia, fotos y videos. Nuestro equipo la revisa para contratos en cruceros, teatros, hoteles, festivales y parques temáticos.', 'Create your account and complete your artist profile: details, experience, photos and videos. Our team reviews it for contracts on cruise lines, theatres, hotels, festivals and theme parks.', null),
  ('post.cta', 'postulate', 'intro', 'text', 'Crear perfil artístico', 'Create artist profile', null),
  ('post.photo.1', 'postulate', 'strip', 'image', 'Pareja de salsa en un paso de baile', 'Salsa couple in a dance pose', '/media/postulate-salsa-pareja.webp'),
  ('post.photo.2', 'postulate', 'strip', 'image', 'Pareja de tango en un giro', 'Tango couple in a turn', '/media/postulate-tango-pareja.webp'),
  ('post.photo.3', 'postulate', 'strip', 'image', 'Artista de show con tocado de plumas', 'Show performer wearing a feather headdress', '/media/postulate-show-plumas.webp'),
  ('post.photo.4', 'postulate', 'strip', 'image', 'Bailarina de danza contemporánea', 'Contemporary dancer', '/media/postulate-danza-contemporanea.webp'),
  ('post.photo.5', 'postulate', 'strip', 'image', 'Presentador con micrófono en escena', 'Host with a microphone on stage', '/media/postulate-presentador.webp'),
  ('post.photo.6', 'postulate', 'strip', 'image', 'Artista caracterizado con sombrero y chaqueta de lentejuelas', 'Character performer in a hat and sequined jacket', '/media/postulate-personaje-sombrero.webp'),
  ('post.guide_eyebrow', 'postulate', 'guide', 'text', 'Guía rápida de audición', 'Quick audition guide', null),
  ('post.guide_title', 'postulate', 'guide', 'text', 'Cómo preparar tu audición y perfil', 'How to prepare your audition and profile', null),
  ('post.tip1.title', 'postulate', 'guide', 'text', 'Graba clips claros', 'Record clear clips', null),
  ('post.tip1.text', 'postulate', 'guide', 'textarea', 'Buena luz, cámara estable, cuerpo completo y sin filtros ni ediciones que oculten tu trabajo. Sonido limpio si cantas o tocas.', 'Good light, a steady camera, full body in frame and no filters or edits that hide your work. Clean sound if you sing or play.', null),
  ('post.tip2.title', 'postulate', 'guide', 'text', 'Súbelos a la nube', 'Upload them online', null),
  ('post.tip2.text', 'postulate', 'guide', 'textarea', 'Publica tus videos en YouTube, Vimeo o Google Drive y revisa que cualquiera con el enlace pueda verlos.', 'Post your videos on YouTube, Vimeo or Google Drive and check that anyone with the link can watch them.', null),
  ('post.tip3.title', 'postulate', 'guide', 'text', 'Pega los enlaces en tu ficha', 'Paste the links in your profile', null),
  ('post.tip3.text', 'postulate', 'guide', 'textarea', 'En tu perfil encontrarás un espacio para tus videos, fotos, CV y documentos.', 'In your profile you will find a space for your videos, photos, CV and documents.', null),
  ('post.tip4.title', 'postulate', 'guide', 'text', 'Un reel por especialidad', 'One reel per specialty', null),
  ('post.tip4.text', 'postulate', 'guide', 'textarea', 'Empieza con tu mejor momento, de 1 a 3 minutos. Si dominas varias disciplinas, muestra cada una por separado.', 'Open with your strongest moment, 1 to 3 minutes. If you master several disciplines, show each one separately.', null),
  ('post.ref_eyebrow', 'postulate', 'guide', 'text', 'Coreografías de referencia', 'Reference choreographies', null),
  ('post.ref_empty', 'postulate', 'guide', 'textarea', 'Muy pronto publicaremos aquí videos con coreografías de referencia para que prepares tu audición.', 'We will soon publish reference choreography videos here to help you prepare your audition.', null),
  ('post.form_eyebrow', 'postulate', 'form', 'text', 'Tu ficha de artista', 'Your artist profile', null),
  ('post.form_title', 'postulate', 'form', 'text', 'Crea tu cuenta y completa tu perfil', 'Create your account and complete your profile', null),
  ('post.form_body', 'postulate', 'form', 'textarea', 'El registro abre tu ficha de casting. Allí podrás guardar tus datos, subir fotos, pegar enlaces de video y adjuntar tu CV.', 'Registration opens your casting profile. There you can save your details, upload photos, paste video links and attach your CV.', null),
  ('post.form_cta', 'postulate', 'form', 'text', 'Postúlate como artista', 'Join the roster', null),
  ('post.form_login', 'postulate', 'form', 'text', 'Ya tengo cuenta', 'I already have an account', null),
  ('contact.tagline', 'contacto', 'footer', 'textarea', 'Talento para los grandes escenarios del mundo.', 'Talent for the world''s great stages.', null),
  ('contact.years', 'contacto', 'footer', 'textarea', 'Más de 20 años de trayectoria como Vivo Entretenimiento.', 'Over 20 years of experience as Vivo Entretenimiento.', null),
  ('contact.heading', 'contacto', 'footer', 'text', 'Contacto', 'Contact', null),
  ('contact.city', 'contacto', 'footer', 'text', 'Santiago de Cali, Colombia', 'Santiago de Cali, Colombia', null),
  ('contact.phone1.label', 'contacto', 'footer', 'text', 'Audiciones', 'Auditions', null),
  ('contact.phone1.display', 'contacto', 'footer', 'text', '+57 300 601 2736', '+57 300 601 2736', null),
  ('contact.phone2.label', 'contacto', 'footer', 'text', 'Información general', 'General information', null),
  ('contact.phone2.display', 'contacto', 'footer', 'text', '+57 318 775 2294', '+57 318 775 2294', null),
  ('contact.email1', 'contacto', 'footer', 'text', 'audiciones@vivoentretenimiento.co', 'audiciones@vivoentretenimiento.co', null),
  ('contact.email2', 'contacto', 'footer', 'text', 'paola.araque@vivoentretenimiento.co', 'paola.araque@vivoentretenimiento.co', null),
  ('contact.follow', 'contacto', 'footer', 'text', 'Síguenos', 'Follow us', null),
  ('contact.instagram', 'contacto', 'footer', 'text', '@vivotalentagency', '@vivotalentagency', null),
  ('contact.team', 'contacto', 'footer', 'text', 'Acceso equipo', 'Team login', null),
  ('contact.apply', 'contacto', 'footer', 'text', 'Postúlate como artista', 'Join the roster', null)
on conflict (key) do nothing;
