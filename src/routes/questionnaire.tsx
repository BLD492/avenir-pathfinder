import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Compass, ArrowLeft, Loader2 } from "lucide-react";
import { analyserProfil, type Profile, type Resultat } from "@/lib/orientation.functions";
import { SITE_NAME } from "@/lib/site";

export const Route = createFileRoute("/questionnaire")({
  head: () => ({
    meta: [
      { title: `Questionnaire — ${SITE_NAME}` },
      { name: "description", content: "Réponds à quelques questions et découvre tes forces et des métiers réalistes." },
      { property: "og:title", content: `Questionnaire — ${SITE_NAME}` },
      { property: "og:description", content: "Découvre tes forces et des métiers réalistes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Questionnaire,
});

const INTERETS = ["Créer / dessiner", "Tech & numérique", "Aider les autres", "Nature & animaux", "Bricoler / réparer", "Sport", "Commerce / vendre", "Cuisine", "Musique / vidéo", "Sciences", "Écrire / raconter", "Organiser / gérer", "Voyager", "Jeux vidéo", "Mode & beauté", "Défendre une cause"];
const VALEURS = ["Bien gagner ma vie", "Être utile", "Liberté / autonomie", "Sécurité de l'emploi", "Créativité", "Reconnaissance", "Équilibre vie perso", "Travail en équipe"];
const SITUATIONS = ["Lycéen·ne", "Étudiant·e", "En formation / alternance", "En emploi", "En recherche d'emploi", "Sans activité pour l'instant"];
const ENVIRONNEMENTS = ["Bureau", "Extérieur", "Atelier / terrain", "Au contact du public", "Télétravail", "Peu importe"];

const vide: Profile = { prenom: "", nom: "", age: 18, ville: "", situation: "", cursus: "", interets: [], activites: "", valeurs: [], environnement: "", contraintes: "", reve: "" };
const ETAPES = ["Toi", "Ton parcours", "Ce que tu aimes", "Ce qui compte", "Tes envies"];

const input = "w-full rounded-xl border bg-card px-4 py-3 outline-hidden focus:ring-3 focus:ring-ring/40";

function Chips({ options, value, onChange, max }: { options: string[]; value: string[]; onChange: (v: string[]) => void; max: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button type="button" key={o} aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o) : value.length < max ? [...value, o] : value)}
            className={`rounded-full border px-4 py-2 text-sm transition ${on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}>{o}</button>
        );
      })}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-2 block font-medium">{label}</span>{children}</label>;
}

function Questionnaire() {
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>(vide);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((s) => ({ ...s, [k]: v }));
  const analyser = useServerFn(analyserProfil);
  const m = useMutation({ mutationFn: (d: Profile) => analyser({ data: d }) });

  const valide = [p.prenom.trim() !== "" && p.age >= 16 && p.age <= 30, p.situation !== "", p.interets.length > 0, p.valeurs.length > 0, true][step];

  if (m.data?.resultat) return <Resultats r={m.data.resultat} prenom={p.prenom} onRestart={() => { m.reset(); setStep(0); }} />;

  return (
    <div className="min-h-screen bg-background font-sans">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold"><Compass className="size-5 text-primary" />{SITE_NAME}</Link>
        <span className="text-sm text-muted-foreground">Étape {step + 1} / {ETAPES.length}</span>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-24">
        <div className="mb-10 flex gap-2">{ETAPES.map((e, i) => <div key={e} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-muted"}`} />)}</div>
        {m.isPending ? (
          <div className="flex flex-col items-center py-24 text-center">
            <Loader2 className="size-10 animate-spin text-primary" />
            <p className="mt-6 font-display text-2xl">On analyse ton profil, {p.prenom}…</p>
            <p className="mt-2 text-muted-foreground">On croise tes réponses avec des données réelles sur les métiers. Ça prend quelques secondes.</p>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); if (!valide) return; if (step < ETAPES.length - 1) setStep(step + 1); else m.mutate(p); }} className="space-y-6">
            <h1 className="font-display text-4xl font-semibold">{ETAPES[step]}</h1>
            {step === 0 && <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Prénom *"><input className={input} value={p.prenom} onChange={(e) => set("prenom", e.target.value)} /></Field>
                <Field label="Nom"><input className={input} value={p.nom} onChange={(e) => set("nom", e.target.value)} /></Field>
                <Field label="Âge (16 à 30 ans) *"><input type="number" min={16} max={30} className={input} value={p.age} onChange={(e) => set("age", Number(e.target.value))} /></Field>
                <Field label="Ville"><input className={input} value={p.ville} onChange={(e) => set("ville", e.target.value)} /></Field>
              </div>
            </>}
            {step === 1 && <>
              <Field label="Ta situation actuelle *"><Chips options={SITUATIONS} value={p.situation ? [p.situation] : []} onChange={(v) => set("situation", v.at(-1) ?? "")} max={2} /></Field>
              <Field label="Ton parcours scolaire (diplômes, écoles, arrêts… tout compte)"><textarea rows={4} className={input} placeholder="Ex : bac pro commerce, arrêté en 1re année de BTS…" value={p.cursus} onChange={(e) => set("cursus", e.target.value)} /></Field>
            </>}
            {step === 2 && <>
              <Field label="Qu'est-ce qui t'attire ? (jusqu'à 6) *"><Chips options={INTERETS} value={p.interets} onChange={(v) => set("interets", v)} max={6} /></Field>
              <Field label="Ce que tu fais quand personne ne t'oblige (loisirs, jobs, bénévolat…)"><textarea rows={3} className={input} value={p.activites} onChange={(e) => set("activites", e.target.value)} /></Field>
            </>}
            {step === 3 && <>
              <Field label="Ce qui compte le plus pour toi dans un travail (jusqu'à 3) *"><Chips options={VALEURS} value={p.valeurs} onChange={(v) => set("valeurs", v)} max={3} /></Field>
              <Field label="Où te vois-tu travailler ?"><Chips options={ENVIRONNEMENTS} value={p.environnement ? [p.environnement] : []} onChange={(v) => set("environnement", v.at(-1) ?? "")} max={2} /></Field>
            </>}
            {step === 4 && <>
              <Field label="Un rêve, un métier qui t'a déjà fait envie ?"><textarea rows={3} className={input} value={p.reve} onChange={(e) => set("reve", e.target.value)} /></Field>
              <Field label="Tes contraintes (mobilité, budget, santé, famille…)"><textarea rows={3} className={input} value={p.contraintes} onChange={(e) => set("contraintes", e.target.value)} /></Field>
            </>}
            {m.data?.error && <p className="rounded-xl bg-destructive/10 p-4 text-destructive">{m.data.error}</p>}
            <div className="flex items-center justify-between pt-4">
              {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className="flex items-center gap-1 text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Retour</button> : <span />}
              <button type="submit" disabled={!valide} className="rounded-full bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-soft disabled:opacity-40">{step < ETAPES.length - 1 ? "Continuer" : "Découvrir mes résultats"}</button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

function Resultats({ r, prenom, onRestart }: { r: Resultat; prenom: string; onRestart: () => void }) {
  return (
    <div className="min-h-screen bg-background font-sans">
      <header className="bg-dawn px-6 pb-20 pt-10 text-secondary-foreground">
        <div className="mx-auto max-w-4xl">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold"><Compass className="size-5" />{SITE_NAME}</Link>
          <p className="mt-14 text-sm uppercase tracking-[0.2em] text-secondary-foreground/70">Ton profil, {prenom}</p>
          <h1 className="mt-3 font-display text-5xl font-semibold">{r.archetype}</h1>
          <p className="mt-6 max-w-2xl text-lg text-secondary-foreground/85">{r.portrait}</p>
          <div className="mt-8 flex flex-wrap gap-2">{r.forces.map((f) => <span key={f} className="rounded-full bg-secondary-foreground/15 px-4 py-2 text-sm">{f}</span>)}</div>
        </div>
      </header>
      <main className="mx-auto -mt-10 max-w-4xl space-y-6 px-6 pb-24">
        {r.pistes.map((pi, i) => (
          <article key={pi.metier} className="rounded-2xl border bg-card p-8 shadow-soft">
            <span className="font-display text-primary">Piste {i + 1}</span>
            <h2 className="mt-1 font-display text-3xl font-semibold">{pi.metier}</h2>
            <p className="mt-3">{pi.pourquoi}</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-muted p-4"><h3 className="font-semibold">La réalité du terrain</h3><p className="mt-1 text-sm text-muted-foreground">{pi.realite}</p></div>
              <div className="rounded-xl bg-muted p-4"><h3 className="font-semibold">Comment y accéder</h3><p className="mt-1 text-sm text-muted-foreground">{pi.acces}</p></div>
            </div>
            <p className="mt-4 border-l-2 border-accent pl-4 text-sm italic text-muted-foreground">Parcours type : {pi.temoignage}</p>
            <p className="mt-4 rounded-xl bg-accent/40 p-4 text-sm"><strong>Cette semaine :</strong> {pi.premiere_etape}</p>
          </article>
        ))}
        <div className="rounded-2xl border p-6"><h3 className="font-semibold">À garder en tête</h3><p className="mt-1 text-muted-foreground">{r.vigilance}</p></div>
        <p className="text-center font-display text-2xl">{r.mot_de_fin}</p>
        <p className="text-center text-xs text-muted-foreground">Ces résultats sont des pistes générées par une IA à partir de données publiques sur l'emploi. Vérifie-les avec un conseiller (Mission locale, CIO, France Travail).</p>
        <div className="text-center"><button onClick={onRestart} className="rounded-full border px-6 py-3 font-medium hover:bg-muted">Refaire le questionnaire</button></div>
      </main>
    </div>
  );
}
