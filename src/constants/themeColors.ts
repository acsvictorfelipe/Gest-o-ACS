export const TEMA_CORES = {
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
} as const;

export type TemaCorKey = keyof typeof TEMA_CORES;
export type TemaCorValor = (typeof TEMA_CORES)[TemaCorKey];

const HEADER_BG_POR_CHAVE: Record<TemaCorKey, string> = {
  principal: 'bg-principal',
  gestante: 'bg-gestante',
  crianca: 'bg-crianca',
  idoso: 'bg-idoso',
  acamado: 'bg-acamado',
  hipertensao: 'bg-hipertensao',
  diabetes: 'bg-diabetes',
  saudeMental: 'bg-saude-mental',
  prevencao: 'bg-prevencao',
  receitas: 'bg-receitas',
};

const CHAVE_POR_HEX: Record<string, TemaCorKey> = Object.entries(TEMA_CORES).reduce(
  (acc, [key, hex]) => {
    acc[hex.toLowerCase()] = key as TemaCorKey;
    return acc;
  },
  {} as Record<string, TemaCorKey>
);

export function resolveTemaCorKey(cor?: TemaCorKey | TemaCorValor | string): TemaCorKey {
  if (!cor) return 'principal';
  if (cor in HEADER_BG_POR_CHAVE) {
    return cor as TemaCorKey;
  }
  const normalized = cor.trim().toLowerCase();
  if (normalized in CHAVE_POR_HEX) {
    return CHAVE_POR_HEX[normalized];
  }
  return 'principal';
}

export function getBlocoHeaderBgClass(cor?: TemaCorKey | TemaCorValor | string): string {
  const key = resolveTemaCorKey(cor);
  return HEADER_BG_POR_CHAVE[key];
}
