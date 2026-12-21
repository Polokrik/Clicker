"""Lot 3 de règles de français (pack en-fr) : 8 veines, 64 cartes. Contenu rédigé par l'application (brouillon).
Usage : python3 -I scripts/write_french_lot3.py"""
import json, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'content', 'packs', 'en-fr')
def toks(s): return [t.strip('.,!?;:«»') for t in s.split() if t.strip('.,!?;:«»')]
V = []
def vein(id, name, pattern, note, cefr, cost, prereq, filon, items): V.append((id, name, pattern, note, cefr, cost, prereq, filon, items))

vein('negation', 'Negation', 'ne + verb + pas / jamais / plus / rien / personne / aucun · ne … que = only',
 "French negation has two parts around the verb. Personne and rien can also be subjects: «personne ne vient».", 'A2', 150, ['gender_traps'], 'traps', [
 ('jamais', 'ne mange jamais', 'jamais', 'never', "Je ne mange jamais de viande.", "I never eat meat.", ['toujours', 'pas'], ['pas jamais', 'jamais pas', 'rien'], "Ne … jamais replaces ne … pas: never «ne … pas jamais».", True),
 ('plus', 'ne fume plus', 'plus', 'no longer', "Il ne fume plus depuis un an.", "He hasn't smoked for a year.", ['encore', 'pas'], ['pas plus', 'jamais', 'encore'], "Ne … plus = no longer, not any more.", True),
 ('rien', "n'ai rien compris", 'rien', 'nothing', "Je n'ai rien compris.", "I didn't understand anything.", ['pas', 'tout'], ['pas rien', 'personne', 'aucun'], "In compound tenses, rien goes before the participle: je n'ai rien compris.", True),
 ('personne', 'ne connais personne', 'personne', 'nobody', "Je ne connais personne ici.", "I don't know anybody here.", ['pas', 'aucun'], ['pas personne', "quelqu'un", 'aucun'], "Ne … personne = nobody, not anybody.", True),
 ('personne_ne', 'personne ne viendra', 'personne ne', 'nobody (subject)', "Ce soir, personne ne viendra.", "Tonight, nobody will come.", ['pas', 'aucun'], ['personne ne pas', 'pas personne', 'aucun ne'], "As a subject: personne ne + verb, without «pas».", True),
 ('ne_que', "n'ai que dix euros", 'que', 'only', "Je n'ai que dix euros.", "I only have ten euros.", ['seulement', 'pas'], ['pas', 'seulement que', 'juste'], "Ne … que means «only»: it is a restriction, not a negation.", False),
 ('pas_encore', "n'est pas encore arrivée", 'pas encore', 'not yet', "Elle n'est pas encore arrivée.", "She hasn't arrived yet.", ['encore', 'jamais'], ['encore pas', 'plus encore', 'jamais encore'], "Ne … pas encore = not yet.", True),
 ('aucune', "n'ai aucune idée", 'aucune', 'no (not any)', "Je n'ai aucune idée.", "I have no idea.", ['aucun', 'pas'], ['aucun', 'pas aucune', "pas d'aucune"], "Aucun agrees with the noun: aucune idée (f.), aucun problème (m.).", True),
])
vein('future', 'Irregular future', "j'irai · je serai · j'aurai · je ferai · je pourrai · je viendrai · je verrai · je devrai",
 "Future = stem + -ai, -as, -a, -ons, -ez, -ont. The most common verbs have an irregular stem.", 'A2', 200, ['irregular_present'], 'traps', [
 ('irai', "j'irai", "j'irai", 'I will go', "Demain, j'irai à la préfecture.", "Tomorrow, I will go to the prefecture.", ['allerai', 'vais'], ["j'allerai", 'je irai', "j'aillerai"], "Aller → ir- : j'irai, tu iras, il ira…", True),
 ('serons', 'nous serons', 'serons', 'we will be', "L'année prochaine, nous serons en France.", "Next year, we will be in France.", ['étrons', 'sommes'], ['étrons', 'sera', 'seront'], "Être → ser- : je serai, nous serons.", True),
 ('auras', 'tu auras', 'auras', 'you will have', "Dans un mois, tu auras ta réponse.", "In a month, you will have your answer.", ['avras', 'as'], ['avras', 'aura', 'avrais'], "Avoir → aur- : j'aurai, tu auras.", True),
 ('feront', 'ils feront', 'feront', 'they will do', "Ce week-end, ils feront les courses.", "This weekend, they will do the shopping.", ['fairont', 'font'], ['faieront', 'ferons', 'fairont'], "Faire → fer- : je ferai, ils feront.", True),
 ('pourrez', 'vous pourrez', 'pourrez', 'you will be able to', "Est-ce que vous pourrez venir lundi ?", "Will you be able to come on Monday?", ['pouvrez', 'pouvez'], ['pouvrez', 'pourez', 'pouverez'], "Pouvoir → pourr- (two r).", True),
 ('viendra', 'viendra', 'viendra', 'will come', "Elle viendra avec son mari.", "She will come with her husband.", ['venira', 'vient'], ['venira', 'viendrai', 'vienra'], "Venir → viendr- : je viendrai, elle viendra.", True),
 ('verrons', 'nous verrons', 'verrons', 'we will see', "Nous verrons le résultat demain.", "We will see the result tomorrow.", ['voirons', 'voyons'], ['voirons', 'verons', 'voyerons'], "Voir → verr- (two r).", True),
 ('devrez', 'vous devrez', 'devrez', 'you will have to', "Vous devrez présenter votre passeport.", "You will have to show your passport.", ['devez', 'deverez'], ['deverez', 'devrai', 'doivrez'], "Devoir → devr- : je devrai, vous devrez.", True),
])
vein('object_pronouns', 'Object pronouns: le, la, lui, leur', "direct object → le / la / les · indirect object (à quelqu'un) → lui / leur · before the verb",
 "Voir quelqu'un → le, la, les. Parler À quelqu'un → lui, leur. The pronoun goes before the conjugated verb (or before the infinitive).", 'B1', 300, ['irregular_present'], 'further', [
 ('la', 'je la vois', 'la', 'her (direct object)', "Ta sœur ? Je la vois demain.", "Your sister? I'm seeing her tomorrow.", ['lui', 'leur'], ['lui', 'le', 'leur'], "Voir quelqu'un (direct) → la for a woman.", True),
 ('lui_tel', 'je lui téléphone', 'lui', 'him / her (indirect)', "Ton père ? Je lui téléphone ce soir.", "Your father? I'm calling him tonight.", ['le', 'leur'], ['le', 'la', 'leur'], "Téléphoner À quelqu'un → lui (him or her).", True),
 ('leur', 'je leur écris', 'leur', 'them (indirect)', "Tes parents ? Je leur écris souvent.", "Your parents? I often write to them.", ['les', 'leurs'], ['les', 'leurs', 'lui'], "Écrire À quelqu'un → leur (invariable, no -s).", True),
 ('le', 'je le lis', 'le', 'it (direct, m.)', "Ce livre ? Je le lis en ce moment.", "This book? I'm reading it at the moment.", ['lui', 'la'], ['lui', 'la', 'les'], "Lire quelque chose (direct) → le for a masculine noun.", True),
 ('les', 'je les ai envoyés', 'les', 'them (direct)', "Les documents ? Je les ai envoyés hier.", "The documents? I sent them yesterday.", ['leur', 'lui'], ['leur', 'lui', 'le'], "Direct object plural → les (and the participle agrees: envoyés).", True),
 ('lui_demander', 'vais lui demander', 'lui', 'ask him / her', "Le directeur ? Je vais lui demander.", "The director? I'm going to ask him.", ['le', 'leur'], ['le', 'la', 'leur'], "Demander À quelqu'un → lui, placed before the infinitive.", False),
 ('le_lui', 'je le lui donne', 'le lui', 'I give it to him / her', "Ce dossier, je le lui donne demain.", "This file, I'm giving it to him tomorrow.", ['lui', 'la'], ['lui le', 'la lui', 'le à lui'], "Order: le / la / les before lui / leur.", True),
 ('montre_le_moi', 'Montre-le-moi', 'Montre-le-moi', 'show it to me', "Ton passeport ? Montre-le-moi !", "Your passport? Show it to me!", ['moi', 'lui'], ['Montre-moi-le', 'Le montre-moi', 'Montre-lui-le'], "Affirmative imperative: verb-le-moi, with hyphens.", True),
])
vein('imparfait_pc', 'Imparfait or passé composé?', 'imparfait: background, habit, description · passé composé: a completed event',
 "The imparfait sets the scene or describes a habit; the passé composé tells what happened. Time words help: chaque été (habit), soudain (event).", 'B1', 350, ['perfect_tense'], 'further', [
 ('partions', 'nous partions', 'partions', 'we used to go', "Chaque été, nous partions en Bretagne.", "Every summer, we used to go to Brittany.", ['partons', 'partis'], ['sommes partis', 'partons', 'partirons'], "Repeated habit in the past (chaque été) → imparfait.", False),
 ('a_sonne', 'a sonné', 'a sonné', 'rang (suddenly)', "Soudain, le téléphone a sonné.", "Suddenly, the phone rang.", ['sonnait', 'sonne'], ['sonnait', 'sonne', 'avait sonné'], "A sudden, completed event (soudain) → passé composé.", False),
 ('cuisinais', 'je cuisinais', 'cuisinais', 'I was cooking', "Pendant que je cuisinais, les enfants jouaient.", "While I was cooking, the children were playing.", ['cuisine', 'cuisiné'], ['ai cuisiné', 'cuisine', 'cuisinerai'], "Two actions in progress at the same time (pendant que) → imparfait.", False),
 ('a_vecu', 'a vécu trois ans', 'a vécu', 'lived (for three years)', "Elle a vécu trois ans à Lyon.", "She lived in Lyon for three years.", ['vivait', 'vit'], ['vivait', 'vit', 'vivra'], "A limited, finished period (trois ans) → passé composé.", False),
 ('sommes_alles', 'nous sommes allés', 'sommes allés', 'we went', "Il faisait beau, alors nous sommes allés à la plage.", "The weather was nice, so we went to the beach.", ['allions', 'avons'], ['allions', 'avons allé', 'allons'], "Description (il faisait beau) + event (nous sommes allés).", False),
 ('etais', "quand j'étais", 'étais', 'when I was', "Quand j'étais petit, je jouais au football.", "When I was little, I used to play football.", ['suis', 'ai'], ['ai été', 'suis', 'serai'], "Childhood and descriptions → imparfait.", False),
 ('suis_tombe', 'je suis tombé', 'suis tombé', 'I fell', "Je marchais dans la rue quand je suis tombé.", "I was walking down the street when I fell.", ['tombais', 'tombe'], ['tombais', 'tombe', 'tomberai'], "An event (je suis tombé) interrupts an action in progress (je marchais).", False),
 ('avait', 'il y avait', 'avait', 'there was / were', "Hier, il y avait beaucoup de monde au marché.", "Yesterday, there were a lot of people at the market.", ['a', 'aura'], ['a eu', 'a', 'aura'], "Describing a scene (il y avait, il faisait) → imparfait.", False),
])
vein('comparisons', 'Comparisons', 'plus / moins / aussi … que · autant de … que · meilleur (adjective) / mieux (adverb) · le plus …',
 "Bon → meilleur, bien → mieux: never «plus bon» or «plus bien». The second term of a comparison is introduced by «que».", 'B1', 300, ['adjectives'], 'further', [
 ('meilleur', 'est meilleur que', 'meilleur', 'better (adjective)', "Ce café est meilleur que l'autre.", "This coffee is better than the other one.", ['mieux', 'bon'], ['plus bon', 'mieux', 'plus meilleur'], "Bon → meilleur (describes a noun).", True),
 ('mieux', 'parle mieux', 'mieux', 'better (adverb)', "Elle parle mieux français que moi.", "She speaks French better than I do.", ['meilleur', 'bien'], ['meilleur', 'plus bien', 'plus bon'], "Bien → mieux (describes a verb).", True),
 ('plus_que', 'plus grand que', 'plus grand que', 'bigger than', "Paris est plus grand que Lyon.", "Paris is bigger than Lyon.", ['de', 'comme'], ['plus grand de', 'plus grand comme', 'grand que'], "Plus + adjective + QUE (not «de», not «comme»).", True),
 ('aussi', 'aussi grand que', 'aussi', 'as (tall) as', "Il est aussi grand que son frère.", "He is as tall as his brother.", ['autant', 'comme'], ['autant', 'si', 'comme'], "Equality with an adjective: aussi … que.", True),
 ('autant_de', 'autant de travail', 'autant de', 'as much (+ noun)', "J'ai autant de travail que toi.", "I have as much work as you.", ['aussi', 'que'], ['aussi de', 'autant que', 'plus que de'], "Equality with a noun: autant de … que.", True),
 ('la_plus_belle', 'la plus belle ville', 'la plus belle', 'the most beautiful', "C'est la plus belle ville de la région.", "It's the most beautiful town in the region.", ['beau', 'bonne'], ['la plus beau', 'le plus belle', 'la plus bonne'], "Superlative: le / la / les plus + adjective, everything agrees.", True),
 ('le_meilleur', 'le meilleur restaurant', 'le meilleur', 'the best', "C'est le meilleur restaurant du quartier.", "It's the best restaurant in the area.", ['mieux', 'bon'], ['le plus bon', 'le mieux', 'le plus meilleur'], "Superlative of bon: le meilleur, la meilleure.", True),
 ('moins_que', 'moins que', 'moins que', 'less than', "Il travaille moins que l'an dernier.", "He works less than last year.", ['de', 'comme'], ['moins de', 'moins comme', "moins qu'à"], "After a verb: moins que (moins de is followed by a noun or a number).", True),
])
vein('admin_vocab', 'Administrative French', 'the words of everyday procedures: préfecture, mairie, impôts, CAF…',
 "Naturalisation and daily life involve many procedures. Learn each document with its exact name: the wrong word means the wrong document.", 'B1', 250, ['cities_countries'], 'further', [
 ('titre_sejour', 'titre de séjour', 'titre de séjour', 'residence permit', "Il doit renouveler son titre de séjour.", "He has to renew his residence permit.", ['permis', 'carte'], ['permis de conduire', 'carte Vitale', "avis d'imposition"], "Issued by the préfecture.", False),
 ('piece_justificative', 'une pièce justificative', 'une pièce justificative', 'a supporting document', "Ajoutez une pièce justificative à votre dossier.", "Add a supporting document to your file.", ['théâtre', 'quittance'], ['une pièce de théâtre', 'une quittance', 'un formulaire'], "Any document that proves what you declare.", False),
 ('justificatif_domicile', 'un justificatif de domicile', 'un justificatif de domicile', 'proof of address', "La mairie demande un justificatif de domicile.", "The town hall asks for proof of address.", ['acte', 'relevé'], ['un acte de naissance', 'un relevé de notes', 'un bulletin de salaire'], "For example a recent electricity bill or rent receipt.", False),
 ('avis_imposition', "avis d'imposition", "avis d'imposition", 'tax notice', "Joignez votre dernier avis d'imposition.", "Attach your latest tax notice.", ['titre', 'arrêt'], ['titre de séjour', 'arrêt maladie', 'contrat de travail'], "Sent every year by the tax office, even if you pay no tax.", False),
 ('prendre_rdv', 'prendre rendez-vous', 'prendre rendez-vous', 'to make an appointment', "Il faut prendre rendez-vous en ligne.", "You have to make an appointment online.", ['congé', 'visite'], ['prendre congé', 'rendre visite', 'faire la queue'], "Many offices only receive the public by appointment.", False),
 ('remplir_formulaire', 'remplir un formulaire', 'remplir un formulaire', 'to fill in a form', "Vous devez remplir un formulaire.", "You must fill in a form.", ['verre', 'bail'], ['remplir un verre', 'signer un bail', 'envoyer un colis'], "Remplir = fill in (a form), fill (a glass): context decides.", False),
 ('acte_naissance', 'acte de naissance', 'acte de naissance', 'birth certificate', "La préfecture demande une copie de votre acte de naissance.", "The prefecture asks for a copy of your birth certificate.", ['livret', 'certificat'], ['livret de famille', 'certificat médical', 'acte de mariage'], "Issued by the civil registry of the place of birth.", False),
 ('bulletins_salaire', 'bulletins de salaire', 'bulletins de salaire', 'payslips', "Envoyez vos trois derniers bulletins de salaire.", "Send your last three payslips.", ['relevés', 'contrats'], ['relevés de compte', "avis d'imposition", 'contrats de travail'], "Also called fiches de paie.", False),
])
vein('passive_gerund', 'Passive voice & gérondif', 'être + past participle (+ par) · en + present participle (-ant)',
 "The passive puts the result first (la loi a été votée), often in formal writing. The gérondif (en travaillant) expresses how or when something happens.", 'B2', 600, ['b2_formal'], 'b2', [
 ('a_ete_votee', 'a été votée', 'a été votée', 'was passed', "La loi a été votée par le Parlement.", "The law was passed by Parliament.", ['voté', 'votés'], ['a été voté', 'a voté', 'a été votés'], "In the passive, the participle agrees with the subject: la loi … votée.", True),
 ('sera_construit', 'sera construit', 'sera construit', 'will be built', "Ce pont sera construit l'an prochain.", "This bridge will be built next year.", ['construira', 'construite'], ['construira', 'sera construite', 'va construit'], "Future passive: sera + participle.", True),
 ('ont_ete_publies', 'ont été publiés', 'ont été publiés', 'were published', "Les résultats ont été publiés hier.", "The results were published yesterday.", ['publié', 'sont'], ['ont publié', 'ont été publié', 'sont été publiés'], "Passé composé passive: ont été + participle, agreeing with the subject.", True),
 ('en_travaillant', 'En travaillant', 'En travaillant', 'by working', "En travaillant le soir, il a réussi son examen.", "By working in the evenings, he passed his exam.", ['travaillent', 'travailler'], ['En travaillent', 'En travailler', 'En travaillé'], "Gérondif = en + -ant (stem of «nous» + -ant).", True),
 ('en_conduisant', 'en conduisant', 'en conduisant', 'while driving', "Elle écoute la radio en conduisant.", "She listens to the radio while driving.", ['conduire', 'conduit'], ['en conduisante', 'en conduire', 'en conduit'], "The gérondif never agrees: -ant stays invariable.", True),
 ('tout_en', 'Tout en restant', 'Tout en restant', 'while remaining', "Tout en restant poli, il a refusé.", "While remaining polite, he refused.", ['rester', 'restent'], ['Tout en restent', 'Tout en rester', 'Tout en resté'], "Tout en + -ant stresses that two things happen at once, sometimes in contrast.", True),
 ('etre_envoye', 'doit être envoyé', 'être envoyé', 'be sent', "Le dossier doit être envoyé avant lundi.", "The file must be sent before Monday.", ['envoyer', 'avoir'], ['être envoyer', 'avoir envoyé', 'envoyer été'], "Infinitive passive: être + participle (-é, not -er).", True),
 ('on_ma_vole', "On m'a volé", "On m'a volé", 'someone stole … from me', "On m'a volé mon portefeuille.", "My wallet was stolen.", ['me', 'est'], ['On a me volé', 'On me a volé', "On m'est volé"], "In everyday French, «on» often replaces the passive.", True),
])
vein('participle_agreement', 'Past participle agreement with avoir', "avoir + participle: agreement with the direct object only when it comes BEFORE the verb",
 "With avoir, the participle does not agree with the subject. It agrees with the direct object if that object is placed before the verb (que, la, les…).", 'B2', 650, ['b2_relatives'], 'b2', [
 ('ecrite', "j'ai écrite", 'écrite', 'written (agreeing)', "Voici la lettre que j'ai écrite.", "Here is the letter I wrote.", ['écrit', 'écrits'], ['écrit', 'écrits', 'écrites'], "«que» (= la lettre) comes before the verb → écrite.", True),
 ('ecrit', 'ai écrit une lettre', 'écrit', 'written (no agreement)', "J'ai écrit une lettre.", "I wrote a letter.", ['écrite', 'écrites'], ['écrite', 'écrits', 'écrites'], "The object comes after the verb → no agreement.", True),
 ('prises', 'je les ai prises', 'prises', 'taken (agreeing)', "Ces photos, je les ai prises à Nice.", "These photos, I took them in Nice.", ['pris', 'prise'], ['pris', 'prise', 'prit'], "«les» (= ces photos, f. pl.) comes before → prises.", True),
 ('visitees', 'avez-vous visitées', 'visitées', 'visited (agreeing)', "Quelles villes avez-vous visitées ?", "Which towns did you visit?", ['visité', 'visités'], ['visité', 'visités', 'visitée'], "«Quelles villes» comes before the verb → visitées.", True),
 ('offertes', "qu'il m'a offertes", 'offertes', 'given (agreeing)', "Les fleurs qu'il m'a offertes sont belles.", "The flowers he gave me are beautiful.", ['offert', 'offerts'], ['offert', 'offerts', 'offerte'], "«qu'» (= les fleurs, f. pl.) comes before → offertes.", True),
 ('achete', 'a acheté des chaussures', 'acheté', 'bought (no agreement)', "Elle a acheté des chaussures.", "She bought some shoes.", ['achetée', 'achetées'], ['achetée', 'achetées', 'achetés'], "With avoir, no agreement with the subject «elle».", True),
 ('louee', 'que nous avons louée', 'louée', 'rented (agreeing)', "La voiture que nous avons louée est rouge.", "The car we rented is red.", ['loué', 'louées'], ['loué', 'louées', 'louer'], "«que» (= la voiture) comes before → louée.", True),
 ('signes', 'je les ai signés', 'signés', 'signed (agreeing)', "Ces documents, je les ai signés hier.", "These documents, I signed them yesterday.", ['signé', 'signées'], ['signé', 'signées', 'signer'], "«les» (= ces documents, m. pl.) comes before → signés.", True),
])

pack = json.load(open(os.path.join(OUT, 'pack.json')))
for (vid, name, pat, note, cefr, cost, prereq, filon, items) in V:
    its = []
    for (iid, chunk, word, gloss, ex, en, dis, wrong, n, spot) in items:
        assert chunk.lower() in ex.lower(), (vid, iid, 'chunk')
        assert word in ex, (vid, iid, 'word')
        cloze = ex.replace(word, '___', 1); assert cloze.count('___') == 1
        t = toks(ex); dis = [d for d in dis if d not in t] or ['très']
        assert len(wrong) >= 3 and word not in wrong, (vid, iid)
        its.append(dict(id=f'{vid}_{iid}', chunk=chunk, word=word, translation=gloss, example=ex, example_translation=en, cloze=cloze, tiles=t, distractor_tiles=dis, notes=n, tags=[cefr], wrong=wrong, strict=True, allowSpot=spot))
    json.dump(dict(id=vid, name=name, pattern=pat, pattern_note=note, cefr=cefr, unlock_cost=cost, prereq=prereq, items=its), open(os.path.join(OUT, 'veins', f'{vid}.json'), 'w'), ensure_ascii=False, indent=2)
    f = next(x for x in pack['filons'] if x['id'] == filon)
    if vid not in f['veins']: f['veins'].append(vid)
json.dump(pack, open(os.path.join(OUT, 'pack.json'), 'w'), ensure_ascii=False, indent=2)
print('ok', len(V), 'veines', sum(len(v[8]) for v in V), 'cartes')
