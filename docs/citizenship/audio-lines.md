# Lignes à enregistrer (compréhension orale)

Lot en attente : 10 documents, 24 lignes. Les documents déjà enregistrés n'apparaissent plus ici.

Une ligne = un fichier. Nom : `public/audio/co/<document>_<n°>.mp3`. Puis assembler les lignes d'un document dans l'ordre, avec 0,6 s de silence entre deux voix, en `public/audio/co/<document>.mp3`, et renseigner `"audio": "audio/co/<document>.mp3"` dans `src/oral/data/comprehension.json` (ou relancer `python3 -I scripts/write_oral.py`, qui le fait pour chaque MP3 présent).

## Voix

- **M1** : ta voix TTS (homme, posée)
- **M2** : voix neutre du catalogue — homme, ton de journaliste
- **F1** : voix neutre du catalogue — femme, posée
- **F2** : voix neutre du catalogue — femme, plus jeune

Débit naturel, légèrement posé.

## supermarche-annonce — Annonce au supermarché (A2)

| Fichier | Voix | Texte |
|---|---|---|
| `supermarche-annonce_1.mp3` | F2 | Chers clients, notre magasin fermera exceptionnellement à 19 heures ce soir, en raison d'un inventaire. Les caisses automatiques resteront ouvertes jusqu'à 18 h 45. Merci de votre compréhension. |

## repondeur-garage — Message du garage (A2)

| Fichier | Voix | Texte |
|---|---|---|
| `repondeur-garage_1.mp3` | M2 | Bonjour, c'est le garage Moreau. Votre voiture est prête : le changement des pneus est terminé. Mais nous avons aussi remarqué un problème de freins. Rappelez-nous avant de venir, pour qu'on en parle. Nous sommes ouverts jusqu'à 18 heures. |

## meteo — La météo de demain (A2)

| Fichier | Voix | Texte |
|---|---|---|
| `meteo_1.mp3` | F1 | Demain, le temps sera ensoleillé dans le sud du pays, avec des températures jusqu'à 25 degrés. Dans le nord, en revanche, des pluies sont attendues dès le matin. Pensez à prendre un parapluie si vous circulez en Normandie ou dans les Hauts-de-France. |

## pharmacie-dialogue — À la pharmacie (B1)

| Fichier | Voix | Texte |
|---|---|---|
| `pharmacie-dialogue_1.mp3` | M1 | Bonjour, j'ai mal à la gorge depuis trois jours. Vous avez quelque chose ? |
| `pharmacie-dialogue_2.mp3` | F2 | Vous avez de la fièvre ? |
| `pharmacie-dialogue_3.mp3` | M1 | Non, pas de fièvre, mais j'ai du mal à avaler. |
| `pharmacie-dialogue_4.mp3` | F2 | Je vous donne des pastilles, trois par jour maximum. Si ça ne va pas mieux dans quatre jours, il faudra consulter votre médecin traitant. |

## agence-logement — Appel à une agence immobilière (B1)

| Fichier | Voix | Texte |
|---|---|---|
| `agence-logement_1.mp3` | F1 | Bonjour, j'appelle pour l'appartement de la rue Victor-Hugo. Il est toujours disponible ? |
| `agence-logement_2.mp3` | M2 | Oui. C'est un deux-pièces de 45 mètres carrés, au quatrième étage avec ascenseur. Le loyer est de 780 euros, plus 60 euros de charges. |
| `agence-logement_3.mp3` | F1 | D'accord. Est-ce qu'il faut un garant ? |
| `agence-logement_4.mp3` | M2 | Oui, ou bien la garantie Visale. Vous pouvez visiter samedi matin, si vous voulez. |

## radio-tri — Le tri des emballages (B1)

| Fichier | Voix | Texte |
|---|---|---|
| `radio-tri_1.mp3` | M2 | Depuis le 1er janvier, dans notre agglomération, tous les emballages se trient : pots de yaourt, barquettes et films plastiques vont désormais dans le bac jaune. Les habitants semblent avoir adopté la consigne, mais le service de collecte constate encore des erreurs : le verre, lui, doit toujours être déposé dans les conteneurs prévus à cet effet. Un guide du tri sera distribué dans toutes les boîtes aux lettres. |

## entretien-embauche — Entretien d'embauche (B1)

| Fichier | Voix | Texte |
|---|---|---|
| `entretien-embauche_1.mp3` | F1 | Pourquoi souhaitez-vous travailler dans notre entreprise ? |
| `entretien-embauche_2.mp3` | M1 | J'ai travaillé cinq ans dans la logistique, et votre entreprise est connue pour former ses salariés. J'aimerais évoluer vers un poste de responsable d'équipe. |
| `entretien-embauche_3.mp3` | F1 | Et vous seriez disponible quand ? |
| `entretien-embauche_4.mp3` | M1 | Je dois respecter un préavis d'un mois, donc à partir du 1er avril. |

## chronique-anglicismes — Les emprunts de la langue française (B2)

| Fichier | Voix | Texte |
|---|---|---|
| `chronique-anglicismes_1.mp3` | F2 | On entend souvent que les anglicismes menacent le français. Pourtant, notre langue a toujours emprunté : « algèbre » vient de l'arabe, « kiosque » du turc. Ce qui devrait nous inquiéter, ce n'est pas l'emprunt en lui-même, mais l'emprunt paresseux, celui qui remplace un mot français parfaitement clair. Dire « deadline » quand « échéance » existe n'enrichit pas la langue : cela l'appauvrit. |

## debat-semaine — La semaine de quatre jours (B2)

| Fichier | Voix | Texte |
|---|---|---|
| `debat-semaine_1.mp3` | M1 | La semaine de quatre jours améliore la qualité de vie : les salariés sont moins fatigués et plus efficaces. |
| `debat-semaine_2.mp3` | F1 | Encore faut-il qu'elle soit possible partout. Dans un hôpital ou un commerce, concentrer le travail sur quatre jours signifie des journées de dix heures, ce qui n'est pas forcément un progrès. |
| `debat-semaine_3.mp3` | M1 | C'est vrai, il faut l'adapter à chaque secteur. Mais refuser de l'expérimenter serait une erreur. |

## interview-epicerie — L'épicerie du village (B2)

| Fichier | Voix | Texte |
|---|---|---|
| `interview-epicerie_1.mp3` | F2 | Votre village a rouvert une épicerie. Comment avez-vous fait ? |
| `interview-epicerie_2.mp3` | M2 | La commune a racheté le local et le loue à un prix très bas. En échange, l'épicier s'engage à ouvrir six jours sur sept et à vendre des produits locaux. |
| `interview-epicerie_3.mp3` | F2 | Et ça fonctionne ? |
| `interview-epicerie_4.mp3` | M2 | Mieux que prévu. Mais le vrai succès, ce n'est pas le chiffre d'affaires : c'est que les habitants se retrouvent à nouveau. L'épicerie est devenue un lieu de rencontre. |
