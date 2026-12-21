# Enregistrements de compréhension orale

Les scripts sont dans `src/oral/data/comprehension.json`. Chaque document a des segments, chacun avec
une voix :

| Voix | Rôle | Proposition |
|---|---|---|
| M1 | homme, voix posée | voix TTS personnelle de Paul (Voice Studio) |
| M2 | homme, voix de journaliste | voix neutre du catalogue |
| F1 | femme, voix posée | voix neutre du catalogue |
| F2 | femme, voix plus jeune | voix neutre du catalogue |

## Étapes

1. Générer un fichier par segment, puis les assembler en un MP3 par document (une courte pause entre
   deux interlocuteurs) : `public/audio/co/<id du document>.mp3`.
2. Renseigner le champ `audio` du document : `"audio": "audio/co/<id>.mp3"`.
3. Tant que `audio` vaut `null`, l'app lit le script avec la voix du téléphone (icône 🔈 dans la liste).

À l'examen, les documents sont entendus une seule fois et font entendre des voix variées : garder au
moins une voix d'homme et une voix de femme.
