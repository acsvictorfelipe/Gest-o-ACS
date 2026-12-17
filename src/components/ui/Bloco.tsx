import React from 'react';
import { getBlocoHeaderBgClass, TemaCorKey, TemaCorValor } from '../../constants/themeColors';

export interface BlocoProps {
  titulo: string;
  cor?: TemaCorKey | TemaCorValor | string;
  subtitulo?: string;
  icone?: React.ReactNode;
  acaoHeader?: React.ReactNode;
  colunas?: 1 | 2 | 3 | 12 | 'none';
  id?: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

const GRID_CLASS_BY_COLUNAS: Record<Exclude<NonNullable<BlocoProps['colunas']>, 'none'>, string> = {
  1: 'p-4 grid grid-cols-1 gap-4 text-left',
  2: 'p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-left',
  3: 'p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-left',
  12: 'p-4 grid grid-cols-1 md:grid-cols-12 gap-4 text-left',
};

export function Bloco({
  titulo,
  cor = 'principal',
  subtitulo,
  icone,
  acaoHeader,
  colunas = 2,
  id,
  className = '',
  bodyClassName = '',
  children,
}: BlocoProps) {
  const headerBgClass = getBlocoHeaderBgClass(cor);
  const defaultBodyClass =
    colunas === 'none' ? 'p-4 text-left' : GRID_CLASS_BY_COLUNAS[colunas];

  return (
    <section
      id={id}
      className={`bg-bg-secondary dark:bg-slate-900 rounded-2xl shadow-sm border border-border dark:border-slate-800 overflow-hidden text-left ${className}`.trim()}
    >
      <header
        className={`${headerBgClass} text-white font-bold px-4 py-2.5 flex items-center justify-between gap-3`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {icone && <span className="shrink-0 flex items-center">{icone}</span>}
          <div className="min-w-0 text-left">
            <h3 className="text-sm sm:text-base font-bold leading-snug truncate">{titulo}</h3>
            {subtitulo && (
              <p className="text-xs font-normal text-white/85 truncate">{subtitulo}</p>
            )}
          </div>
        </div>
        {acaoHeader && <div className="shrink-0 flex items-center gap-2">{acaoHeader}</div>}
      </header>
      <div className={`${defaultBodyClass} ${bodyClassName}`.trim()}>{children}</div>
    </section>
  );
}
