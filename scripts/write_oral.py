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
  ('detail', "Quel est le problème annoncé ?", "Un retard d'environ vingt minutes.", ["Le train est supprimé.", "Le train part plus tôt.", "La destination a changé."], "L'annonce parle d'un retard, pas d'une suppression.", "partira avec un retard d'environ vingt minutes")])
doc('cabinet-message', 'A2', 'Message vocal', 'Message du cabinet médical',
 [('F2', "Bonjour, ici le cabinet du docteur Lemaire. Votre rendez-vous de jeudi 9 heures doit être déplacé, car le docteur sera absent. Nous vous proposons vendredi à 11 heures. Merci de nous rappeler au 04 76 12 34 56 pour confirmer. Bonne journée.")],
 [('intention', "Pourquoi le cabinet appelle-t-il ?", "Pour changer l'heure du rendez-vous.", ["Pour annuler tous les rendez-vous de la semaine.", "Pour donner des résultats d'analyse.", "Pour demander un paiement."], "Le rendez-vous « doit être déplacé » et une autre date est proposée.", "Votre rendez-vous de jeudi 9 heures doit être déplacé"),
  ('detail', "Que doit faire la personne ?", "Rappeler pour confirmer le nouveau rendez-vous.", ["Venir jeudi à 9 heures.", "Envoyer un courriel.", "Ne rien faire."], "Le message demande de rappeler « pour confirmer ».", "Merci de nous rappeler au 04 76 12 34 56 pour confirmer")])
doc('mairie-dialogue', 'B1', 'Dialogue', 'À l\'accueil de la mairie',
 [('M1', "Bonjour madame, je viens d'arriver dans la commune et je voudrais inscrire mon fils à l'école."),
  ('F1', "Bonjour monsieur. Il faut d'abord remplir ce formulaire. Vous avez un justificatif de domicile récent ?"),
  ('M1', "Oui, j'ai une facture d'électricité du mois dernier. Et son carnet de vaccination, il faut l'apporter ?"),
  ('F1', "Oui, avec le livret de famille ou un acte de naissance. Ensuite, la mairie vous enverra un certificat d'inscription, et vous prendrez rendez-vous avec le directeur de l'école.")],
 [('detail', "Quel document le père a-t-il pour prouver son adresse ?", "Une facture d'électricité.", ["Un contrat de travail.", "Un passeport.", "Une quittance de loyer."], "Il répond qu'il a « une facture d'électricité du mois dernier ».", "j'ai une facture d'électricité du mois dernier"),
  ('detail', "Quelle est la dernière étape de l'inscription ?", "Prendre rendez-vous avec le directeur de l'école.", ["Remplir le formulaire.", "Faire vacciner l'enfant.", "Payer les frais de scolarité."], "Après le certificat d'inscription, il faut voir le directeur.", "vous prendrez rendez-vous avec le directeur de l'école")])
doc('radio-velo', 'B1', 'Reportage', 'Le vélo en ville',
 [('M2', "Dans notre ville, le nombre de cyclistes a doublé en cinq ans. Pour la municipalité, c'est le résultat des nouvelles pistes cyclables, plus larges et séparées des voitures. Mais tout le monde n'est pas satisfait : certains commerçants regrettent la disparition de places de stationnement devant leur magasin. La mairie promet un parking supplémentaire à l'entrée du centre d'ici l'été.")],
 [('main_idea', "Selon la municipalité, pourquoi y a-t-il plus de cyclistes ?", "Grâce aux nouvelles pistes cyclables séparées des voitures.", ["Parce que l'essence est plus chère.", "Grâce à un parking à l'entrée du centre.", "Parce que les commerçants l'ont demandé."], "La municipalité attribue la hausse aux nouvelles pistes, « plus larges et séparées des voitures ».", "c'est le résultat des nouvelles pistes cyclables"),
  ('detail', "Que regrettent certains commerçants ?", "La disparition de places de stationnement.", ["Le bruit des vélos.", "La fermeture du centre-ville.", "Le prix des pistes cyclables."], "« Mais » introduit l'avis des commerçants mécontents.", "certains commerçants regrettent la disparition de places de stationnement")])
doc('interview-benevolat', 'B2', 'Interview', 'Une association d\'aide alimentaire',
 [('F1', "Vous dirigez une association d'aide alimentaire. Qu'est-ce qui a changé ces dernières années ?"),
  ('M1', "Le profil des personnes accueillies, surtout. Il y a dix ans, nous recevions principalement des personnes sans emploi. Aujourd'hui, nous voyons arriver des salariés, des étudiants, des retraités : des gens qui travaillent mais n'arrivent plus à finir le mois."),
  ('F1', "Et vos bénévoles, eux, sont-ils assez nombreux ?"),
  ('M1', "Paradoxalement, oui. Les jeunes retraités s'engagent beaucoup. Ce qui nous manque, ce sont plutôt des locaux adaptés et des véhicules pour récupérer les dons. Sans cela, nous devons refuser des marchandises, ce qui est absurde.")],
 [('main_idea', "Selon le responsable, qu'est-ce qui a surtout changé ?", "Le profil des personnes accueillies.", ["Le nombre de bénévoles.", "Le type de produits distribués.", "Les horaires de l'association."], "Il répond d'emblée : « Le profil des personnes accueillies, surtout. »", "Le profil des personnes accueillies, surtout"),
  ('inference', "Pourquoi emploie-t-il le mot « paradoxalement » ?", "Parce que les bénévoles sont nombreux alors que l'association manque d'autres moyens.", ["Parce que les bénévoles sont trop jeunes.", "Parce qu'il n'y a plus de bénévoles.", "Parce que les retraités refusent de s'engager."], "On s'attendrait à un manque de bénévoles ; ce sont en fait les locaux et les véhicules qui manquent.", "Ce qui nous manque, ce sont plutôt des locaux adaptés et des véhicules"),
  ('opinion', "Que pense-t-il du fait de refuser des marchandises ?", "C'est absurde.", ["C'est normal.", "C'est rare.", "C'est obligatoire."], "Il qualifie lui-même la situation d'« absurde ».", "ce qui est absurde")])
doc('debat-ecrans', 'B2', 'Débat', 'Faut-il limiter les écrans chez les enfants ?',
 [('F2', "Je suis pédiatre, et je constate chaque jour les effets d'une exposition excessive aux écrans : troubles du sommeil, difficultés de concentration. Je recommande d'éviter les écrans avant trois ans."),
  ('M2', "Je ne nie pas ces risques, mais je crois qu'il faut distinguer les usages. Regarder un documentaire avec ses parents n'a rien à voir avec passer des heures seul devant des vidéos. L'interdiction totale me paraît irréaliste ; l'accompagnement, en revanche, est indispensable.")],
 [('opinion', "Sur quel point les deux intervenants sont-ils d'accord ?", "L'exposition excessive aux écrans présente des risques.", ["Il faut interdire totalement les écrans.", "Les documentaires sont dangereux.", "Les enfants doivent regarder seuls des vidéos."], "Le second intervenant commence par « Je ne nie pas ces risques » : il reconnaît le constat de la pédiatre.", "Je ne nie pas ces risques"),
  ('main_idea', "Que défend le second intervenant ?", "Un accompagnement des usages plutôt qu'une interdiction totale.", ["L'interdiction des écrans avant trois ans.", "L'usage libre des écrans à tout âge.", "La suppression des documentaires."], "Il oppose « l'interdiction totale » (irréaliste) et « l'accompagnement » (indispensable).", "L'interdiction totale me paraît irréaliste ; l'accompagnement, en revanche, est indispensable")])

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

out_co = []
for (id, level, kind, title, segs, qs) in CO:
    full = ' '.join(t for _, t in segs)
    qo = []
    for i, (skill, prompt, ans, wrong, expl, ev) in enumerate(qs, 1):
        assert ev in full, (id, ev)
        assert len(set([ans] + wrong)) == 4
        qo.append(dict(id=f'{id}-q{i}', skill=skill, prompt=prompt, choices=[ans] + wrong, answer=ans, explanation=expl, evidence=ev))
    out_co.append(dict(id=id, level=level, kind=kind, title=title, segments=[dict(voice=v, text=t) for v, t in segs], audio=None, questions=qo))

base = os.path.join(os.path.dirname(__file__), '..', 'src', 'oral', 'data')
json.dump({'note': "Scripts originaux, rédigés par l'application (brouillon). « audio » reste vide tant que l'enregistrement n'est pas généré : l'app lit alors le texte avec la voix du téléphone.",
           'review_status': 'draft', 'written_at': '2026-12-21',
           'voices': {'F1': 'femme, voix posée', 'F2': 'femme, voix plus jeune', 'M1': 'homme, voix posée', 'M2': 'homme, voix de journaliste'},
           'documents': out_co}, open(os.path.join(base, 'comprehension.json'), 'w'), ensure_ascii=False, indent=2)
json.dump({'note': "Sujets originaux, rédigés par l'application (brouillon), aux formats TCF IRN, TEF IRN et DELF B2.",
           'review_status': 'draft', 'written_at': '2026-12-21', 'prompts': EO},
          open(os.path.join(base, 'expression.json'), 'w'), ensure_ascii=False, indent=2)
print(len(out_co), 'documents', sum(len(d['questions']) for d in out_co), 'questions ;', len(EO), 'sujets oraux')
