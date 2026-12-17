import React, { useState } from 'react';
import {
  Smile,
  Plus,
  Trash2,
  CheckCircle2,
  Baby,
  Clock,
  XCircle,
  Syringe,
  ShieldCheck,
  Check,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { calculateAge, VACCINE_SCHEDULE } from '../../../lib/dateUtils';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface CriancaSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  visibleSchedule: any[];
  addDateToList: (category: string, list: string) => void;
  removeDateFromList: (category: string, list: string, index: number) => void;
  updateDateInList: (category: string, list: string, index: number, value: any) => void;
  isReadOnly?: boolean;
}

export function CriancaSection({
  formData,
  setFormData,
  visibleSchedule,
  addDateToList,
  removeDateFromList,
  updateDateInList,
  isReadOnly,
}: CriancaSectionProps) {
  if (!formData.categories.includes('Criança')) return null;

  const data = formData.clinicalData?.crianca || {};
  const [viewMode, setViewMode] = useState<'recommended' | 'all'>('recommended');

  const scheduleToDisplay =
    viewMode === 'recommended' && visibleSchedule?.length > 0
      ? visibleSchedule
      : VACCINE_SCHEDULE;

  const totalRecommended = (visibleSchedule || []).reduce(
    (acc, g) => acc + g.vaccines.length,
    0
  );
  const takenRecommended = (visibleSchedule || []).reduce(
    (acc, g) =>
      acc + g.vaccines.filter((v: any) => data.vacinas?.[v.id] === 'Sim').length,
    0
  );
  const pendingCount = Math.max(0, totalRecommended - takenRecommended);
  const percentComplete =
    totalRecommended > 0
      ? Math.min(100, Math.round((takenRecommended / totalRecommended) * 100))
      : 100;

  const handleToggleVaccine = (vaccineId: string) => {
    if (isReadOnly) return;
    const isCurrentlyTaken = data.vacinas?.[vaccineId] === 'Sim';
    setFormData((prev: any) => ({
      ...prev,
      clinicalData: {
        ...prev.clinicalData,
        crianca: {
          ...(prev.clinicalData?.crianca || {}),
          vacinas: {
            ...(prev.clinicalData?.crianca?.vacinas || {}),
            [vaccineId]: isCurrentlyTaken ? 'Não' : 'Sim',
          },
        },
      },
    }));
  };

  const handleToggleGroup = (groupVaccines: { id: string }[]) => {
    if (isReadOnly) return;
    const allGroupTaken = groupVaccines.every((v) => data.vacinas?.[v.id] === 'Sim');
    const newValues: Record<string, string> = {};
    groupVaccines.forEach((v) => {
      newValues[v.id] = allGroupTaken ? 'Não' : 'Sim';
    });

    setFormData((prev: any) => ({
      ...prev,
      clinicalData: {
        ...prev.clinicalData,
        crianca: {
          ...(prev.clinicalData?.crianca || {}),
          vacinas: {
            ...(prev.clinicalData?.crianca?.vacinas || {}),
            ...newValues,
          },
        },
      },
    }));
  };

  const handleMarkAllCurrentAge = () => {
    if (isReadOnly) return;
    const newValues: Record<string, string> = {};
    (visibleSchedule || []).forEach((group) => {
      group.vaccines.forEach((v: any) => {
        newValues[v.id] = 'Sim';
      });
    });

    setFormData((prev: any) => ({
      ...prev,
      clinicalData: {
        ...prev.clinicalData,
        crianca: {
          ...(prev.clinicalData?.crianca || {}),
          vacinas: {
            ...(prev.clinicalData?.crianca?.vacinas || {}),
            ...newValues,
          },
        },
      },
    }));
  };

  const validConsultas =
    data.consultas?.filter((c: string) => c && c.trim() !== '').length || 0;

  return (
    <Bloco
      titulo="Acompanhamento da Criança"
      cor={TEMA_CORES.crianca}
      icone={<Smile className="w-4 h-4" />}
      colunas={1}
      className="animate-in fade-in slide-in-from-top-2"
    >
      {/* 1. Puericultura */}
      <div className="space-y-4">
        <div className="flex flex-col bg-bg-primary dark:bg-slate-800/40 p-3.5 rounded-xl border border-border dark:border-slate-800 gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100 block">
                Progresso de Puericultura
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Meta mínima recomendada: 9 consultas até completar 24 meses de idade
              </span>
            </div>
            <span className="text-sm font-bold text-crianca tabular-nums">
              {Math.min(9, validConsultas)} / 9
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-crianca h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, (validConsultas / 9) * 100)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Consultas de Puericultura
          </span>
          {!isReadOnly && (
            <button
              type="button"
              onClick={() => addDateToList('crianca', 'consultas')}
              className="px-3 py-1.5 bg-crianca hover:opacity-90 text-white rounded-lg text-xs font-semibold transition-opacity flex items-center gap-1.5 cursor-pointer"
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
                onChange={(e) => updateDateInList('crianca', 'consultas', index, e.target.value)}
                className="bg-transparent border-none text-xs font-medium text-slate-900 dark:text-white w-full outline-none focus:ring-0"
              />
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => removeDateFromList('crianca', 'consultas', index)}
                  className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          {(!data.consultas || data.consultas.length === 0) && (
            <p className="col-span-full text-xs text-slate-500 italic py-1">
              Nenhuma consulta registrada.
            </p>
          )}
        </div>
      </div>

      {/* Visitas ACS */}
      <div className="space-y-3 pt-4 border-t border-border dark:border-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Visitas ACS (Crescimento & Desenvolvimento)
          </span>
          {!isReadOnly && (
            <button
              type="button"
              onClick={() => addDateToList('crianca', 'visitasAcs')}
              className="px-3 py-1.5 bg-crianca hover:opacity-90 text-white rounded-lg text-xs font-semibold transition-opacity flex items-center gap-1.5 cursor-pointer"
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
                onChange={(e) => updateDateInList('crianca', 'visitasAcs', index, e.target.value)}
                className="bg-transparent border-none text-xs font-medium text-slate-900 dark:text-white w-full outline-none focus:ring-0"
              />
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => removeDateFromList('crianca', 'visitasAcs', index)}
                  className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          {(!data.visitasAcs || data.visitasAcs.length === 0) && (
            <p className="col-span-full text-xs text-slate-500 italic py-1">
              Nenhuma visita de crescimento registrada.
            </p>
          )}
        </div>
      </div>

      {/* Visitas Especiais de Bebê */}
      <div className="bg-amber-50/70 dark:bg-amber-950/20 rounded-xl p-4 border border-amber-200/80 dark:border-amber-900/40 space-y-3">
        <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
          <Baby className="w-4 h-4" />
          <h4 className="text-sm font-semibold">Visitas de Acompanhamento do Bebê</h4>
        </div>
        <p className="text-xs text-amber-800/80 dark:text-amber-300/80">
          Registre as datas das visitas nos primeiros 6 meses ou marque como não realizada caso o período tenha decorrido sem visita.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Visita 1º Mês */}
          <div className="space-y-2 bg-white dark:bg-slate-800/90 p-3.5 rounded-xl border border-border dark:border-slate-700/70">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {data.visita30diasNaoRealizada ? (
                  <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                ) : data.visita30dias ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Visita do 1º Mês (30 dias)
                </span>
              </div>

              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev: any) => {
                      const isCurrentlyNaoRealizada = Boolean(
                        prev.clinicalData?.crianca?.visita30diasNaoRealizada
                      );
                      return {
                        ...prev,
                        clinicalData: {
                          ...prev.clinicalData,
                          crianca: {
                            ...(prev.clinicalData?.crianca || {}),
                            visita30diasNaoRealizada: !isCurrentlyNaoRealizada,
                            ...(isCurrentlyNaoRealizada ? {} : { visita30dias: '' }),
                          },
                        },
                      };
                    })
                  }
                  className={`text-xs font-medium px-2 py-1 rounded-md transition-colors cursor-pointer ${
                    data.visita30diasNaoRealizada
                      ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      : 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800/50'
                  }`}
                >
                  {data.visita30diasNaoRealizada ? 'Desmarcar' : 'Não realizada?'}
                </button>
              )}
            </div>

            {data.visita30diasNaoRealizada ? (
              <div className="bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 italic">
                Visita não realizada no período (Justificada)
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  disabled={isReadOnly}
                  value={data.visita30dias || ''}
                  onChange={(e) =>
                    setFormData((prev: any) => ({
                      ...prev,
                      clinicalData: {
                        ...prev.clinicalData,
                        crianca: {
                          ...(prev.clinicalData?.crianca || {}),
                          visita30dias: e.target.value,
                          visita30diasNaoRealizada: false,
                        },
                      },
                    }))
                  }
                  className={CAMPO_INPUT_CLASS}
                />
                {data.visita30dias && !isReadOnly && (
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev: any) => ({
                        ...prev,
                        clinicalData: {
                          ...prev.clinicalData,
                          crianca: { ...(prev.clinicalData?.crianca || {}), visita30dias: '' },
                        },
                      }))
                    }
                    className="text-slate-400 hover:text-red-500 transition-colors shrink-0 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Visita 6º Mês */}
          <div className="space-y-2 bg-white dark:bg-slate-800/90 p-3.5 rounded-xl border border-border dark:border-slate-700/70">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {data.visita6mesesNaoRealizada ? (
                  <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                ) : data.visita6meses ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Visita do 6º Mês
                </span>
              </div>

              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev: any) => {
                      const isCurrentlyNaoRealizada = Boolean(
                        prev.clinicalData?.crianca?.visita6mesesNaoRealizada
                      );
                      return {
                        ...prev,
                        clinicalData: {
                          ...prev.clinicalData,
                          crianca: {
                            ...(prev.clinicalData?.crianca || {}),
                            visita6mesesNaoRealizada: !isCurrentlyNaoRealizada,
                            ...(isCurrentlyNaoRealizada ? {} : { visita6meses: '' }),
                          },
                        },
                      };
                    })
                  }
                  className={`text-xs font-medium px-2 py-1 rounded-md transition-colors cursor-pointer ${
                    data.visita6mesesNaoRealizada
                      ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      : 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800/50'
                  }`}
                >
                  {data.visita6mesesNaoRealizada ? 'Desmarcar' : 'Não realizada?'}
                </button>
              )}
            </div>

            {data.visita6mesesNaoRealizada ? (
              <div className="bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 italic">
                Visita não realizada no período (Justificada)
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  disabled={isReadOnly}
                  value={data.visita6meses || ''}
                  onChange={(e) =>
                    setFormData((prev: any) => ({
                      ...prev,
                      clinicalData: {
                        ...prev.clinicalData,
                        crianca: {
                          ...(prev.clinicalData?.crianca || {}),
                          visita6meses: e.target.value,
                          visita6mesesNaoRealizada: false,
                        },
                      },
                    }))
                  }
                  className={CAMPO_INPUT_CLASS}
                />
                {data.visita6meses && !isReadOnly && (
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev: any) => ({
                        ...prev,
                        clinicalData: {
                          ...prev.clinicalData,
                          crianca: { ...(prev.clinicalData?.crianca || {}), visita6meses: '' },
                        },
                      }))
                    }
                    className="text-slate-400 hover:text-red-500 transition-colors shrink-0 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Carteirinha de Vacinação */}
      <div className="space-y-4 pt-2 border-t border-border dark:border-slate-800">
        <div className="bg-principal rounded-xl p-4 text-white space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Syringe className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold">
                  Carteirinha de Vacinação (SUS)
                </h4>
                <p className="text-xs text-white/85">
                  {formData.birthDate
                    ? `Criança com ${calculateAge(formData.birthDate)}`
                    : 'Calendário Básico Infantil'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="bg-black/20 p-1 rounded-lg flex items-center gap-1 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setViewMode('recommended')}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    viewMode === 'recommended'
                      ? 'bg-white text-principal font-semibold'
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  Idade Atual
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('all')}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    viewMode === 'all'
                      ? 'bg-white text-principal font-semibold'
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  Completa (0-15m)
                </button>
              </div>

              {!isReadOnly && totalRecommended > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllCurrentAge}
                  className="px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white rounded-lg text-xs font-semibold border border-white/25 transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Marcar Todas
                </button>
              )}
            </div>
          </div>

          <div className="bg-black/15 p-3 rounded-lg space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                {percentComplete === 100 ? (
                  <span className="inline-flex items-center gap-1 text-emerald-200">
                    <ShieldCheck className="w-4 h-4" />
                    Vacinação 100% em dia
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-200">
                    <AlertCircle className="w-4 h-4" />
                    {pendingCount} dose{pendingCount !== 1 ? 's' : ''} pendente
                    {pendingCount !== 1 ? 's' : ''} até a idade
                  </span>
                )}
              </span>
              <span className="font-mono tabular-nums">
                {takenRecommended} / {totalRecommended} ({percentComplete}%)
              </span>
            </div>

            <div className="w-full bg-black/30 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  percentComplete === 100 ? 'bg-emerald-400' : 'bg-amber-300'
                }`}
                style={{ width: `${percentComplete}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {scheduleToDisplay?.length > 0 ? (
            scheduleToDisplay.map((group, groupIdx) => {
              const allTaken = group.vaccines.every(
                (v: any) => data.vacinas?.[v.id] === 'Sim'
              );
              const groupTakenCount = group.vaccines.filter(
                (v: any) => data.vacinas?.[v.id] === 'Sim'
              ).length;

              return (
                <div
                  key={groupIdx}
                  className="bg-bg-primary dark:bg-slate-800/50 rounded-xl border border-border dark:border-slate-800 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-border/60 dark:border-slate-700/60 pb-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                      <span>{group.label}</span>
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                        · {groupTakenCount}/{group.vaccines.length} aplicadas
                      </span>
                    </div>

                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => handleToggleGroup(group.vaccines)}
                        className="text-xs font-medium text-principal hover:underline cursor-pointer"
                      >
                        {allTaken ? 'Desmarcar grupo' : 'Marcar grupo'}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {group.vaccines.map((v: any) => {
                      const isTaken = data.vacinas?.[v.id] === 'Sim';

                      return (
                        <div
                          key={v.id}
                          onClick={() => handleToggleVaccine(v.id)}
                          className={`p-3 rounded-xl border transition-colors select-none flex flex-col justify-between gap-2 ${
                            isReadOnly ? 'cursor-default' : 'cursor-pointer'
                          } ${
                            isTaken
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                              : 'bg-white dark:bg-slate-800 border-border dark:border-slate-700 hover:border-principal/60'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                              {v.label}
                            </span>
                            <div
                              className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                                isTaken
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 dark:bg-slate-700 text-slate-400'
                              }`}
                            >
                              {isTaken ? (
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              ) : (
                                <Syringe className="w-3 h-3" />
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1.5 border-t border-border/40 text-xs">
                            <span className="text-text-muted">{group.label}</span>
                            <span
                              className={`font-medium ${
                                isTaken
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {isTaken ? 'Aplicada' : 'Pendente'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-bg-primary dark:bg-slate-800/30 rounded-xl p-6 border border-dashed border-border dark:border-slate-800 text-center space-y-2">
              <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-xs font-semibold text-text-primary">
                Nenhum grupo de vacinas pendente para esta idade (
                {formData.birthDate ? calculateAge(formData.birthDate) : 'N/A'}).
              </p>
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className="text-xs font-semibold text-principal hover:underline cursor-pointer"
              >
                Ver Carteirinha Completa (0 a 15 meses)
              </button>
            </div>
          )}
        </div>
      </div>

      <Campo
        label="Anotações Gerais da Criança"
        className="pt-4 border-t border-border dark:border-slate-800"
      >
        <textarea
          disabled={isReadOnly}
          value={data.notes || ''}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              clinicalData: {
                ...prev.clinicalData,
                crianca: { ...(prev.clinicalData?.crianca || {}), notes: e.target.value },
              },
            }))
          }
          rows={3}
          className={CAMPO_INPUT_CLASS}
          placeholder="Descreva observações de desenvolvimento, alergias ou condutas específicas..."
        />
      </Campo>
    </Bloco>
  );
}
