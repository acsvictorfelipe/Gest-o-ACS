import React from 'react';
import { Pill, Trash2, Plus, Calendar } from 'lucide-react';
import { formatDate } from '../../../lib/dateUtils';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface ReceitasSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  addDateToList: (category: string, list: string) => void;
  removeDateFromList: (category: string, list: string, index: number) => void;
  updateDateInList: (category: string, list: string, index: number, value: any) => void;
}

export function ReceitasSection({
  formData,
  addDateToList,
  removeDateFromList,
  updateDateInList,
}: ReceitasSectionProps) {
  const receitas = formData.clinicalData?.receitas || [];

  const calculateVencimento = (emissao: string, dias: string | number) => {
    if (!emissao || !dias) return '';
    const d = new Date(emissao + 'T00:00:00');
    if (isNaN(d.getTime())) return '';
    d.setDate(d.getDate() + Number(dias));
    return d.toISOString().split('T')[0];
  };

  return (
    <Bloco
      titulo="Receitas e Medicamentos de Uso Contínuo"
      cor={TEMA_CORES.receitas}
      icone={<Pill className="w-4 h-4" />}
      colunas={1}
      acaoHeader={
        <button
          type="button"
          onClick={() => addDateToList('root', 'receitas')}
          className="px-3 py-1 bg-white/15 hover:bg-white/25 text-white rounded-lg text-xs font-semibold border border-white/25 transition-colors flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Adicionar Receita
        </button>
      }
    >
      {receitas.length === 0 ? (
        <div className="text-center py-6 text-text-muted text-sm border border-dashed border-border dark:border-slate-800 rounded-xl">
          Nenhuma receita ou medicamento cadastrado para este cidadão.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {receitas.map((rec: any, index: number) => {
            const isExpired = rec.dataVencimento
              ? new Date(rec.dataVencimento) < new Date()
              : false;

            return (
              <div
                key={index}
                className={`p-4 rounded-xl border transition-all ${
                  isExpired
                    ? 'bg-red-50/60 dark:bg-red-950/15 border-red-200 dark:border-red-900/40'
                    : 'bg-bg-primary dark:bg-slate-800/50 border-border dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      Receita #{index + 1}
                    </span>
                    {isExpired && (
                      <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                        · Vencida
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeDateFromList('root', 'receitas', index)}
                    className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors cursor-pointer"
                    title="Excluir receita"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Campo label="Data da Receita">
                    <input
                      type="date"
                      value={rec.dataEmissao || ''}
                      onChange={(e) => {
                        const newEmissao = e.target.value;
                        const days = rec.validade || '30';
                        const newVencimento = calculateVencimento(newEmissao, days);
                        updateDateInList('root', 'receitas', index, {
                          ...rec,
                          dataEmissao: newEmissao,
                          validade: days,
                          dataVencimento: newVencimento,
                        });
                      }}
                      className={CAMPO_INPUT_CLASS}
                    />
                  </Campo>

                  <Campo label="Validade">
                    <select
                      value={rec.validade || '30'}
                      onChange={(e) => {
                        const newDays = e.target.value;
                        const newVencimento = calculateVencimento(rec.dataEmissao || '', newDays);
                        updateDateInList('root', 'receitas', index, {
                          ...rec,
                          validade: newDays,
                          dataVencimento: newVencimento,
                        });
                      }}
                      className={CAMPO_INPUT_CLASS}
                    >
                      <option value="30">30 Dias</option>
                      <option value="60">60 Dias</option>
                      <option value="90">90 Dias</option>
                      <option value="180">180 Dias</option>
                    </select>
                  </Campo>
                </div>

                {rec.dataVencimento && (
                  <div
                    className={`mt-3 p-2.5 rounded-lg flex items-center gap-2 border text-xs font-medium ${
                      isExpired
                        ? 'bg-red-100/50 dark:bg-red-950/30 border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-400'
                        : 'bg-teal-50/60 dark:bg-teal-950/20 border-teal-200/70 dark:border-teal-900/40 text-teal-800 dark:text-teal-300'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>Vencimento: {formatDate(rec.dataVencimento)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Bloco>
  );
}
