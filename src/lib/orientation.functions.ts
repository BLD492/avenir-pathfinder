import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";

const ProfileSchema = z.object({
  prenom: z.string().min(1).max(60),
  nom: z.string().max(60),
  age: z.number().int().min(16).max(30),
  ville: z.string().max(80),
  situation: z.string().max(80),
  cursus: z.string().max(400),
  interets: z.array(z.string().max(60)).max(20),
  activites: z.string().max(600),
  valeurs: z.array(z.string().max(60)).max(12),
  environnement: z.string().max(80),
  contraintes: z.string().max(400),
  reve: z.string().max(400),
});
export type Profile = z.infer<typeof ProfileSchema>;

const piste = {
  type: "object",
  additionalProperties: false,
  required: ["metier", "pourquoi", "realite", "acces", "premiere_etape", "temoignage"],
  properties: {
    metier: { type: "string" },
    pourquoi: { type: "string" },
    realite: { type: "string" },
    acces: { type: "string" },
    premiere_etape: { type: "string" },
    temoignage: { type: "string" },
  },
} as const;

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["archetype", "portrait", "forces", "pistes", "vigilance", "mot_de_fin"],
  properties: {
    archetype: { type: "string" },
    portrait: { type: "string" },
    forces: { type: "array", items: { type: "string" } },
    pistes: { type: "array", items: piste },
    vigilance: { type: "string" },
    mot_de_fin: { type: "string" },
  },
} as const;

export type Piste = { metier: string; pourquoi: string; realite: string; acces: string; premiere_etape: string; temoignage: string };
export type Resultat = { archetype: string; portrait: string; forces: string[]; pistes: Piste[]; vigilance: string; mot_de_fin: string };

const INSTRUCTIONS = `Tu es un conseiller d'orientation bienveillant et lucide pour les 16-30 ans en France.
Base-toi sur des connaissances établies : modèle RIASEC de Holland, données de l'Onisep, France Travail, DARES, Apec, CEREQ (insertion, salaires, métiers en tension), et sur des parcours réels typiques.
Règles : sois réaliste (salaires médians, concurrence, difficultés), ne donne jamais de faux espoirs, mais ne démotive jamais : montre toujours un chemin concret, y compris sans diplôme (alternance, apprentissage, VAE, formations courtes, reconversion).
Tutoie la personne, utilise son prénom. Propose exactement 3 pistes de métiers variées, 3 à 4 forces. "temoignage" : un parcours type réaliste résumé (anonyme, présenté comme représentatif, pas comme une citation réelle). "realite" : salaire de départ indicatif, débouchés, contraintes. Réponds en français, phrases courtes.`;

export const analyserProfil = createServerFn({ method: "POST" })
  .inputValidator((d) => ProfileSchema.parse(d))
  .handler(async ({ data }): Promise<{ resultat: Resultat | null; error?: string }> => {
    try {
      const res = await generateResponse({
        model: "openai/gpt-6.1-sol",
        instructions: INSTRUCTIONS,
        input: `Profil :\n${JSON.stringify(data, null, 2)}`,
        text: { format: { type: "json_schema", name: "orientation", schema, strict: true } },
      });
      let txt = "";
      for (const item of res.output ?? []) {
        if (item.type === "message") {
          for (const c of item.content) if (c.type === "output_text") txt += c.text;
        }
      }
      return { resultat: JSON.parse(txt) as Resultat };
    } catch (e) {
      console.error(e instanceof GatewayError ? `${e.code} ${e.httpStatus}` : e);
      return { resultat: null, error: "L'analyse n'a pas pu aboutir. Réessaie dans un instant." };
    }
  });
