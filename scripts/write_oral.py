"""Compréhension orale (scripts à enregistrer) et expression orale (sujets), contenus originaux.

Formats (sources lues le 2026-12-21) :
- TCF IRN : CO 25 QCM, 20 min, enregistrement entendu une seule fois ; EO 3 tâches, 10 min
  (entretien dirigé 3 min, exercice en interaction 3 min 30, point de vue 3 min 30, sans préparation).
- TEF IRN : EO 2 sections de 5 min (A téléphoner pour obtenir des informations, B aider un ami à décider).
- DELF B2 : production orale, monologue suivi + exercice en interaction, 20 min, préparation 30 min.
Chaque segment indique une voix (F1, F2 : femmes ; M1, M2 : hommes) pour la génération audio.
Usage : python3 -I scripts/write_oral.py
"""
import json, os

CO = []
def doc(id, level, kind, title, segments, qs):
    CO.append((id, level, kind, title, segments, qs))

doc('gare-annonce', 'A2', 'Annonce', 'Annonce en gare',
 [('F1', "Mesdames et messieurs, le train TER numéro 8 6 4 2 à destination de Rouen, prévu au départ à 14 h 10, partira avec un retard d'environ vingt minutes. Il partira voie 3 au lieu de la voie 5. Nous vous prions de nous excuser pour la gêne occasionnée.")],
 [('detail', "De quelle voie le train partira-t-il ?", "Voie 3.", ["Voie 5.", "Voie 8.", "Voie 10."], "Le train part « voie 3 au lieu de la voie 5 ».", "Il partira voie 3 au lieu de la voie 5"),
  ('detail', "Quel est le problème annoncé ?", "Le train a du retard.", ["Le train est supprimé.", "Le train part plus tôt que prévu.", "La destination du train a changé."], "L'annonce parle d'un retard, pas d'une suppression.", "partira avec un retard d'environ vingt minutes")])
doc('cabinet-message', 'A2', 'Message vocal', 'Message du cabinet médical',
 [('F2', "Bonjour, ici le cabinet du docteur Lemaire. Votre rendez-vous de jeudi 9 heures doit être déplacé, car le docteur sera absent. Nous vous proposons vendredi à 11 heures. Merci de nous rappeler au 04 76 12 34 56 pour confirmer. Bonne journée.")],
 [('intention', "Pourquoi le cabinet appelle-t-il ?", "Pour changer l'heure du rendez-vous.", ["Pour annuler tous les rendez-vous de la semaine.", "Pour donner des résultats d'analyse.", "Pour demander un paiement."], "Le rendez-vous « doit être déplacé » et une autre date est proposée.", "Votre rendez-vous de jeudi 9 heures doit être déplacé"),
  ('detail', "Que doit faire la personne ?", "Rappeler pour confirmer.", ["Venir jeudi à 9 heures.", "Attendre l'appel du docteur.", "Se présenter vendredi sans prévenir."], "Le message demande de rappeler « pour confirmer ».", "Merci de nous rappeler au 04 76 12 34 56 pour confirmer")])
doc('mairie-dialogue', 'B1', 'Dialogue', 'À l\'accueil de la mairie',
 [('M1', "Bonjour madame, je viens d'arriver dans la commune et je voudrais inscrire mon fils à l'école."),
  ('F1', "Bonjour monsieur. Il faut d'abord remplir ce formulaire. Vous avez un justificatif de domicile récent ?"),
  ('M1', "Oui, j'ai une facture d'électricité du mois dernier. Et son carnet de vaccination, il faut l'apporter ?"),
  ('F1', "Oui, avec le livret de famille ou un acte de naissance. Ensuite, la mairie vous enverra un certificat d'inscription, et vous prendrez rendez-vous avec le directeur de l'école.")],
 [('detail', "Quel document le père a-t-il pour prouver son adresse ?", "Une facture d'électricité.", ["Son contrat de location.", "Le livret de famille.", "Un certificat d'inscription."], "Il répond qu'il a « une facture d'électricité du mois dernier ».", "j'ai une facture d'électricité du mois dernier"),
  ('detail', "Quelle est la dernière étape de l'inscription ?", "Rencontrer le directeur de l'école.", ["Remplir le formulaire de la mairie.", "Recevoir le certificat d'inscription.", "Présenter le carnet de vaccination de l'enfant."], "Après le certificat d'inscription, il faut voir le directeur.", "vous prendrez rendez-vous avec le directeur de l'école")])
doc('radio-velo', 'B1', 'Reportage', 'Le vélo en ville',
 [('M2', "Dans notre ville, le nombre de cyclistes a doublé en cinq ans. Pour la municipalité, c'est le résultat des nouvelles pistes cyclables, plus larges et séparées des voitures. Mais tout le monde n'est pas satisfait : certains commerçants regrettent la disparition de places de stationnement devant leur magasin. La mairie promet un parking supplémentaire à l'entrée du centre d'ici l'été.")],
 [('main_idea', "Selon la municipalité, pourquoi y a-t-il plus de cyclistes ?", "Grâce aux nouvelles pistes cyclables.", ["Grâce au parking construit à l'entrée du centre.", "Parce que les commerçants ont insisté pour cela.", "Parce qu'il est devenu difficile de se garer."], "La municipalité attribue la hausse aux nouvelles pistes, « plus larges et séparées des voitures ».", "c'est le résultat des nouvelles pistes cyclables"),
  ('detail', "Que regrettent certains commerçants ?", "La disparition de places de stationnement.", ["Le bruit des travaux devant leur magasin.", "Le prix des pistes cyclables.", "L'ouverture d'un parking."], "« Mais » introduit l'avis des commerçants mécontents.", "certains commerçants regrettent la disparition de places de stationnement")])
doc('interview-benevolat', 'B2', 'Interview', 'Une association d\'aide alimentaire',
 [('F1', "Vous dirigez une association d'aide alimentaire. Qu'est-ce qui a changé ces dernières années ?"),
  ('M1', "Le profil des personnes accueillies, surtout. Il y a dix ans, nous recevions principalement des personnes sans emploi. Aujourd'hui, nous voyons arriver des salariés, des étudiants, des retraités : des gens qui travaillent mais n'arrivent plus à finir le mois."),
  ('F1', "Et vos bénévoles, eux, sont-ils assez nombreux ?"),
  ('M1', "Paradoxalement, oui. Les jeunes retraités s'engagent beaucoup. Ce qui nous manque, ce sont plutôt des locaux adaptés et des véhicules pour récupérer les dons. Sans cela, nous devons refuser des marchandises, ce qui est absurde.")],
 [('main_idea', "Selon le responsable, qu'est-ce qui a surtout changé ?", "Le profil des personnes aidées.", ["Le nombre de bénévoles disponibles.", "La quantité de marchandises données.", "L'âge des responsables de l'association."], "Il répond d'emblée : « Le profil des personnes accueillies, surtout. »", "Le profil des personnes accueillies, surtout"),
  ('inference', "Pourquoi emploie-t-il le mot « paradoxalement » ?", "Parce qu'il y a assez de bénévoles, mais pas assez de moyens.", ["Parce que les retraités s'engagent moins que les étudiants.", "Parce que l'association refuse des bénévoles.", "Parce que les bénévoles sont souvent des personnes aidées."], "On s'attendrait à un manque de bénévoles ; ce sont en fait les locaux et les véhicules qui manquent.", "Ce qui nous manque, ce sont plutôt des locaux adaptés et des véhicules"),
  ('opinion', "Que pense-t-il du fait de refuser des marchandises ?", "C'est absurde.", ["C'est normal.", "C'est rare.", "C'est obligatoire."], "Il qualifie lui-même la situation d'« absurde ».", "ce qui est absurde")])
doc('debat-ecrans', 'B2', 'Débat', 'Faut-il limiter les écrans chez les enfants ?',
 [('F2', "Je suis pédiatre, et je constate chaque jour les effets d'une exposition excessive aux écrans : troubles du sommeil, difficultés de concentration. Je recommande d'éviter les écrans avant trois ans."),
  ('M2', "Je ne nie pas ces risques, mais je crois qu'il faut distinguer les usages. Regarder un documentaire avec ses parents n'a rien à voir avec passer des heures seul devant des vidéos. L'interdiction totale me paraît irréaliste ; l'accompagnement, en revanche, est indispensable.")],
 [('opinion', "Sur quel point les deux intervenants sont-ils d'accord ?", "Trop d'écrans présente des risques.", ["Il faut interdire les écrans avant trois ans.", "Les documentaires sont aussi dangereux que les vidéos.", "Une interdiction totale est irréaliste."], "Le second intervenant commence par « Je ne nie pas ces risques » : il reconnaît le constat de la pédiatre.", "Je ne nie pas ces risques"),
  ('main_idea', "Que défend le second intervenant ?", "Un accompagnement des enfants par les adultes.", ["L'interdiction de tous les écrans avant trois ans.", "L'usage libre des écrans, quel que soit l'âge de l'enfant.", "La suppression des vidéos à la maison."], "Il oppose « l'interdiction totale » (irréaliste) et « l'accompagnement » (indispensable).", "L'interdiction totale me paraît irréaliste ; l'accompagnement, en revanche, est indispensable")])

# ── Lot 2 ──
doc('supermarche-annonce', 'A2', 'Annonce', 'Annonce au supermarché',
 [('F2', "Chers clients, notre magasin fermera exceptionnellement à 19 heures ce soir, en raison d'un inventaire. Les caisses automatiques resteront ouvertes jusqu'à 18 h 45. Merci de votre compréhension.")],
 [('detail', "À quelle heure le magasin ferme-t-il ce soir ?", "À 19 heures.", ["À 18 h 45.", "À 20 heures.", "À 21 heures."], "Le magasin ferme « exceptionnellement à 19 heures » ; 18 h 45 concerne seulement les caisses automatiques.", "notre magasin fermera exceptionnellement à 19 heures ce soir"),
  ('detail', "Pourquoi le magasin ferme-t-il plus tôt ?", "À cause d'un inventaire.", ["À cause d'une grève.", "Pour des travaux.", "Parce que c'est un jour férié."], "La cause est donnée : « en raison d'un inventaire ».", "en raison d'un inventaire")])
doc('repondeur-garage', 'A2', 'Message vocal', 'Message du garage',
 [('M2', "Bonjour, c'est le garage Moreau. Votre voiture est prête : le changement des pneus est terminé. Mais nous avons aussi remarqué un problème de freins. Rappelez-nous avant de venir, pour qu'on en parle. Nous sommes ouverts jusqu'à 18 heures.")],
 [('detail', "Quel travail est terminé ?", "Le changement des pneus.", ["La réparation des freins.", "La vidange.", "Le contrôle technique."], "Le garage dit que « le changement des pneus est terminé ».", "le changement des pneus est terminé"),
  ('intention', "Pourquoi faut-il rappeler le garage avant de venir ?", "Pour parler d'un problème de freins.", ["Pour prendre rendez-vous la semaine prochaine.", "Pour payer à l'avance.", "Pour connaître l'adresse du garage."], "Le garagiste veut discuter du problème de freins qu'il a remarqué.", "Rappelez-nous avant de venir, pour qu'on en parle")])
doc('meteo', 'A2', 'Bulletin météo', 'La météo de demain',
 [('F1', "Demain, le temps sera ensoleillé dans le sud du pays, avec des températures jusqu'à 25 degrés. Dans le nord, en revanche, des pluies sont attendues dès le matin. Pensez à prendre un parapluie si vous circulez en Normandie ou dans les Hauts-de-France.")],
 [('detail', "Quel temps fera-t-il dans le nord ?", "Il pleuvra dès le matin.", ["Il fera beau toute la journée.", "Il neigera l'après-midi.", "Il y aura du vent seulement le soir."], "« En revanche » oppose le nord, pluvieux, au sud, ensoleillé.", "des pluies sont attendues dès le matin"),
  ('detail', "Quelle température est annoncée au maximum dans le sud ?", "25 degrés.", ["15 degrés.", "20 degrés.", "30 degrés."], "Les températures iront « jusqu'à 25 degrés ».", "des températures jusqu'à 25 degrés")])
doc('pharmacie-dialogue', 'B1', 'Dialogue', 'À la pharmacie',
 [('M1', "Bonjour, j'ai mal à la gorge depuis trois jours. Vous avez quelque chose ?"),
  ('F2', "Vous avez de la fièvre ?"),
  ('M1', "Non, pas de fièvre, mais j'ai du mal à avaler."),
  ('F2', "Je vous donne des pastilles, trois par jour maximum. Si ça ne va pas mieux dans quatre jours, il faudra consulter votre médecin traitant.")],
 [('detail', "Depuis quand l'homme a-t-il mal à la gorge ?", "Depuis trois jours.", ["Depuis hier.", "Depuis une semaine.", "Depuis quatre jours."], "Il le dit dès sa première phrase.", "j'ai mal à la gorge depuis trois jours"),
  ('detail', "Combien de pastilles peut-il prendre par jour ?", "Trois au maximum.", ["Une seule.", "Quatre au maximum.", "Autant qu'il veut."], "La pharmacienne précise « trois par jour maximum ».", "trois par jour maximum"),
  ('detail', "Que doit-il faire si son état ne s'améliore pas ?", "Consulter son médecin traitant.", ["Aller aux urgences tout de suite.", "Doubler la dose de pastilles.", "Revenir à la pharmacie le lendemain."], "Au bout de quatre jours sans amélioration, il faudra voir le médecin traitant.", "il faudra consulter votre médecin traitant")])
doc('agence-logement', 'B1', 'Dialogue', 'Appel à une agence immobilière',
 [('F1', "Bonjour, j'appelle pour l'appartement de la rue Victor-Hugo. Il est toujours disponible ?"),
  ('M2', "Oui. C'est un deux-pièces de 45 mètres carrés, au quatrième étage avec ascenseur. Le loyer est de 780 euros, plus 60 euros de charges."),
  ('F1', "D'accord. Est-ce qu'il faut un garant ?"),
  ('M2', "Oui, ou bien la garantie Visale. Vous pouvez visiter samedi matin, si vous voulez.")],
 [('inference', "Combien faudra-t-il payer chaque mois, charges comprises ?", "840 euros.", ["780 euros.", "720 euros.", "60 euros."], "Il faut additionner le loyer (780 €) et les charges (60 €).", "Le loyer est de 780 euros, plus 60 euros de charges"),
  ('detail', "Que faut-il pour louer l'appartement ?", "Un garant ou la garantie Visale.", ["Un contrat de travail en CDI uniquement.", "Trois mois de loyer d'avance.", "Rien de particulier."], "L'agent accepte un garant « ou bien la garantie Visale ».", "Oui, ou bien la garantie Visale"),
  ('detail', "Que propose l'agent ?", "Une visite samedi matin.", ["Une visite le soir même.", "D'envoyer des photos.", "De baisser le loyer."], "Il conclut en proposant une visite.", "Vous pouvez visiter samedi matin")])
doc('radio-tri', 'B1', 'Reportage', 'Le tri des emballages',
 [('M2', "Depuis le 1er janvier, dans notre agglomération, tous les emballages se trient : pots de yaourt, barquettes et films plastiques vont désormais dans le bac jaune. Les habitants semblent avoir adopté la consigne, mais le service de collecte constate encore des erreurs : le verre, lui, doit toujours être déposé dans les conteneurs prévus à cet effet. Un guide du tri sera distribué dans toutes les boîtes aux lettres.")],
 [('main_idea', "Qu'est-ce qui a changé depuis le 1er janvier ?", "Tous les emballages vont dans le bac jaune.", ["Le verre va avec les emballages.", "Les pots de yaourt ne se trient plus.", "Un guide est devenu obligatoire."], "Le reportage commence par cette nouvelle règle.", "tous les emballages se trient"),
  ('detail', "Où faut-il déposer le verre ?", "Dans des conteneurs spéciaux.", ["Dans le bac jaune, avec les emballages.", "Dans la poubelle ordinaire.", "Au service de collecte de la mairie."], "« Lui » met le verre à part : il garde ses conteneurs.", "le verre, lui, doit toujours être déposé dans les conteneurs prévus à cet effet"),
  ('detail', "Que va faire la collectivité ?", "Distribuer un guide du tri.", ["Donner des amendes en cas d'erreur.", "Installer un deuxième bac dans chaque immeuble.", "Organiser une réunion publique."], "Un guide sera mis « dans toutes les boîtes aux lettres ».", "Un guide du tri sera distribué dans toutes les boîtes aux lettres")])
doc('entretien-embauche', 'B1', 'Dialogue', "Entretien d'embauche",
 [('F1', "Pourquoi souhaitez-vous travailler dans notre entreprise ?"),
  ('M1', "J'ai travaillé cinq ans dans la logistique, et votre entreprise est connue pour former ses salariés. J'aimerais évoluer vers un poste de responsable d'équipe."),
  ('F1', "Et vous seriez disponible quand ?"),
  ('M1', "Je dois respecter un préavis d'un mois, donc à partir du 1er avril.")],
 [('detail', "Pourquoi le candidat a-t-il choisi cette entreprise ?", "Parce qu'elle forme ses salariés.", ["Parce qu'elle est proche de chez lui.", "Parce que le salaire est élevé.", "Parce qu'un ami y travaille."], "Il cite la réputation de l'entreprise en matière de formation.", "votre entreprise est connue pour former ses salariés"),
  ('inference', "Pourquoi n'est-il pas disponible tout de suite ?", "Il doit respecter un préavis d'un mois.", ["Il termine une formation en logistique.", "Il part en vacances jusqu'au 1er avril.", "Il attend une autre réponse."], "Le préavis l'oblige à rester un mois chez son employeur actuel.", "Je dois respecter un préavis d'un mois")])
doc('chronique-anglicismes', 'B2', 'Chronique', 'Les emprunts de la langue française',
 [('F2', "On entend souvent que les anglicismes menacent le français. Pourtant, notre langue a toujours emprunté : « algèbre » vient de l'arabe, « kiosque » du turc. Ce qui devrait nous inquiéter, ce n'est pas l'emprunt en lui-même, mais l'emprunt paresseux, celui qui remplace un mot français parfaitement clair. Dire « deadline » quand « échéance » existe n'enrichit pas la langue : cela l'appauvrit.")],
 [('main_idea', "Quelle est la thèse de la chroniqueuse ?", "Seuls les emprunts inutiles posent problème.", ["Il faut interdire les anglicismes dans la vie professionnelle.", "Le français n'a commencé à emprunter que récemment.", "Tous les emprunts enrichissent la langue française."], "La structure « ce n'est pas… mais… » donne sa position.", "ce n'est pas l'emprunt en lui-même, mais l'emprunt paresseux"),
  ('intention', "Pourquoi cite-t-elle « algèbre » et « kiosque » ?", "Pour montrer que l'emprunt est ancien.", ["Pour donner des exemples d'anglicismes courants.", "Pour critiquer l'influence de l'arabe et du turc.", "Pour proposer des mots français à la place de l'anglais."], "Ces exemples illustrent l'affirmation qui précède : « notre langue a toujours emprunté ».", "notre langue a toujours emprunté"),
  ('vocabulary', "Qu'est-ce qu'un « emprunt paresseux » selon elle ?", "Un mot étranger qui remplace un mot français clair.", ["Un mot étranger que les Français prononcent mal.", "Un mot ancien que plus personne n'utilise.", "Un mot étranger sans équivalent en français."], "Elle le définit elle-même juste après, puis donne l'exemple de « deadline ».", "celui qui remplace un mot français parfaitement clair")])
doc('debat-semaine', 'B2', 'Débat', 'La semaine de quatre jours',
 [('M1', "La semaine de quatre jours améliore la qualité de vie : les salariés sont moins fatigués et plus efficaces."),
  ('F1', "Encore faut-il qu'elle soit possible partout. Dans un hôpital ou un commerce, concentrer le travail sur quatre jours signifie des journées de dix heures, ce qui n'est pas forcément un progrès."),
  ('M1', "C'est vrai, il faut l'adapter à chaque secteur. Mais refuser de l'expérimenter serait une erreur.")],
 [('opinion', "Quelle objection fait l'intervenante ?", "Ce modèle ne convient pas à tous les secteurs.", ["Les salariés seraient plus fatigués et moins efficaces.", "La semaine de quatre jours coûterait trop cher aux entreprises.", "Il faudrait d'abord l'expérimenter dans les hôpitaux."], "« Encore faut-il… » introduit une condition : la mesure doit être possible partout.", "Encore faut-il qu'elle soit possible partout"),
  ('inference', "Comment l'intervenant réagit-il à l'objection ?", "Il l'accepte en partie, sans changer d'avis.", ["Il la rejette totalement et répète son argument.", "Il reconnaît qu'il s'est trompé et abandonne son idée.", "Il répond qu'elle ne concerne que les commerces."], "« C'est vrai » est une concession ; « Mais » réaffirme sa position.", "C'est vrai, il faut l'adapter à chaque secteur")])
doc('interview-epicerie', 'B2', 'Interview', "L'épicerie du village",
 [('F2', "Votre village a rouvert une épicerie. Comment avez-vous fait ?"),
  ('M2', "La commune a racheté le local et le loue à un prix très bas. En échange, l'épicier s'engage à ouvrir six jours sur sept et à vendre des produits locaux."),
  ('F2', "Et ça fonctionne ?"),
  ('M2', "Mieux que prévu. Mais le vrai succès, ce n'est pas le chiffre d'affaires : c'est que les habitants se retrouvent à nouveau. L'épicerie est devenue un lieu de rencontre.")],
 [('detail', "Quel a été le rôle de la commune ?", "Elle a racheté le local et le loue peu cher.", ["Elle a recruté l'épicier.", "Elle a prêté de l'argent à l'épicier.", "Elle vend des produits locaux."], "Le maire l'explique dans sa première réponse.", "La commune a racheté le local et le loue à un prix très bas"),
  ('detail', "Qu'est-ce que l'épicier a accepté en échange ?", "Ouvrir six jours sur sept.", ["Baisser ses prix pour les habitants.", "Vendre uniquement des produits locaux.", "Organiser des rencontres entre voisins."], "« En échange » introduit les engagements de l'épicier.", "l'épicier s'engage à ouvrir six jours sur sept et à vendre des produits locaux"),
  ('main_idea', "Selon le maire, quel est le vrai succès du projet ?", "Les habitants se retrouvent à nouveau.", ["Le chiffre d'affaires dépasse les prévisions.", "L'épicerie propose les prix les plus bas de la région.", "De nouvelles familles se sont installées au village."], "Il écarte le chiffre d'affaires (« ce n'est pas… ») pour souligner le lien social.", "le vrai succès, ce n'est pas le chiffre d'affaires")])

EO = []
def eo(id, fmt, task, label, minutes, prep, prompt, points, expressions):
    EO.append(dict(id=id, format=fmt, task=task, label=label, minutes=minutes, prep_minutes=prep, prompt=prompt, points=points, expressions=expressions))

eo('tcf-eo1-presentation', 'tcf', 't1', 'Tâche 1 — Entretien dirigé', 3, 0,
   "L'examinateur vous pose des questions sur vous : présentez-vous, parlez de votre parcours, de votre travail ou de vos études, et de votre vie en France.",
   ["Nom, origine, depuis quand vous vivez en France", "Votre travail ou vos études", "Votre vie quotidienne, vos loisirs", "Vos projets"],
   ["Je m'appelle … et je vis en France depuis …", "Actuellement, je travaille comme … / je suis en formation de …", "Ce qui me plaît le plus ici, c'est …", "À l'avenir, j'aimerais …"])
eo('tcf-eo2-salle', 'tcf', 't2', 'Tâche 2 — Exercice en interaction', 3.5, 0,
   "Vous voulez vous inscrire à un cours de français du soir dans une association. L'examinateur joue le rôle de la personne de l'accueil. Posez-lui des questions pour obtenir toutes les informations utiles (horaires, prix, niveau, inscription).",
   ["Saluer et présenter sa demande", "Poser des questions variées (horaires, prix, niveaux, durée)", "Réagir aux réponses, demander des précisions", "Conclure poliment"],
   ["Bonjour, je souhaiterais des renseignements sur …", "Pourriez-vous me dire … ?", "Est-ce qu'il faut … ?", "Et si je ne suis pas disponible le …, est-ce possible de … ?", "Je vous remercie, je vais réfléchir / je m'inscris."])
eo('tcf-eo3-transports', 'tcf', 't3', 'Tâche 3 — Exprimer un point de vue', 3.5, 0,
   "« Les transports en commun devraient être gratuits pour tous. » Qu'en pensez-vous ? Donnez votre opinion et justifiez-la avec des exemples.",
   ["Annoncer clairement votre position", "Donner deux ou trois arguments", "Illustrer par un exemple", "Évoquer l'argument contraire", "Conclure"],
   ["À mon avis, …", "D'abord, … Ensuite, …", "Par exemple, dans ma ville, …", "On pourrait objecter que …, mais …", "Pour conclure, …"])
eo('tef-eoa-voyage', 'tef', 'a', 'Section A — Téléphoner pour obtenir des informations', 5, 0,
   "Vous avez vu une annonce pour un voyage organisé de trois jours en Bretagne. Vous téléphonez à l'agence. Précisez votre demande et posez un maximum de questions (programme, prix, transport, hébergement, conditions d'annulation). L'examinateur joue le rôle de l'employé.",
   ["Se présenter et dire pourquoi on appelle", "Poser au moins 8 à 10 questions variées", "Utiliser des formes de politesse (conditionnel)", "Reformuler pour vérifier", "Conclure l'appel"],
   ["Bonjour, je vous appelle au sujet de …", "Est-ce que le prix comprend … ?", "Pourriez-vous m'indiquer … ?", "Si j'ai bien compris, …", "Que se passe-t-il si je dois annuler ?"])
eo('tef-eob-demenager', 'tef', 'b', 'Section B — Aider un(e) ami(e) à prendre une décision', 5, 0,
   "Votre ami hésite : il a trouvé un appartement plus grand mais loin de son travail, ou il peut rester dans son petit appartement en centre-ville. Il vous demande conseil. Présentez les avantages et les inconvénients, puis aidez-le à décider. L'examinateur joue le rôle de l'ami et vous oppose des objections.",
   ["Montrer qu'on a compris la situation", "Présenter avantages et inconvénients", "Répondre aux objections", "Donner un conseil argumenté"],
   ["Je comprends que tu hésites, parce que …", "L'avantage, c'est que … ; en revanche, …", "Tu dis que …, mais as-tu pensé à … ?", "À ta place, je …", "Ce qui compte vraiment, c'est …"])
eo('delf-po-associations', 'delf', 'po', 'Monologue suivi + exercice en interaction', 20, 30,
   "Document de départ (court article fictif) : « De plus en plus de communes demandent aux habitants de participer à des budgets participatifs : chacun peut proposer et voter des projets pour son quartier. » Dégagez le problème posé, présentez votre opinion de façon argumentée, puis défendez-la face aux questions de l'examinateur.",
   ["Introduire le thème et dégager la problématique", "Annoncer un plan (2 ou 3 parties)", "Argumenter avec des exemples", "Conclure", "En interaction : défendre son point de vue, nuancer, réfuter"],
   ["Ce document soulève la question suivante : …", "Dans un premier temps, … ; dans un second temps, …", "Prenons l'exemple de …", "Je vous accorde que …, néanmoins …", "En définitive, …"])

base = os.path.join(os.path.dirname(__file__), '..', 'src', 'oral', 'data')
public = os.path.join(os.path.dirname(__file__), '..', 'public')

def audio_of(id):
    rel = f'audio/co/{id}.mp3'
    return rel if os.path.exists(os.path.join(public, rel)) else None

out_co = []
for (id, level, kind, title, segs, qs) in CO:
    full = ' '.join(t for _, t in segs)
    qo = []
    for i, (skill, prompt, ans, wrong, expl, ev) in enumerate(qs, 1):
        assert ev in full, (id, ev)
        assert len(set([ans] + wrong)) == 4
        qo.append(dict(id=f'{id}-q{i}', skill=skill, prompt=prompt, choices=[ans] + wrong, answer=ans, explanation=expl, evidence=ev))
    out_co.append(dict(id=id, level=level, kind=kind, title=title, segments=[dict(voice=v, text=t) for v, t in segs], audio=audio_of(id), questions=qo))

json.dump({'note': "Scripts originaux, rédigés par l'application (brouillon). Audio généré avec Voice Studio (M1 : voix TTS de Paul ; M2, F1, F2 : voix du catalogue). Tant que « audio » est vide, l'app lit le texte avec la voix du téléphone.",
           'review_status': 'draft', 'written_at': '2026-12-21',
           'voices': {'F1': 'femme, voix posée', 'F2': 'femme, voix plus jeune', 'M1': 'homme, voix posée', 'M2': 'homme, voix de journaliste'},
           'documents': out_co}, open(os.path.join(base, 'comprehension.json'), 'w'), ensure_ascii=False, indent=2)
json.dump({'note': "Sujets originaux, rédigés par l'application (brouillon), aux formats TCF IRN, TEF IRN et DELF B2.",
           'review_status': 'draft', 'written_at': '2026-12-21', 'prompts': EO},
          open(os.path.join(base, 'expression.json'), 'w'), ensure_ascii=False, indent=2)
print(len(out_co), 'documents', sum(len(d['questions']) for d in out_co), 'questions ;', len(EO), 'sujets oraux')
