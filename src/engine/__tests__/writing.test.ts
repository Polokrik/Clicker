import { describe, expect, it } from 'vitest'
import { analyzeWriting, countWords } from '../writing'
import { taskOf, writingFormats, writingPrompts } from '../../writing'

describe('expression écrite', () => {
  it('formats officiels : TCF 3 tâches, TEF 2 sections (40 / 100 mots), DELF 250 mots', () => {
    expect(Object.keys(writingFormats.tcf.tasks)).toHaveLength(3)
    expect(writingFormats.tef.tasks.a.min).toBe(40)
    expect(writingFormats.tef.tasks.b.min).toBe(100)
    expect(writingFormats.delf.tasks.pe.min).toBe(250)
  })

  it('chaque modèle respecte la longueur de sa tâche et passe sa propre analyse', () => {
    for (const p of writingPrompts) {
      const a = analyzeWriting(p.model, taskOf(p))
      expect(a.lengthOk, p.id).toBe(true)
      expect(a.sms, p.id).toEqual([])
      expect(a.informalInFormal, p.id).toBe(false)
      if (taskOf(p).register === 'formal' && p.format === 'tef') expect(a.hasClosing, p.id).toBe(true)
    }
  })

  it('compte les mots, repère connecteurs, langage SMS et tutoiement en registre formel', () => {
    expect(countWords("J'ai mangé, puis — je suis parti.")).toBe(6)
    const a = analyzeWriting('Salut, pk tu viens pas ? Mais bon, donc à mon avis tu as tort.', { min: 40, max: null, register: 'formal' })
    expect(a.lengthOk).toBe(false)
    expect(a.sms).toContain('pk')
    expect(a.informalInFormal).toBe(true)
    expect(a.connectors.opposition).toContain('mais')
    expect(a.connectors.consequence).toContain('donc')
    expect(a.connectors.opinion).toContain('à mon avis')
  })

  it('signale les mots répétés', () => {
    const a = analyzeWriting('Le projet est utile. Le projet coûte cher. Ce projet divise. Mais le projet avance.', { min: 1, max: null, register: 'any' })
    expect(a.repeated[0]).toEqual({ word: 'projet', count: 4 })
  })
})
