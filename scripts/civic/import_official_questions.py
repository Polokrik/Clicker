"""Importe les intitulés officiels des « questions de connaissance » (examen civique, naturalisation).

Source : ministère de l'Intérieur, PDF daté du 12/12/2025 (voir src/civic/data/sources.json, id SRC-QUESTIONS).
Usage : python3 -I scripts/civic/import_official_questions.py <chemin du PDF> src/civic/data/official-questions.json
Nécessite pdftotext et pdfimages (poppler-utils).

Le PDF ne contient que les intitulés (pas les propositions ni les corrigés). 15 intitulés y sont des
images : ils sont transcrits à la main ci-dessous (IMAGE_TRANSCRIPTIONS), à revérifier sur le PDF.
"""
import hashlib, json, os, subprocess, sys
from datetime import date

pdf, out = sys.argv[1], sys.argv[2]
EXPECTED_SHA256 = '482f5d9f91f0fd33e0726800022c66bd6bac6f8edadd0a2492820a7b5eb2bed6'
DOMAINS = {
  'Principes et valeurs de la République': 'principes_valeurs',
  'Système institutionnel et politique': 'institutions_politique',
  'Droits et devoirs': 'droits_devoirs',
  'Histoire, géographie et culture': 'histoire_geo_culture',
  'Vivre dans la société française': 'societe_francaise',
}
SKIP = ('Examen civique - Naturalisation', 'Questions de connaissance à choix multiples', 'Intitulé de la question')
# Intitulés présents sous forme d'image (pdfimages -list : masques d'une ligne), lus visuellement le 2026-12-21.
IMAGE_TRANSCRIPTIONS = {
  1: ['Que signifie le mot "fraternité" dans la devise française ?',
      'Selon la Constitution, la France est une République...',
      "Selon le principe de laïcité, que signifie la neutralité de l'État ?"],
  4: ["Quel est le dernier État à avoir intégré l'Union Européenne en 2013 ?",
      "Les citoyens de l'Union européenne peuvent-ils voter aux élections locales dans un autre État de l'Union ?",
      "Quelle est la devise de l'Union européenne ?"],
  6: ["Qui peut être appelé à faire partie d'un jury d'assises en France ?"],
  7: ["Quel est l'objectif des lois scolaires de la IIIe République ?",
      "Pourquoi l'année 1958 est importante pour la France ?",
      'Simone Veil est une figure importante de l\'histoire française. Elle a notamment :',
      "Qui a rendu l'école gratuite, laïque et obligatoire ?"],
  8: ['Quelle œuvre a été écrite par Victor Hugo ?'],
  9: ["Quelle mer se situe entre la France et l'Angleterre ?",
      "Quelle chaîne de montagnes est située entre la France et l'Espagne ?"],
  10: ['Qu\'est-ce que le principe de confidentialité dans le domaine de la santé ?'],
}

data = open(pdf, 'rb').read()
sha = hashlib.sha256(data).hexdigest()
if sha != EXPECTED_SHA256:
    print(f'ATTENTION : empreinte différente ({sha}) — le document a peut-être changé, vérifier avant import.')

items, issues, page_domain = [], [], {}
pages = int([l for l in subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout.splitlines() if l.startswith('Pages:')][0].split()[1])
for page in range(1, pages + 1):
    txt = subprocess.run(['pdftotext', '-layout', '-f', str(page), '-l', str(page), pdf, '-'], capture_output=True, text=True).stdout
    domain, buf = None, ''
    for raw in txt.splitlines():
        line = raw.strip()
        if not line or any(line.startswith(s) for s in SKIP) or line == '?':
            continue
        if line in DOMAINS:
            domain = page_domain[page] = DOMAINS[line]
            continue
        buf = f'{buf} {line}'.strip() if buf else line
        if buf.endswith(('?', ':', '...', '…', '..."')):
            items.append({'page': page, 'domain': domain, 'text': buf, 'extraction': 'text'})
            buf = ''
    if buf:
        items.append({'page': page, 'domain': domain, 'text': buf, 'extraction': 'text'})
        issues.append({'page': page, 'issue': 'Intitulé sans ponctuation finale', 'text': buf})
    for t in IMAGE_TRANSCRIPTIONS.get(page, []):
        items.append({'page': page, 'domain': page_domain.get(page), 'text': t, 'extraction': 'manual_from_image'})

counters, seen = {}, {}
for it in items:
    d = it['domain']
    counters[d] = counters.get(d, 0) + 1
    it['id'] = f'OFF-{d}-{counters[d]:03d}'
    key = it['text'].lower()
    if key in seen:
        it['duplicate_of'] = seen[key]
    else:
        seen[key] = it['id']

json.dump({
    'source_id': 'SRC-QUESTIONS',
    'sha256': sha,
    'bytes': len(data),
    'imported_at': str(date.today()),
    'note': "Intitulés officiels publiés, sans propositions ni corrigés officiels. Les entrées 'manual_from_image' sont des transcriptions à revérifier.",
    'counts': counters,
    'extraction_issues': issues,
    'items': items,
}, open(out, 'w'), ensure_ascii=False, indent=2)
print(len(items), counters, 'problèmes :', issues)
