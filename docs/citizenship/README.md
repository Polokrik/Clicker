# Parcours citoyenneté — référentiel et état d'avancement

Dernière vérification : 2026-12-21. Cahier de référence : fourni par Paul le 2026-12-21 (synthèse des
exigences en fin de document).

## Ce que contient l'application aujourd'hui

| Élément | État | Où |
|---|---|---|
| 14 notions de l'annexe I, avec la colonne « Connaissances » complète | Importé (transcription manuelle d'images, à recontrôler sur Légifrance) | `src/civic/data/notions.json` |
| Répartition des 40 questions par notion (28 connaissances) et par domaine (12 situations) | Importé (manuel FEI, p. 6) | `src/civic/data/notions.json` |
| 259 intitulés officiels de questions de connaissance | Importé ; 15 intitulés en image transcrits à la main | `src/civic/data/official-questions.json` |
| Exercices d'entraînement | 151 (≥ 2× le quota de chaque notion ; 18 situations par domaine), **rédigés par l'application, statut brouillon** | `src/civic/data/exercises.json` |
| Examen blanc 40 questions / 45 min / 32 pour réussir, répartition exacte | Fait | `src/engine/civic.ts` |
| Séance du jour (erreurs d'abord, puis notions faibles), répétition espacée | Fait | `src/engine/civic.ts` |
| Catalogue des sources avec statut et date de vérification | Fait | `src/civic/data/sources.json` |
| Français : test de niveau A2 → B2 (une question par règle) | Fait ; ouvre directement le niveau suivant | `src/ui/screens/PlacementScreen.tsx` |
| Français : 26 règles de l'A2 au B2 (208 cartes), dont 6 règles B2 (connecteurs, hypothèse, discours rapporté, relatifs, écrit formel, subjonctif avancé) et un lot 3 : négation, futur, pronoms compléments, imparfait/passé composé, comparatifs, vocabulaire administratif, passif et gérondif, accord du participe avec avoir | Fait, **rédigé par l'application, à relire** | `src/content/packs/en-fr/veins/b2_*.json` |
| Français : séance du jour (~12 min : révisions, règle du jour, exercices corrigés) | Fait | `src/engine/frenchSession.ts` |
| Français : compréhension écrite, 24 textes originaux A2 → B2, 65 QCM justifiés par un extrait du texte ; épreuves chronométrées formats TCF (25 q / 35 min) et TEF (20 q / 30 min), textes tirés au hasard par niveau | Fait, **rédigé par l'application, à relire** | `src/reading/data/fr.json` |
| Français : expression écrite, 12 sujets originaux aux formats TCF IRN (3 tâches), TEF IRN (sections A/B) et DELF B2 (250 mots), simulation chronométrée, vérifications automatiques (longueur, connecteurs, registre, langage SMS, répétitions), auto-évaluation sur les 5 critères publics du DELF, modèle de réponse | Fait, **rédigé par l'application, à relire** ; pas de correction automatique de la langue | `src/writing/data/fr.json` |
| Français : compréhension orale, documents A2 → B2 (annonces, messages, dialogues, reportages, interviews, débats), QCM justifiés par le script, transcription après réponse ; épreuve au format TCF (25 questions, 20 min, une seule écoute par document) | Fait ; 16 documents, 38 QCM ; audio Voice Studio pour les 16 (3,2 Mo, disponibles hors ligne) ; [procédure](audio.md) | `src/oral/data/comprehension.json` |
| Français : expression orale, 6 sujets (TCF 3 tâches, TEF A/B, DELF monologue + interaction), chrono, préparation, enregistrement local de la voix, liste de vérification, expressions utiles | Fait, **rédigé par l'application, à relire** | `src/oral/data/expression.json` |
| Entretien d'assimilation | **Non commencé** | — |
| Veille réglementaire automatisée | **Non commencé** | — |

## Règles respectées

- Un intitulé officiel et une question créée par l'application ne sont jamais confondus : chaque
  exercice porte `type` (`official_stem` = intitulé officiel, réponses rédigées par l'application ;
  `original_situation` = mise en situation originale), `origin: application` et `review_status: draft`.
  L'interface affiche ces mentions sur chaque question.
- Les propositions de réponse officielles ne sont pas publiées : aucune n'est présentée comme telle.
- Les mises en situation officielles ne sont pas publiques : les 16 situations sont originales.
- Un résultat d'examen blanc est présenté comme un entraînement, jamais comme une certification.
- Un quota d'examen impossible à remplir est signalé, jamais complété par d'autres questions.

## À faire avant tout usage au-delà de l'entraînement

1. Relire et valider les 151 exercices (passer `review_status` à `validated` exercice par exercice).
2. Recontrôler la transcription de l'annexe I sur le texte Légifrance (accès automatisé refusé : HTTP 403).
3. Recontrôler les 15 intitulés transcrits depuis des images (`extraction: manual_from_image`).
4. Lire les mentions légales du ministère (HTTP 403) avant toute republication de leurs documents.
5. Livret du citoyen et Charte : documents en images, à passer en reconnaissance de caractères avant
   d'en tirer des fiches ou des exercices.

## Mettre à jour le référentiel

- Intitulés officiels : `python3 -I scripts/civic/import_official_questions.py <PDF> src/civic/data/official-questions.json`
  (vérifie l'empreinte SHA-256 ; une empreinte différente signale une nouvelle version du document).
- Exercices : `python3 -I scripts/civic/write_exercises.py` (chaque intitulé doit exister mot pour mot
  dans la liste officielle, sinon le script s'arrête).
- Les tests (`npm test`) vérifient la répartition 28 + 12 = 40, les quotas par notion, la provenance
  des exercices et la présence d'une date de vérification sur chaque source.

## Sources

Copies conservées dans [`sources/`](sources/) (documents publics, librement accessibles, rangés avec
leur provenance) : questions de connaissance, Livret du citoyen, Charte des droits et devoirs,
manuel du candidat FEI. Crédits : ministère de l'Intérieur (DGEF) et France Éducation international.
Les empreintes SHA-256 ci-dessous permettent de vérifier qu'une copie est identique à l'original.

Non copiés : le CECR (son propre texte n'autorise que des extraits de 500 mots, « © Conseil de
l'Europe ») et les exemples d'épreuves TEF (sujets du certificateur ; le cahier de référence demande
de ne pas les recopier). Seuls leur lien et leur empreinte figurent ici.

| Document | Organisme | URL | Acquisition | Empreinte · taille |
|---|---|---|---|---|
| Décret n° 2025-648 du 15 juillet 2025 | Légifrance | [lien](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000051900519) | Lien publié, non lu | — |
| Arrêté du 10 octobre 2025 — examen civique (art. 3 : répartition ; annexes I à III) | Légifrance | [lien](https://www.legifrance.gouv.fr/loda/id/JORFTEXT000052381620/) | Lien publié, non lu | — |
| Annexe I — référentiel des 14 notions et connaissances | Légifrance | [lien](https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000052382295) | Lien publié, non lu | — |
| Arrêté du 22 décembre 2025 — justification du niveau de français | Légifrance | [lien](https://www.legifrance.gouv.fr/loda/id/JORFTEXT000053164463) | Lien publié, non lu | — |
| Arrêté du 22 décembre 2025 — tests linguistiques reconnus (TCF, TEF) | Légifrance | [lien](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053164492) | Lien publié, non lu | — |
| Arrêté du 3 juillet 2026 — Livret du citoyen | Légifrance | [lien](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000054426889) | Lien publié, non lu | — |
| Examen civique naturalisation — questions de connaissance (PDF du 12/12/2025) | Ministère de l'Intérieur | [lien](https://www.immigration.interieur.gouv.fr/sites/dgef/files/medias/documents/2026-01/examen-civique-naturalisation-questions-de-connaissance-20251212.pdf) | Téléchargé, empreinte vérifiée | `482f5d9f91f0fd33…` · 324 368 o |
| Manuel du candidat — examen civique (version B, septembre 2026) | France Éducation international | [lien](https://www.france-education-international.fr/document/manuelcandidatexamencivique) | Téléchargé, empreinte vérifiée | `0355bccee80f825f…` · 5 249 722 o |
| Livret du citoyen (juillet 2026) | Ministère de l'Intérieur | [lien](https://www.immigration.interieur.gouv.fr/sites/dgef/files/medias/documents/2026-07/LIVRET%20DU%20CITOYEN%202026_0.pdf) | Téléchargé, empreinte vérifiée | `064327e3b784f773…` · 18 144 067 o |
| Charte des droits et devoirs du citoyen français | Ministère de l'Intérieur | [lien](https://www.immigration.interieur.gouv.fr/sites/dgef/files/2025-04/Charte-des-droits-et-devoirs-du-citoyen-francais.pdf) | Téléchargé, empreinte vérifiée | `6223c742c5853791…` · 2 848 058 o |
| Formation civique — fiches par thématiques | Ministère de l'Intérieur | [lien](https://formation-civique.interieur.gouv.fr/fiches-par-thematiques/) | Consulté | — |
| Guide de l'examen civique — naturalisation (flyer) | Ministère de l'Intérieur | [lien](https://www.immigration.interieur.gouv.fr/sites/dgef/files/medias/documents/2026-06/Flyer_A5_Examen_civique_Nats_dec2025_Accessible.pdf) | Lien publié, non lu | — |
| TCF IRN — France Éducation international | France Éducation international | [lien](https://www.france-education-international.fr/test/tcf-irn) | Lien publié, non lu | — |
| TEF IRN — CCI Paris Île-de-France | CCI Paris Île-de-France | [lien](https://www.lefrancaisdesaffaires.fr/candidat/test-evaluation-francais/tef-irn/presentation/) | Lien publié, non lu | — |
| DELF B2 — France Éducation international | France Éducation international | [lien](https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2) | Lien publié, non lu | — |
| CECR — volume complémentaire, édition française 2021 | Conseil de l'Europe | [lien](https://rm.coe.int/cadre-europeen-de-reference-pour-les-langues-apprendre-enseigner-evalu/1680a526ab.pdf) | Téléchargé, empreinte vérifiée | `64e46ce90fc56e5f…` · 2 449 574 o |
| TEF — exemples d'épreuves (document Calaméo, 2023) | CCI Paris Île-de-France | [lien](https://www.lefrancaisdesaffaires.fr/candidat/test-evaluation-francais/tef-irn/preparation/) | Téléchargé, empreinte vérifiée | `dd15dc2faab0629f…` · 2 268 352 o |

## Synthèse du cahier de référence (exigences retenues)

- Trois évaluations distinctes : français B2 (TCF IRN, TEF IRN, DELF B2), examen civique, entretien d'assimilation.
- Séances quotidiennes de 10 à 15 minutes, sans gamification ; diagnostic précis ; répétition espacée ;
  corrections sourcées ; simulations proches du format officiel.
- Ne jamais confondre : exigence réglementaire et recommandation pédagogique ; question officielle et
  question créée ; connaissance et mise en situation ; entraînement et certification ; naturalisation et titres de séjour.
- Chaque contenu possède une source, une date de vérification et un statut.
- Ne jamais écraser silencieusement une ancienne correction ; conserver l'historique lors des changements réglementaires.

## Retours des testeurs

Réglages → « Mes statistiques (fichier) » télécharge (ou partage) un JSON : erreurs par question
(triées de la plus échouée à la moins échouée), par notion civique et par règle de français, examens
blancs et épreuves passés. Les textes d'expression écrite n'y figurent que si la case est cochée.
Les questions à fort taux d'erreur sont à relire en priorité : elles sont souvent ambiguës.
