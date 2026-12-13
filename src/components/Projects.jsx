const projects = [
  {
    title: "Facciamo Yoga Insieme",
    category: "Yoga e benessere",
    featured: true,
    description: "Per Monica Salvoni ho creato un sito dove scoprire le lezioni di yoga a Treviso e prenotare una prova via WhatsApp.",
    techs: ["React", "Tailwind CSS", "Vite", "Vercel"],
    link: "https://monicasalvoni.vercel.app/",
    background: "bg-gradient-to-br from-[#F2FAF7] via-[#CDE8DE] to-[#86BFAF]",
  },
  {
    title: "EdilNova",
    category: "Edilizia",
    description: "Un sito vetrina per presentare i servizi edili e i serramenti dell’impresa e facilitare il primo contatto con i clienti.",
    techs: ["React", "HTML", "CSS", "JavaScript", "Vercel"],
    link: "https://edilnova-site.vercel.app/",
    background: "bg-orange-100",
  },
  {
    title: "NovaInfissi",
    category: "Serramenti",
    description: "Dal catalogo al preventivo. Il calcolatore interattivo aiuta i visitatori a stimare il costo degli infissi.",
    techs: ["React", "Tailwind CSS", "Vite"],
    link: "https://nova-infissi.vercel.app/",
    background: "bg-sky-100",
  },
  {
    title: "New Hair Style",
    category: "Prenotazioni",
    description: "Un’applicazione per gestire i servizi del barber shop e permettere ai clienti di prenotare un appuntamento online.",
    techs: ["React", "Spring Boot", "MySQL", "Java"],
    link: "https://new-hair-style.vercel.app/",
    background: "bg-stone-200",
  },
  {
    title: "Rent-Car",
    category: "Mobilità",
    description: "Una piattaforma di noleggio che riunisce la gestione del parco auto e le richieste dei clienti.",
    techs: ["Java", "React", "Database SQL"],
    link: "https://rent-car-frontend-52em.onrender.com",
    background: "bg-indigo-100",
  },
];

function Preview({ project }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center overflow-hidden p-4 sm:p-5 ${project.background}`}>
      <div className="w-full overflow-hidden rounded-lg bg-white shadow-xl ring-1 ring-black/5 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105">
        <div className="flex items-center gap-1 border-b border-slate-100 px-3 py-2">
          {[1, 2, 3].map(n => <span key={n} className="h-1.5 w-1.5 rounded-full bg-slate-300" />)}
          <span className="ml-2 truncate text-[10px] text-slate-500">{new URL(project.link).hostname}</span>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden bg-slate-50">
          <iframe
            title={`Anteprima di ${project.title}`}
            src={project.link}
            tabIndex={-1}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-[300%] w-[300%] max-w-none origin-top-left scale-[0.33333334] border-0"
          />
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="scroll-mt-20 bg-white py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <header className="mb-10">
          <div className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-sky-700">
            <span className="h-0.5 w-9 bg-sky-500" /> Sviluppo web
          </div>
          <h2 id="projects-title" className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
            I miei progetti<span className="text-sky-500">.</span>
          </h2>
        </header>
        <div className="flex flex-wrap justify-center gap-6">
          {projects.map(project => (
            <article key={project.link} className="group flex w-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white transition-shadow hover:shadow-xl md:w-[calc(50%_-_0.75rem)] lg:w-[calc(33.333%_-_1rem)]">
              <Preview project={project} />
              <div className="flex flex-1 flex-col items-start p-5 sm:p-6">
                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-sky-700">
                  {project.featured ? "Ultimo progetto" : project.category}
                </p>
                <h3 className="mb-3 text-2xl font-bold tracking-tight text-slate-900">{project.title}</h3>
                <p className="mb-5 text-base leading-relaxed text-slate-600">{project.description}</p>
                <ul className="mb-7 flex flex-wrap gap-2" aria-label="Tecnologie">
                  {project.techs.map(tech => (
                    <li key={tech} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{tech}</li>
                  ))}
                </ul>
                <a href={project.link} target="_blank" rel="noopener noreferrer"
                  aria-label={`Visita il progetto ${project.title} in una nuova scheda`}
                  className="mt-auto inline-flex items-center gap-3 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600">
                  Visita il progetto <span aria-hidden="true" className="text-lg leading-none">↗</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
