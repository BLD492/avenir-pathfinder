import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, Sparkles, Route as RouteIcon, ShieldCheck } from "lucide-react";
import { SITE_NAME } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${SITE_NAME} — Découvre qui tu es et où tu peux aller` },
      { name: "description", content: "Questionnaire gratuit pour les 16-30 ans : découvre tes forces et des métiers réalistes, avec ou sans diplôme." },
      { property: "og:title", content: SITE_NAME },
      { property: "og:description", content: "Découvre tes forces et des métiers réalistes, avec ou sans diplôme." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const etapes = [
  { n: "01", t: "Tu te racontes", d: "Ton parcours, ce que tu aimes, ce qui compte pour toi. 5 minutes, sans bonne ou mauvaise réponse." },
  { n: "02", t: "On analyse avec l'IA", d: "Appuyée sur le modèle RIASEC, les données de l'Onisep, de France Travail et des parcours réels." },
  { n: "03", t: "Tu repars avec un plan", d: "Ton portrait, 3 pistes de métiers, la réalité du terrain et une première étape à faire cette semaine." },
];

const engagements = [
  { icon: ShieldCheck, t: "Honnête", d: "Salaires, concurrence, contraintes : on te dit tout, sans enjoliver." },
  { icon: RouteIcon, t: "Ouvert à tous", d: "Pas de diplôme ? Alternance, apprentissage, formations courtes : il y a toujours un chemin." },
  { icon: Sparkles, t: "Motivant", d: "Chaque résultat se termine par une action concrète, à ta portée." },
];

function Index() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="bg-dawn text-secondary-foreground">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <span className="flex items-center gap-2 font-display text-xl font-semibold"><Compass className="size-6" />{SITE_NAME}</span>
          <Link to="/questionnaire" className="rounded-full border border-secondary-foreground/40 px-4 py-2 text-sm font-medium hover:bg-secondary-foreground/10">Commencer</Link>
        </nav>
        <div className="mx-auto max-w-6xl px-6 pb-28 pt-16 md:pt-24">
          <p className="mb-6 text-sm uppercase tracking-[0.2em] text-secondary-foreground/70">Pour les 16 – 30 ans · gratuit</p>
          <h1 className="max-w-3xl font-display text-5xl font-semibold leading-[1.05] md:text-7xl">Ton diplôme ne décide pas de ton avenir. <span className="text-accent">Toi, si.</span></h1>
          <p className="mt-8 max-w-xl text-lg text-secondary-foreground/85">Réponds à quelques questions sur toi. On t'aide à comprendre tes forces et à découvrir des métiers qui te ressemblent — avec la vérité sur ce qui t'attend.</p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link to="/questionnaire" className="rounded-full bg-primary px-7 py-4 text-base font-semibold text-primary-foreground shadow-soft transition hover:translate-y-[-2px]">Découvrir mon avenir →</Link>
            <span className="text-sm text-secondary-foreground/70">≈ 5 minutes · sans inscription</span>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="font-display text-3xl font-semibold md:text-4xl">Comment ça marche</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {etapes.map((e) => (
            <div key={e.n} className="rounded-2xl border bg-card p-8 shadow-soft">
              <span className="font-display text-4xl text-primary">{e.n}</span>
              <h3 className="mt-4 text-xl font-semibold">{e.t}</h3>
              <p className="mt-2 text-muted-foreground">{e.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-secondary text-secondary-foreground">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="font-display text-3xl font-semibold md:text-4xl">Notre promesse : la vérité, et un chemin.</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {engagements.map(({ icon: Icon, t, d }) => (
              <div key={t}>
                <Icon className="size-8 text-accent" />
                <h3 className="mt-4 text-xl font-semibold">{t}</h3>
                <p className="mt-2 text-secondary-foreground/75">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="font-display text-3xl leading-snug md:text-4xl">« Près d'un jeune sur deux ne travaille pas dans le domaine de ses études. Les parcours ne sont pas des lignes droites. »</p>
        <p className="mt-4 text-sm text-muted-foreground">Ordre de grandeur issu des enquêtes d'insertion du CEREQ</p>
        <Link to="/questionnaire" className="mt-10 inline-block rounded-full bg-primary px-7 py-4 font-semibold text-primary-foreground shadow-soft">Commencer le questionnaire</Link>
      </section>
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">{SITE_NAME} · Les résultats sont des pistes, pas des verdicts.</footer>
    </div>
  );
}
