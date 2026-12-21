# Lignes à enregistrer (compréhension orale)

Une ligne = un fichier. Nom : `public/audio/co/<document>_<n°>.mp3`. Puis assembler les lignes d'un document dans l'ordre, avec 0,6 s de silence entre deux voix, en `public/audio/co/<document>.mp3`, et renseigner `"audio": "audio/co/<document>.mp3"` dans `src/oral/data/comprehension.json`.

## Voix

- **M1** : ta voix TTS (homme, posée)
- **M2** : voix neutre du catalogue — homme, ton de journaliste
- **F1** : voix neutre du catalogue — femme, posée
- **F2** : voix neutre du catalogue — femme, plus jeune

Débit naturel, légèrement posé (pas de lecture lente) ; lire « 8 6 4 2 » chiffre par chiffre.

## gare-annonce — Annonce en gare (A2)

| Fichier | Voix | Texte |
|---|---|---|
| `gare-annonce_1.mp3` | F1 | Mesdames et messieurs, le train TER numéro 8 6 4 2 à destination de Rouen, prévu au départ à 14 h 10, partira avec un retard d'environ vingt minutes. Il partira voie 3 au lieu de la voie 5. Nous vous prions de nous excuser pour la gêne occasionnée. |

## cabinet-message — Message du cabinet médical (A2)

| Fichier | Voix | Texte |
|---|---|---|
| `cabinet-message_1.mp3` | F2 | Bonjour, ici le cabinet du docteur Lemaire. Votre rendez-vous de jeudi 9 heures doit être déplacé, car le docteur sera absent. Nous vous proposons vendredi à 11 heures. Merci de nous rappeler au 04 76 12 34 56 pour confirmer. Bonne journée. |

## mairie-dialogue — À l'accueil de la mairie (B1)

| Fichier | Voix | Texte |
|---|---|---|
| `mairie-dialogue_1.mp3` | M1 | Bonjour madame, je viens d'arriver dans la commune et je voudrais inscrire mon fils à l'école. |
| `mairie-dialogue_2.mp3` | F1 | Bonjour monsieur. Il faut d'abord remplir ce formulaire. Vous avez un justificatif de domicile récent ? |
| `mairie-dialogue_3.mp3` | M1 | Oui, j'ai une facture d'électricité du mois dernier. Et son carnet de vaccination, il faut l'apporter ? |
| `mairie-dialogue_4.mp3` | F1 | Oui, avec le livret de famille ou un acte de naissance. Ensuite, la mairie vous enverra un certificat d'inscription, et vous prendrez rendez-vous avec le directeur de l'école. |

## radio-velo — Le vélo en ville (B1)

| Fichier | Voix | Texte |
|---|---|---|
| `radio-velo_1.mp3` | M2 | Dans notre ville, le nombre de cyclistes a doublé en cinq ans. Pour la municipalité, c'est le résultat des nouvelles pistes cyclables, plus larges et séparées des voitures. Mais tout le monde n'est pas satisfait : certains commerçants regrettent la disparition de places de stationnement devant leur magasin. La mairie promet un parking supplémentaire à l'entrée du centre d'ici l'été. |

## interview-benevolat — Une association d'aide alimentaire (B2)

| Fichier | Voix | Texte |
|---|---|---|
| `interview-benevolat_1.mp3` | F1 | Vous dirigez une association d'aide alimentaire. Qu'est-ce qui a changé ces dernières années ? |
| `interview-benevolat_2.mp3` | M1 | Le profil des personnes accueillies, surtout. Il y a dix ans, nous recevions principalement des personnes sans emploi. Aujourd'hui, nous voyons arriver des salariés, des étudiants, des retraités : des gens qui travaillent mais n'arrivent plus à finir le mois. |
| `interview-benevolat_3.mp3` | F1 | Et vos bénévoles, eux, sont-ils assez nombreux ? |
| `interview-benevolat_4.mp3` | M1 | Paradoxalement, oui. Les jeunes retraités s'engagent beaucoup. Ce qui nous manque, ce sont plutôt des locaux adaptés et des véhicules pour récupérer les dons. Sans cela, nous devons refuser des marchandises, ce qui est absurde. |

## debat-ecrans — Faut-il limiter les écrans chez les enfants ? (B2)

| Fichier | Voix | Texte |
|---|---|---|
| `debat-ecrans_1.mp3` | F2 | Je suis pédiatre, et je constate chaque jour les effets d'une exposition excessive aux écrans : troubles du sommeil, difficultés de concentration. Je recommande d'éviter les écrans avant trois ans. |
| `debat-ecrans_2.mp3` | M2 | Je ne nie pas ces risques, mais je crois qu'il faut distinguer les usages. Regarder un documentaire avec ses parents n'a rien à voir avec passer des heures seul devant des vidéos. L'interdiction totale me paraît irréaliste ; l'accompagnement, en revanche, est indispensable. |
