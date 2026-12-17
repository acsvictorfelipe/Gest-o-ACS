import React from 'react';
import { CheckCircle2, Baby, Smile, Bed, Home, User, HeartPulse, Activity } from 'lucide-react';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';

interface CategoriesSectionProps {
  formData: any;
  setFormData: (updater: any) => void;
  isReadOnly?: boolean;
}

export function CategoriesSection({
  formData,
  setFormData,
  isReadOnly,
}: CategoriesSectionProps) {
  const categoriesList = [
    { id: 'Gestante', icon: Baby, color: 'border-gestante text-gestante' },
    { id: 'Criança', icon: Smile, color: 'border-crianca text-crianca' },
    { id: 'Acamado', icon: Bed, label: 'Acamado', color: 'border-acamado text-acamado' },
    { id: 'Domiciliado', icon: Home, label: 'Domiciliado', color: 'border-principal text-principal' },
    { id: 'Adulto', icon: User, color: 'border-slate-600 text-slate-700 dark:text-slate-200' },
    { id: 'Idoso', icon: HeartPulse, color: 'border-idoso text-idoso' },
    {
      id: 'SaudeMental',
      icon: Activity,
      label: 'Saúde Mental',
      color: 'border-saude-mental text-saude-mental',
    },
  ];

  const isCategorySelected = (catId: string) => {
    const cats: string[] = Array.isArray(formData.categories) ? formData.categories : [];
    if (cats.includes(catId)) return true;
    const cond = formData.clinicalData?.acamadodomiciliado?.condicao;
    if (catId === 'Acamado' && cats.includes('AcamadoDomiciliado') && cond !== 'Domiciliado')
      return true;
    if (
      catId === 'Domiciliado' &&
      cats.includes('AcamadoDomiciliado') &&
      (cond === 'Domiciliado' || cond === 'Acamado e Domiciliado')
    )
      return true;
    return false;
  };

  const toggleCategory = (cat: string) => {
    setFormData((prev: any) => {
      let currentCats: string[] = Array.isArray(prev.categories) ? [...prev.categories] : [];
      const currentCond = prev.clinicalData?.acamadodomiciliado?.condicao;

      if (currentCats.includes('AcamadoDomiciliado')) {
        currentCats = currentCats.filter((c: string) => c !== 'AcamadoDomiciliado');
        if (currentCond === 'Domiciliado') {
          if (!currentCats.includes('Domiciliado')) currentCats.push('Domiciliado');
        } else if (currentCond === 'Acamado e Domiciliado') {
          if (!currentCats.includes('Acamado')) currentCats.push('Acamado');
          if (!currentCats.includes('Domiciliado')) currentCats.push('Domiciliado');
        } else {
          if (!currentCats.includes('Acamado')) currentCats.push('Acamado');
        }
      }

      const nextCats = currentCats.includes(cat)
        ? currentCats.filter((c: string) => c !== cat)
        : [...currentCats, cat];

      if (cat === 'Acamado' || cat === 'Domiciliado') {
        const hasAcamado = nextCats.includes('Acamado');
        const hasDomiciliado = nextCats.includes('Domiciliado');
        let nextCond = '';
        if (hasAcamado && hasDomiciliado) nextCond = 'Acamado e Domiciliado';
        else if (hasAcamado) nextCond = 'Acamado';
        else if (hasDomiciliado) nextCond = 'Domiciliado';

        return {
          ...prev,
          categories: nextCats,
          clinicalData: {
            ...prev.clinicalData,
            acamadodomiciliado: {
              ...(prev.clinicalData?.acamadodomiciliado || {}),
              condicao: nextCond,
            },
          },
        };
      }

      return {
        ...prev,
        categories: nextCats,
      };
    });
  };

  return (
    <Bloco
      titulo="Acompanhamentos Específicos"
      cor={TEMA_CORES.principal}
      icone={<CheckCircle2 className="w-4 h-4" />}
      colunas={1}
    >
      <div className="flex flex-wrap gap-2">
        {categoriesList.map((cat) => {
          const isSelected = isCategorySelected(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              disabled={isReadOnly}
              onClick={() => toggleCategory(cat.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all text-left ${
                isSelected
                  ? `${cat.color} bg-white dark:bg-slate-800 shadow-sm font-semibold border-current`
                  : 'border-slate-300 dark:border-slate-700 bg-bg-primary dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-slate-400 font-medium'
              } ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <cat.icon className="w-4 h-4 shrink-0" />
              <span className="text-sm">{cat.label || cat.id}</span>
            </button>
          );
        })}
      </div>
    </Bloco>
  );
}
