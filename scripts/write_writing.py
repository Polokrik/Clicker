"""Sujets d'expression écrite (originaux) et modèles de réponse, aux formats TCF IRN, TEF IRN et DELF B2.

Formats (sources lues le 2026-12-21) :
- TCF IRN : 3 tâches en 30 min — 1) décrire (30 à 60 mots), 2) raconter (40 à 90 mots), 3) donner son avis (40 à 90 mots).
- TEF IRN : 2 sections en 30 min — A) message pour prendre des nouvelles (40 mots minimum, langage standard),
  B) exposer ses motivations pour convaincre (100 mots minimum).
- DELF B2 : production écrite argumentée, 250 mots minimum, 60 min.
Les sujets et modèles sont rédigés par l'application ; aucun sujet officiel n'est repris.
Usage : python3 -I scripts/write_writing.py
"""
import json, os, re

def words(t):
    return len([w for w in re.split(r"\s+", t.strip()) if re.search(r"\w", w)])

FORMATS = {
  'tcf': {'title': 'TCF IRN', 'minutes': 30, 'source_id': 'SRC-TCF-IRN', 'tasks': {
    't1': {'label': 'Tâche 1 — Décrire', 'min': 30, 'max': 60, 'advice_min': 7, 'register': 'any'},
    't2': {'label': 'Tâche 2 — Raconter', 'min': 40, 'max': 90, 'advice_min': 10, 'register': 'any'},
    't3': {'label': 'Tâche 3 — Donner son avis', 'min': 40, 'max': 90, 'advice_min': 13, 'register': 'any'}}},
  'tef': {'title': 'TEF IRN', 'minutes': 30, 'source_id': 'SRC-TEF-IRN-EE-2025', 'tasks': {
    'a': {'label': 'Section A — Prendre des nouvelles', 'min': 40, 'max': None, 'advice_min': 10, 'register': 'standard'},
    'b': {'label': 'Section B — Exposer ses motivations pour convaincre', 'min': 100, 'max': None, 'advice_min': 20, 'register': 'formal'}}},
  'delf': {'title': 'DELF B2', 'minutes': 60, 'source_id': 'SRC-DELF-B2', 'tasks': {
    'pe': {'label': 'Production écrite argumentée', 'min': 250, 'max': None, 'advice_min': 60, 'register': 'formal'}}},
}

P = []
def prompt(id, fmt, task, text, model, expressions):
    P.append(dict(id=id, format=fmt, task=task, prompt=text, model=model, expressions=expressions))

prompt('tcf-t1-appartement', 'tcf', 't1',
 "Vous venez d'emménager dans un nouvel appartement. Vous écrivez un message à un ami pour le lui décrire : les pièces, le quartier et ce que vous aimez le plus.",
 "Salut Léo, ça y est, j'ai emménagé ! L'appartement est au troisième étage, avec un grand salon lumineux, une petite cuisine et deux chambres. Le quartier est calme : il y a un marché le samedi et un parc juste en face. Ce que je préfère, c'est le balcon. Viens me voir bientôt ! Nadia",
 ["ça y est", "il y a … juste en face", "ce que je préfère, c'est …"])
prompt('tcf-t1-sac', 'tcf', 't1',
 "Vous avez oublié votre sac dans le train. Vous écrivez au service des objets trouvés pour le décrire précisément.",
 "Madame, Monsieur, j'ai oublié mon sac hier soir dans le train Lyon-Grenoble de 18 h 05. C'est un sac à dos bleu marine, en tissu, avec une poche rouge sur le devant. Il contient un ordinateur portable noir et un carnet. Pourriez-vous me prévenir si vous le retrouvez ? Merci d'avance. Amir Haddad",
 ["Madame, Monsieur,", "c'est un … en tissu, avec …", "Pourriez-vous me prévenir si … ?", "Merci d'avance."])
prompt('tcf-t2-formation', 'tcf', 't2',
 "Un ami vous demande comment se passe votre nouvelle formation. Vous lui racontez une journée type.",
 "Bonjour Paul, merci pour ton message ! Ma formation se passe très bien. Le matin, je prends le tramway à 7 h 30 et j'arrive au centre vers 8 h. Nous avons d'abord trois heures de cours théoriques, puis nous déjeunons tous ensemble à la cantine. L'après-midi, nous faisons des exercices pratiques en atelier : c'est la partie que je préfère. Je rentre vers 17 h, fatigué mais content. Et toi, quoi de neuf ? Karim",
 ["d'abord … puis … l'après-midi …", "c'est la partie que je préfère", "fatigué mais content", "Et toi, quoi de neuf ?"])
prompt('tcf-t2-weekend', 'tcf', 't2',
 "Vous racontez à une amie le week-end que vous avez passé dans une ville française.",
 "Chère Lucie, je reviens d'un week-end à Bordeaux ! Samedi matin, nous avons visité le centre historique et nous nous sommes promenés le long de la Garonne. À midi, nous avons goûté des cannelés dans une petite pâtisserie. L'après-midi, il a plu, alors nous sommes allés dans un musée. Dimanche, nous avons loué des vélos pour découvrir les quais. J'ai adoré cette ville, je te la conseille ! Bises, Mei",
 ["nous nous sommes promenés le long de …", "il a plu, alors …", "j'ai adoré …, je te la conseille !"])
prompt('tcf-t3-telephone', 'tcf', 't3',
 "Sur un forum, on demande : « Faut-il interdire les téléphones portables à l'école ? » Vous donnez votre avis.",
 "À mon avis, il faut limiter les téléphones à l'école, mais pas les interdire complètement. D'un côté, ils empêchent les élèves de se concentrer et favorisent parfois le harcèlement. De l'autre, ils peuvent être utiles en cas d'urgence ou pour certaines activités en classe. Je pense donc qu'il vaudrait mieux les ranger pendant les cours et autoriser les enseignants à les utiliser quand c'est pertinent.",
 ["À mon avis, …", "D'un côté, … De l'autre, …", "Je pense donc qu'il vaudrait mieux …"])
prompt('tcf-t3-ville', 'tcf', 't3',
 "Pensez-vous qu'il vaut mieux vivre en ville ou à la campagne ? Vous donnez votre avis en expliquant pourquoi.",
 "Personnellement, je préfère vivre en ville. D'abord, on y trouve facilement du travail, des transports en commun et des services comme les hôpitaux ou les écoles. Ensuite, la vie culturelle y est plus riche : cinémas, musées, concerts. Bien sûr, la campagne offre plus de calme et de nature, mais je m'y sentirais isolé. C'est pourquoi la ville me convient mieux.",
 ["Personnellement, je préfère …", "D'abord, … Ensuite, …", "Bien sûr, …, mais …", "C'est pourquoi …"])
prompt('tef-a-voisine', 'tef', 'a',
 "Votre voisine a été hospitalisée. Vous lui écrivez un message pour prendre de ses nouvelles et lui proposer votre aide. Attention : utilisez le langage standard, pas le langage « texto ».",
 "Chère Madame Martin, j'ai appris par le gardien que vous étiez à l'hôpital depuis lundi. J'espère que ce n'est pas trop grave et que vous êtes bien soignée. Comment vous sentez-vous ? Savez-vous quand vous pourrez rentrer ? Pendant votre absence, je peux arroser vos plantes et relever votre courrier, si vous le souhaitez. N'hésitez pas à me demander. Je vous souhaite un prompt rétablissement. Sophie, votre voisine du deuxième",
 ["j'ai appris par … que …", "J'espère que …", "Savez-vous quand … ?", "N'hésitez pas à …", "Je vous souhaite un prompt rétablissement."])
prompt('tef-a-etudes', 'tef', 'a',
 "Une amie est partie vivre à l'étranger pour ses études. Vous lui écrivez pour prendre de ses nouvelles et lui poser des questions sur sa nouvelle vie.",
 "Chère Aïcha, cela fait déjà un mois que tu es partie et tu me manques ! Comment se passent tes cours à l'université ? As-tu trouvé un logement agréable ? J'imagine que tout est nouveau : la langue, la nourriture, le climat… Est-ce que tu as déjà rencontré d'autres étudiants ? Raconte-moi tout quand tu auras un moment. Je t'embrasse, Clara",
 ["cela fait déjà … que …", "Comment se passent … ?", "As-tu … ?", "Raconte-moi tout quand tu auras un moment."])
prompt('tef-b-benevole', 'tef', 'b',
 "Votre association de quartier cherche un ou une bénévole pour organiser des cours de soutien scolaire. Vous écrivez au président de l'association pour proposer votre candidature et le convaincre.",
 "Monsieur le Président, j'ai lu votre annonce dans le bulletin du quartier et je souhaiterais proposer ma candidature pour organiser les cours de soutien scolaire. Je suis comptable de formation et j'ai déjà aidé mes neveux en mathématiques pendant plusieurs années : j'aime expliquer et je sais être patient. Par ailleurs, je suis disponible deux soirs par semaine et le samedi matin. Ce projet me tient à cœur, car je crois que la réussite scolaire ne devrait pas dépendre des moyens des familles. Enfin, habitant le quartier depuis dix ans, je connais bien les familles et les écoles. Je serais heureux de vous rencontrer pour en parler. Je vous prie d'agréer, Monsieur le Président, mes salutations distinguées. Omar Benali",
 ["je souhaiterais proposer ma candidature pour …", "Par ailleurs, …", "Ce projet me tient à cœur, car …", "Enfin, …", "Je serais heureux de vous rencontrer pour en parler.", "Je vous prie d'agréer, …, mes salutations distinguées."])
prompt('tef-b-jardin', 'tef', 'b',
 "La mairie propose des parcelles dans un jardin partagé. Vous écrivez au service concerné pour obtenir une parcelle en expliquant vos motivations.",
 "Madame, Monsieur, j'ai appris que la mairie mettait à disposition des parcelles dans le nouveau jardin partagé de la rue des Lilas, et je souhaiterais en obtenir une. Habitant un appartement sans balcon, je rêve depuis longtemps de cultiver mes propres légumes. Ce jardin me permettrait aussi de rencontrer mes voisins et de partager des savoir-faire : j'ai grandi à la campagne et je pourrais conseiller les débutants. De plus, je m'engage à respecter le règlement et à participer aux journées d'entretien collectif. Je reste à votre disposition pour tout renseignement complémentaire. Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées. Lina Petrova",
 ["je souhaiterais en obtenir une", "Ce jardin me permettrait aussi de …", "De plus, je m'engage à …", "Je reste à votre disposition pour tout renseignement complémentaire."])
prompt('delf-bibliotheque', 'delf', 'pe',
 "Vous lisez dans le journal local que la municipalité envisage de remplacer la bibliothèque de votre quartier par un parking. Vous écrivez au courrier des lecteurs pour donner votre opinion de façon argumentée (250 mots minimum).",
 "Madame, Monsieur,\n\nJ'ai appris avec inquiétude, dans votre édition du 3 mars, que la municipalité envisageait de remplacer la bibliothèque de notre quartier par un parking. Je comprends que le stationnement soit difficile dans le centre, mais je suis convaincu que ce projet serait une erreur.\n\nD'abord, la bibliothèque est bien plus qu'un lieu où l'on emprunte des livres. Les enfants y font leurs devoirs, les personnes âgées y lisent la presse et les demandeurs d'emploi y utilisent gratuitement les ordinateurs. Supprimer ce lieu reviendrait à priver les habitants les plus modestes d'un service essentiel.\n\nEnsuite, construire un parking attirerait encore plus de voitures dans des rues déjà saturées. Alors que la ville affirme vouloir réduire la pollution, ce choix irait dans le sens contraire. Il existe d'autres solutions : développer les lignes de bus, créer des parkings relais à l'entrée de la ville ou encourager le covoiturage.\n\nDe plus, la bibliothèque accueille chaque semaine des ateliers de lecture pour les tout-petits, des cours de français pour adultes et des rencontres avec des auteurs. Ces activités gratuites créent des liens entre des habitants qui, sans elles, ne se croiseraient jamais.\n\nCertes, l'entretien d'une bibliothèque a un coût. Néanmoins, il s'agit d'un investissement dans l'éducation et dans le lien social, dont les bénéfices dépassent largement les économies attendues.\n\nC'est pourquoi j'invite la municipalité à renoncer à ce projet et à organiser une concertation avec les habitants. Je suis certain que, ensemble, nous trouverons une solution qui préserve à la fois notre bibliothèque et la qualité de vie du quartier.\n\nVeuillez agréer, Madame, Monsieur, l'expression de mes salutations distinguées.\n\nYacine Morel",
 ["J'ai appris avec inquiétude, …, que …", "Je comprends que … (subjonctif), mais je suis convaincu que …", "Supprimer ce lieu reviendrait à …", "Alors que …, ce choix irait dans le sens contraire.", "Certes, … Néanmoins, …", "C'est pourquoi j'invite … à …"])
prompt('delf-service-civique', 'delf', 'pe',
 "Le site d'une association de jeunes vous demande un article : « Un service civique obligatoire de six mois pour tous les jeunes est-il une bonne idée ? » Vous présentez votre point de vue de façon argumentée (250 mots minimum).",
 "Un service civique obligatoire : une fausse bonne idée ?\n\nL'idée d'imposer à tous les jeunes six mois de service civique revient régulièrement dans le débat public. Ses défenseurs y voient un moyen de renforcer la cohésion nationale ; ses opposants dénoncent une contrainte de plus. Qu'en penser ?\n\nIl faut reconnaître que ce projet présente de réels avantages. En travaillant dans une association, un hôpital ou une collectivité, les jeunes découvriraient des milieux qu'ils ne fréquentent jamais. Ils rencontreraient des personnes d'origines et de parcours différents, ce qui favoriserait la compréhension mutuelle. Par ailleurs, cette expérience pourrait les aider à choisir leur orientation professionnelle. Elle leur donnerait enfin l'occasion de se sentir utiles et reconnus, à un âge où beaucoup doutent de leur place dans la société.\n\nCependant, rendre ce service obligatoire soulève plusieurs difficultés. D'une part, l'engagement perd une partie de son sens lorsqu'il est imposé : un bénévolat contraint risque de produire plus de frustration que de solidarité. D'autre part, accueillir chaque année des centaines de milliers de jeunes exigerait des moyens considérables, que les associations n'ont pas toujours. Enfin, certains jeunes, qui travaillent déjà ou aident leur famille, seraient pénalisés.\n\nÀ mon sens, plutôt que d'imposer ce service, il vaudrait mieux le rendre plus attractif : mieux l'indemniser, le valoriser dans les études et dans la recherche d'emploi, et le faire connaître dans tous les quartiers. Ainsi, l'engagement resterait un choix, mais un choix accessible à tous.\n\nEn conclusion, l'objectif de cohésion est légitime, mais c'est par l'envie et non par la contrainte que l'on donne aux jeunes le goût de s'engager.",
 ["Il faut reconnaître que …", "Cependant, … D'une part, … D'autre part, … Enfin, …", "À mon sens, plutôt que d'…, il vaudrait mieux …", "Ainsi, …", "En conclusion, …"])

out = []
for p in P:
    t = FORMATS[p['format']]['tasks'][p['task']]
    n = words(p['model'])
    assert n >= t['min'], (p['id'], n, t['min'])
    if t['max']: assert n <= t['max'], (p['id'], n, t['max'])
    for e in p['expressions']:
        core = e.split('…')[0].strip(' ,.(')
        assert core.lower() in p['model'].lower(), (p['id'], e)
    out.append({**p, 'model_words': n})
path = os.path.join(os.path.dirname(__file__), '..', 'src', 'writing', 'data', 'fr.json')
json.dump({'note': "Sujets et modèles originaux, rédigés par l'application (brouillon). Formats d'après les pages des certificateurs lues le 2026-12-21 ; aucun sujet officiel repris.",
           'review_status': 'draft', 'written_at': '2026-12-21', 'formats': FORMATS, 'prompts': out},
          open(path, 'w'), ensure_ascii=False, indent=2)
print(len(out), 'sujets', {p['id']: p['model_words'] for p in out})
