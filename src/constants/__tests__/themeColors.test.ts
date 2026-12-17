import { describe, it, expect } from 'vitest';
import { TEMA_CORES, getBlocoHeaderBgClass, resolveTemaCorKey } from '../themeColors';

describe('themeColors', () => {
  it('defines all expected semantic hex colors', () => {
    expect(TEMA_CORES).toEqual({
      principal: '#0F766E',
      gestante: '#BE185D',
      crianca: '#D97706',
      idoso: '#7C3AED',
      acamado: '#B91C1C',
      hipertensao: '#DC2626',
      diabetes: '#2563EB',
      saudeMental: '#0D9488',
      prevencao: '#16A34A',
      receitas: '#A16207',
    });
  });

  it('resolves theme keys and hex colors to static Tailwind bg classes', () => {
    expect(getBlocoHeaderBgClass('gestante')).toBe('bg-gestante');
    expect(getBlocoHeaderBgClass('#BE185D')).toBe('bg-gestante');
    expect(getBlocoHeaderBgClass('#be185d')).toBe('bg-gestante');
    expect(getBlocoHeaderBgClass(TEMA_CORES.saudeMental)).toBe('bg-saude-mental');
    expect(getBlocoHeaderBgClass(TEMA_CORES.hipertensao)).toBe('bg-hipertensao');
    expect(getBlocoHeaderBgClass(TEMA_CORES.diabetes)).toBe('bg-diabetes');
    expect(resolveTemaCorKey('desconhecido')).toBe('principal');
    expect(getBlocoHeaderBgClass(undefined)).toBe('bg-principal');
  });
});
