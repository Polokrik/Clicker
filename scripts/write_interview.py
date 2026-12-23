"""Questions d'entraînement à l'entretien d'assimilation : ORIGINALES, rédigées par l'application.

Il n'existe pas de liste officielle et complète des questions posées en entretien. Chaque question
dit ce qu'elle permet de vérifier, les points à aborder, et des relances possibles. Pas de réponse
modèle à réciter : l'agent évalue une personne, pas un texte appris.
"""
import json, os

out = []

def q(id, theme, question, purpose, points, followups, expressions):
    assert 3 <= len(points) <= 4 and len(followups) == 2 and 2 <= len(expressions) <= 3, id
    out.append(dict(id=f'interview-{id}', theme=theme, question=question, purpose=purpose,
                    points=points, followups=followups, expressions=expressions))

# ── Parcours et motivations ──
q('parcours', 'parcours', 'Pouvez-vous vous présenter et raconter votre parcours en France ?',
  'Parler de soi clairement, dans l’ordre, avec des dates.',
  ['Quand et pourquoi vous êtes venu en France', 'Les grandes étapes : ville, travail ou études, famille', 'Votre situation aujourd’hui'],
  ['Qu’est-ce qui a été le plus difficile à votre arrivée ?', 'Et avant la France, que faisiez-vous ?'],
  ['Je suis arrivé(e) en France en…', 'Depuis cette date, je…', 'Aujourd’hui, je travaille comme…'])
q('motivation', 'parcours', 'Pourquoi voulez-vous devenir français ?',
  'Donner des raisons personnelles et sincères, pas une formule apprise.',
  ['Votre attachement à la France, avec un exemple vécu', 'Ce que la nationalité changera pour vous', 'Votre envie de participer : voter, vous engager'],
  ['Une carte de résident ne vous suffit pas ?', 'Qu’est-ce que cela changera dans votre vie de tous les jours ?'],
  ['Pour moi, devenir français, c’est…', 'Ma vie est ici, parce que…', 'Je voudrais pouvoir…'])
q('avenir', 'parcours', 'Comment voyez-vous votre avenir en France ?',
  'Montrer un projet de vie durable en France.',
  ['Un projet concret : travail, formation, logement', 'La place de votre famille ou de vos proches', 'Ce que vous faites déjà pour y arriver'],
  ['Envisagez-vous de repartir un jour ?', 'Où serez-vous dans dix ans, selon vous ?'],
  ['D’ici quelques années, j’aimerais…', 'Mon projet, c’est de…', 'J’ai déjà commencé à…'])
q('pays-origine', 'parcours', 'Quels liens gardez-vous avec votre pays d’origine ?',
  'Répondre simplement : garder des liens est permis.',
  ['Les liens que vous avez encore : famille, langue, voyages', 'La place de la France dans votre vie quotidienne', 'Comment les deux vont ensemble pour vous'],
  ['Garderez-vous votre autre nationalité ?', 'Quelle langue parlez-vous à la maison ?'],
  ['Je suis resté(e) en contact avec…', 'En même temps, ma vie quotidienne est…', 'Les deux font partie de moi.'])

# ── Vie en France ──
q('quotidien', 'vie', 'Racontez-moi une semaine ordinaire de votre vie en France.',
  'Montrer une vie quotidienne en France et parler avec aisance.',
  ['Votre travail ou vos études', 'Vos loisirs et vos sorties', 'Les personnes que vous voyez : collègues, voisins, amis'],
  ['Avec qui parlez-vous français pendant la semaine ?', 'Que faites-vous le week-end ?'],
  ['En semaine, je…', 'D’habitude, le samedi…', 'De temps en temps, nous…'])
q('actualite', 'vie', 'Quel sujet d’actualité en France vous a intéressé récemment ?',
  'Montrer que vous suivez la vie du pays et que vous savez donner un avis.',
  ['Le sujet, expliqué en deux phrases', 'Pourquoi il vous intéresse', 'Votre avis, avec une raison'],
  ['Comment vous informez-vous ?', 'Que répondez-vous à ceux qui pensent le contraire ?'],
  ['J’ai suivi…', 'Ce qui m’a marqué, c’est…', 'À mon avis, … parce que…'])
q('region', 'vie', 'Parlez-moi de la ville ou de la région où vous vivez.',
  'Connaître l’endroit où l’on vit.',
  ['Où elle se trouve et ce qui la caractérise', 'Un lieu, un monument ou une tradition', 'Ce que vous y aimez, ce qui pourrait être mieux'],
  ['Comment s’appelle votre maire ?', 'Quel endroit conseillez-vous à un visiteur ?'],
  ['J’habite à…, dans la région…', 'La ville est connue pour…', 'Ce que je préfère, c’est…'])
q('demarche', 'vie', 'Racontez une démarche administrative que vous avez faite en France.',
  'Montrer que vous savez vous débrouiller avec les administrations.',
  ['La démarche et l’administration concernée', 'Les étapes et les documents demandés', 'Une difficulté, et comment vous l’avez réglée'],
  ['Qui vous a aidé ?', 'Que feriez-vous autrement aujourd’hui ?'],
  ['J’ai dû…', 'On m’a demandé de fournir…', 'Finalement, j’ai réussi à…'])

# ── Valeurs de la République ──
q('devise', 'valeurs', 'Que signifie pour vous la devise « Liberté, Égalité, Fraternité » ?',
  'Expliquer avec ses mots, et avec des exemples.',
  ['Liberté : un exemple et sa limite, les droits des autres', 'Égalité : la même loi pour tous', 'Fraternité : la solidarité, avec un exemple concret'],
  ['Lequel de ces trois mots compte le plus pour vous ?', 'Donnez-moi un exemple de fraternité que vous avez vu.'],
  ['La liberté, c’est pouvoir…, à condition de…', 'L’égalité veut dire que…', 'Par exemple, la Sécurité sociale…'])
q('laicite', 'valeurs', 'Comment expliqueriez-vous la laïcité à quelqu’un qui arrive en France ?',
  'Comprendre la laïcité : liberté de croire ou non, et neutralité de l’État.',
  ['Chacun est libre de croire, de ne pas croire, de changer de religion', 'L’État est neutre : il ne favorise aucune religion', 'Les agents publics doivent être neutres dans leur travail', 'Un exemple : l’école publique, la mairie'],
  ['La laïcité interdit-elle les religions ?', 'Un élève peut-il refuser un cours à cause de sa religion ?'],
  ['La laïcité garantit…', 'L’État ne favorise…', 'Concrètement, dans une école publique…'])
q('egalite-fh', 'valeurs', 'Que représente l’égalité entre les femmes et les hommes en France ?',
  'Montrer que vous connaissez et acceptez ce principe.',
  ['Les mêmes droits : voter, travailler, étudier, divorcer', 'Personne n’a besoin de l’accord de son conjoint pour travailler ou ouvrir un compte', 'Un exemple dans votre vie ou autour de vous'],
  ['Comment sont prises les décisions chez vous ?', 'Existe-t-il encore des inégalités, selon vous ?'],
  ['Les femmes et les hommes ont…', 'Personne ne peut…', 'Il reste des progrès à faire, par exemple…'])
q('situation-voisin', 'valeurs', 'Un collègue refuse de serrer la main d’une collègue parce que c’est une femme. Qu’en pensez-vous ?',
  'Appliquer un principe à une situation réelle.',
  ['Nommer le problème : traiter une personne autrement à cause de son sexe', 'Dire votre position clairement et calmement', 'Dire ce que vous feriez'],
  ['Et s’il dit que c’est sa liberté ?', 'À qui peut-on en parler dans une entreprise ?'],
  ['À mes yeux, ce n’est pas acceptable, parce que…', 'Je lui dirais que…', 'Si cela continuait, je…'])

# ── Institutions ──
q('president', 'institutions', 'Expliquez-moi le rôle du Président de la République.',
  'Expliquer une institution avec des mots simples.',
  ['Il est élu par les citoyens, pour cinq ans', 'Il est chef de l’État et chef des armées', 'Il nomme le Premier ministre', 'Il ne vote pas les lois : c’est le Parlement'],
  ['Qui est le Président aujourd’hui ?', 'Quelle différence avec le Premier ministre ?'],
  ['Le Président est élu…', 'C’est lui qui…', 'En revanche, il ne…'])
q('lois', 'institutions', 'Qui fait les lois en France, et comment ?',
  'Comprendre le rôle du Parlement.',
  ['Le Parlement : l’Assemblée nationale et le Sénat', 'Le texte vient du Gouvernement ou des parlementaires', 'Il est discuté, modifié, puis voté', 'La loi s’applique à tous'],
  ['Qui élit les députés ?', 'Peut-on contester une loi ?'],
  ['Le texte est d’abord…, puis…', 'Une fois votée, la loi…', 'Ce sont les députés qui…'])
q('voter', 'institutions', 'Si vous devenez français, voterez-vous ? Pourquoi ?',
  'Montrer l’envie de participer à la vie démocratique.',
  ['Voter est un droit, et un devoir civique', 'Il faut être inscrit sur les listes électorales', 'Une élection qui vous intéresse, et pourquoi'],
  ['Pour quelles élections vote-t-on en France ?', 'Que pensez-vous des gens qui ne votent pas ?'],
  ['Oui, parce que…', 'C’est une façon de…', 'J’attends avec impatience de…'])
q('europe', 'institutions', 'Que vous apporte l’Union européenne dans la vie de tous les jours ?',
  'Situer la France dans l’Union européenne.',
  ['Un exemple concret : circuler, étudier, travailler, payer en euros', 'La France est un pays fondateur', 'Les citoyens élisent les députés européens'],
  ['Citez trois pays de l’Union européenne.', 'Quand vote-t-on pour l’Europe ?'],
  ['Grâce à l’Union européenne, on peut…', 'Par exemple, …', 'La France fait partie de…'])

# ── Droits et devoirs ──
q('droit-devoir', 'droits', 'Donnez un droit important en France, et le devoir qui va avec.',
  'Relier un droit et un devoir.',
  ['Un droit précis, par exemple la santé, l’école ou la liberté d’expression', 'Le devoir correspondant : cotiser, envoyer ses enfants à l’école, respecter les autres', 'Un exemple dans votre vie'],
  ['Que se passe-t-il si on ne respecte pas ce devoir ?', 'Quel devoir vous semble le plus difficile ?'],
  ['On a le droit de…, mais on doit aussi…', 'En échange, chacun…', 'C’est pour cela que…'])
q('impots', 'droits', 'À quoi servent les impôts, selon vous ?',
  'Comprendre la solidarité nationale.',
  ['Ils financent les services publics : écoles, hôpitaux, police, routes', 'Chacun participe selon ses moyens', 'Un service public que vous utilisez'],
  ['Doit-on déclarer ses revenus si on ne paie pas d’impôt ?', 'Que risque une personne qui fraude ?'],
  ['Les impôts servent à…', 'Sans eux, il n’y aurait pas…', 'C’est normal de…'])
q('expression', 'droits', 'Peut-on tout dire en France ?',
  'Connaître la liberté d’expression et ses limites.',
  ['La liberté d’expression est un droit fondamental', 'On peut critiquer le Gouvernement, une idée ou une religion', 'La loi interdit les injures, les menaces et l’incitation à la haine'],
  ['Et sur Internet, est-ce différent ?', 'Que faire face à un message raciste ?'],
  ['En principe, oui, mais…', 'La limite, c’est…', 'La loi punit…'])

# ── Histoire et culture ──
q('date-histoire', 'histoire', 'Quel moment de l’histoire de France vous semble important ? Pourquoi ?',
  'Raconter un évènement et dire ce qu’il a changé.',
  ['L’évènement et sa date', 'Ce qui s’est passé, en deux ou trois phrases', 'Ce qu’il change encore aujourd’hui'],
  ['Que fête-t-on le 14 juillet ?', 'Quel personnage de cette époque connaissez-vous ?'],
  ['J’ai choisi…, en…', 'À cette époque, …', 'Depuis, …'])
q('personnage', 'histoire', 'Parlez-moi d’une personne qui a marqué l’histoire ou la culture françaises.',
  'Présenter un personnage avec des faits simples.',
  ['Qui c’est, et à quelle époque', 'Ce que cette personne a fait', 'Pourquoi vous l’avez choisie'],
  ['Où peut-on voir son œuvre ou une trace d’elle ?', 'Connaissez-vous une femme qui a marqué l’histoire de France ?'],
  ['Je voudrais parler de…', 'Elle est connue pour…', 'Ce que j’admire, c’est…'])
q('culture', 'histoire', 'Quel livre, film, chanson ou plat français aimez-vous ?',
  'Parler d’un goût personnel lié à la culture française.',
  ['Ce que c’est, et comment vous l’avez découvert', 'De quoi il s’agit', 'Pourquoi vous l’aimez'],
  ['Le conseilleriez-vous à un ami ? Pourquoi ?', 'Quelle fête française aimez-vous ?'],
  ['Je l’ai découvert grâce à…', 'C’est l’histoire de…', 'Ça me plaît parce que…'])

# ── Engagement ──
q('participation', 'engagement', 'Comment participez-vous à la vie de votre quartier ou de votre ville ?',
  'Donner un exemple concret de participation, même modeste.',
  ['Un exemple vrai : association, école des enfants, aide aux voisins, sport', 'Ce que vous y faites, et depuis quand', 'Ce que cela vous apporte'],
  ['Et si vous n’avez pas le temps, comment aider quand même ?', 'Quelle association aimeriez-vous rejoindre ?'],
  ['Je donne un coup de main à…', 'Une fois par mois, …', 'Grâce à cela, j’ai rencontré…'])
q('charte', 'engagement', 'Vous allez signer la Charte des droits et devoirs du citoyen français. Qu’est-ce que cela signifie pour vous ?',
  'Comprendre le document que l’on signe.',
  ['Ce que contient la Charte : principes, droits et devoirs', 'Signer, c’est s’engager à les respecter', 'Un principe de la Charte qui compte pour vous'],
  ['L’avez-vous lue en entier ?', 'Quel passage vous a paru difficile ?'],
  ['En la signant, je m’engage à…', 'J’ai retenu surtout…', 'Pour moi, ce n’est pas une formalité, parce que…'])

assert len({x['id'] for x in out}) == len(out)
doc = {
    'review_status': 'draft',
    'note': 'Questions originales rédigées par l’application. Aucune liste officielle complète des questions d’entretien n’est publiée.',
    'checked_at': '2026-12-23',
    'references': [
        {'title': 'Charte des droits et devoirs du citoyen français', 'url': 'https://www.immigration.interieur.gouv.fr/sites/dgef/files/2025-04/Charte-des-droits-et-devoirs-du-citoyen-francais.pdf'},
        {'title': 'Livret du citoyen (juillet 2026)', 'url': 'https://www.immigration.interieur.gouv.fr/sites/dgef/files/medias/documents/2026-07/LIVRET%20DU%20CITOYEN%202026_0.pdf'},
        {'title': 'Décret n° 2025-648 du 15 juillet 2025', 'url': 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000051900519'},
    ],
    'themes': {'parcours': 'Parcours et motivations', 'vie': 'Vie en France', 'valeurs': 'Valeurs de la République', 'institutions': 'Institutions', 'droits': 'Droits et devoirs', 'histoire': 'Histoire et culture', 'engagement': 'Engagement'},
    'questions': out,
}
json.dump(doc, open(os.path.join(os.path.dirname(__file__), '..', 'src', 'interview', 'data', 'fr.json'), 'w'), ensure_ascii=False, indent=2)
print(len(out), 'questions')
