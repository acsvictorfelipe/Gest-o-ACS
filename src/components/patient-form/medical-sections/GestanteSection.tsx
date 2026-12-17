import React from 'react';
import { Baby, Plus, Trash2 } from 'lucide-react';
import { calculateGestationalAge } from '../../../lib/dateUtils';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface GestanteSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  addDateToList: (category: string, list: string) => void;
  removeDateFromList: (category: string, list: string, index: number) => void;
  updateDateInList: (category: string, list: string, index: number, value: any) => void;
  isReadOnly?: boolean;
}

export function GestanteSection({
  formData,
  setFormData,
  addDateToList,
  removeDateFromList,
  updateDateInList,
  isReadOnly,
}: GestanteSectionProps) {
  if (!formData.categories.includes('Gestante')) return null;

  const data = formData.clinicalData?.gestante || {};
  const gestationalAge = calculateGestationalAge(data.dum);

  const validConsultas = data.consultas?.filter((c: string) => c && c.trim() !== '').length || 0;
  const targetConsultas = 9;
  const pctConsultas = Math.min(100, (validConsultas / targetConsultas) * 100);

  const validVisitas = data.visitasAcs?.filter((v: string) => v && v.trim() !== '').length || 0;
  const targetVisitas = 3;
  const pctVisitas = Math.min(100, (validVisitas / targetVisitas) * 100);

  return (
    <Bloco
      titulo="Gestante"
      cor={TEMA_CORES.gestante}
      icone={<Baby className="w-4 h-4" />}
      colunas={2}
      className="animate-in fade-in slide-in-from-top-2"
      acaoHeader={
        gestationalAge ? (
          <span className="text-xs font-semibold bg-white/15 px-2.5 py-1 rounded-lg">
            {gestationalAge.text}
          </span>
        ) : undefined
      }
    >
      <Campo
        label="DUM"
        badge={
          gestationalAge ? (
            <span className="text-xs font-semibold text-gestante">
              {gestationalAge.text}
            </span>
          ) : undefined
        }
      >
        <input
          type="date"
          disabled={isReadOnly}
          value={data.dum || ''}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              clinicalData: {
                ...prev.clinicalData,
                gestante: { ...(prev.clinicalData?.gestante || {}), dum: e.target.value },
              },
            }))
          }
          className={CAMPO_INPUT_CLASS}
        />
      </Campo>

      <Campo label="DPP (Prev. Parto)">
        <input
          type="date"
          disabled={isReadOnly}
          value={data.dpp || ''}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              clinicalData: {
                ...prev.clinicalData,
                gestante: { ...(prev.clinicalData?.gestante || {}), dpp: e.target.value },
              },
            }))
          }
          className={CAMPO_INPUT_CLASS}
        />
      </Campo>

      {/* Consultas de Pré-Natal */}
      <div className="md:col-span-2 space-y-3 pt-2 border-t border-border dark:border-slate-800">
        <div className="flex flex-col bg-bg-primary dark:bg-slate-800/40 p-3.5 rounded-xl border border-border dark:border-slate-800 gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100 block">
                Progresso do Pré-Natal
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Meta mínima recomendada: {targetConsultas} consultas
              </span>
            </div>
            <span className="text-sm font-bold text-gestante tabular-nums">
              {validConsultas} / {targetConsultas}
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gestante h-full rounded-full transition-all duration-300"
              style={{ width: `${pctConsultas}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Consultas de Pré-Natal
          </span>
          {!isReadOnly && (
            <button
              type="button"
              onClick={() => addDateToList('gestante', 'consultas')}
              className="px-3 py-1.5 bg-gestante hover:opacity-90 text-white rounded-lg text-xs font-semibold transition-opacity flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Adicionar Consulta
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {data.consultas?.map((date: string, index: number) => (
            <div
              key={index}
              className="flex items-center gap-2 bg-bg-primary dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700"
            >
              <input
                type="date"
                disabled={isReadOnly}
                value={date || ''}
                onChange={(e) => updateDateInList('gestante', 'consultas', index, e.target.value)}
                className="bg-transparent border-none text-xs font-medium text-slate-900 dark:text-white w-full outline-none focus:ring-0"
              />
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => removeDateFromList('gestante', 'consultas', index)}
                  className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          {(!data.consultas || data.consultas.length === 0) && (
            <p className="col-span-full text-xs text-slate-500 italic py-1">
              Nenhuma consulta pré-natal registrada.
            </p>
          )}
        </div>
      </div>

      {/* Visitas ACS na Gestação */}
      <div className="md:col-span-2 space-y-3 pt-2 border-t border-border dark:border-slate-800">
        <div className="flex flex-col bg-bg-primary dark:bg-slate-800/40 p-3.5 rounded-xl border border-border dark:border-slate-800 gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100 block">
                Progresso de Visitas ACS na Gestação
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Meta recomendada: {targetVisitas} visitas
              </span>
            </div>
            <span className="text-sm font-bold text-gestante tabular-nums">
              {validVisitas} / {targetVisitas}
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gestante h-full rounded-full transition-all duration-300"
              style={{ width: `${pctVisitas}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Visitas ACS na Gestação
          </span>
          {!isReadOnly && (
            <button
              type="button"
              onClick={() => addDateToList('gestante', 'visitasAcs')}
              className="px-3 py-1.5 bg-gestante hover:opacity-90 text-white rounded-lg text-xs font-semibold transition-opacity flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Adicionar Visita
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {data.visitasAcs?.map((date: string, index: number) => (
            <div
              key={index}
              className="flex items-center gap-2 bg-bg-primary dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700"
            >
              <input
                type="date"
                disabled={isReadOnly}
                value={date || ''}
                onChange={(e) => updateDateInList('gestante', 'visitasAcs', index, e.target.value)}
                className="bg-transparent border-none text-xs font-medium text-slate-900 dark:text-white w-full outline-none focus:ring-0"
              />
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => removeDateFromList('gestante', 'visitasAcs', index)}
                  className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          {(!data.visitasAcs || data.visitasAcs.length === 0) && (
            <p className="col-span-full text-xs text-slate-500 italic py-1">
              Nenhuma visita ACS na gestação registrada.
            </p>
          )}
        </div>
      </div>

      {/* Vacina & Exames */}
      <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-4 gap-4 pt-2 border-t border-border dark:border-slate-800">
        <Campo label="Vacina dTpa?">
          <select
            disabled={isReadOnly}
            value={data.dtpa || 'Não'}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  gestante: { ...(prev.clinicalData?.gestante || {}), dtpa: e.target.value },
                },
              }))
            }
            className={CAMPO_INPUT_CLASS}
          >
            <option>Não</option>
            <option>Sim</option>
          </select>
        </Campo>

        <Campo label="Avaliação Bucal?">
          <select
            disabled={isReadOnly}
            value={
              data.avaliacaoBucal ||
              (data.saudeBucal && data.saudeBucal !== 'Não' ? 'Sim' : '') ||
              (data.consulta_odontologica === 'Sim' ? 'Sim' : '') ||
              'Não'
            }
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  gestante: {
                    ...(prev.clinicalData?.gestante || {}),
                    avaliacaoBucal: e.target.value,
                    consulta_odontologica: e.target.value,
                  },
                },
              }))
            }
            className={CAMPO_INPUT_CLASS}
          >
            <option>Não</option>
            <option>Sim</option>
          </select>
        </Campo>

        <Campo label="Exame Sífilis">
          <select
            disabled={isReadOnly}
            value={data.sifilis || 'NÃO REALIZADO'}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  gestante: { ...(prev.clinicalData?.gestante || {}), sifilis: e.target.value },
                },
              }))
            }
            className={CAMPO_INPUT_CLASS}
          >
            <option>NÃO REALIZADO</option>
            <option>REALIZADO</option>
            <option>REAGENTE</option>
            <option>NÃO REAGENTE</option>
          </select>
        </Campo>

        <Campo label="Exame HIV">
          <select
            disabled={isReadOnly}
            value={data.hiv || 'NÃO REALIZADO'}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  gestante: { ...(prev.clinicalData?.gestante || {}), hiv: e.target.value },
                },
              }))
            }
            className={CAMPO_INPUT_CLASS}
          >
            <option>NÃO REALIZADO</option>
            <option>REALIZADO</option>
            <option>REAGENTE</option>
            <option>NÃO REAGENTE</option>
          </select>
        </Campo>
      </div>

      {/* Puerpério & Planejamento */}
      <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-border dark:border-slate-800">
        <Campo label="Consulta de Puerpério">
          <input
            type="date"
            disabled={isReadOnly}
            value={data.puerperioConsulta || ''}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  gestante: {
                    ...(prev.clinicalData?.gestante || {}),
                    puerperioConsulta: e.target.value,
                  },
                },
              }))
            }
            className={CAMPO_INPUT_CLASS}
          />
        </Campo>

        <Campo label="Visita de Puerpério">
          <input
            type="date"
            disabled={isReadOnly}
            value={data.puerperioVisita || ''}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  gestante: {
                    ...(prev.clinicalData?.gestante || {}),
                    puerperioVisita: e.target.value,
                  },
                },
              }))
            }
            className={CAMPO_INPUT_CLASS}
          />
        </Campo>

        <Campo label="Planejamento Familiar?">
          <select
            disabled={isReadOnly}
            value={data.planejamentoFamiliar || 'Não'}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  gestante: {
                    ...(prev.clinicalData?.gestante || {}),
                    planejamentoFamiliar: e.target.value,
                  },
                },
              }))
            }
            className={CAMPO_INPUT_CLASS}
          >
            <option value="Não">Não</option>
            <option value="Sim">Sim</option>
          </select>
        </Campo>
      </div>

      <Campo label="Anotações Gerais" className="md:col-span-2 pt-2 border-t border-border dark:border-slate-800">
        <textarea
          disabled={isReadOnly}
          value={data.notes || ''}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              clinicalData: {
                ...prev.clinicalData,
                gestante: { ...(prev.clinicalData?.gestante || {}), notes: e.target.value },
              },
            }))
          }
          rows={4}
          className={CAMPO_INPUT_CLASS}
          placeholder="Descreva observações relevantes..."
        />
      </Campo>
    </Bloco>
  );
}
