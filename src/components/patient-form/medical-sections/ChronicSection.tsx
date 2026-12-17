import React from 'react';
import { Activity, HeartPulse } from 'lucide-react';
import { parseDate } from '../../../lib/dateUtils';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface ChronicSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  isReadOnly?: boolean;
}

export function ChronicSection({ formData, setFormData, isReadOnly }: ChronicSectionProps) {
  const hasChronicCategory = formData.categories.some((c: string) =>
    ['AcamadoDomiciliado', 'Acamado', 'Domiciliado', 'Gestante', 'Adulto', 'Idoso', 'Hipertenso', 'Diabético'].includes(c)
  );

  if (!hasChronicCategory) return null;

  const chronicData = formData.clinicalData?.chronic || {};

  const calculateNextVisit = (dateStr: string, days: number) => {
    if (!dateStr) return '';
    const date = parseDate(dateStr);
    if (!date) return '';
    const year = date.getFullYear();
    date.setDate(date.getDate() + days);

    if (date.getFullYear() > year) {
      return `${year}-12-31`;
    }

    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const getVisitAlert = (nextDateStr: string) => {
    if (!nextDateStr) return null;
    const nextDate = parseDate(nextDateStr);
    if (!nextDate) return null;
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    const diffTime = nextDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { type: 'error', message: `Atrasada há ${Math.abs(diffDays)} dias!` };
    if (diffDays <= 15) return { type: 'warning', message: `Próxima visita em ${diffDays} dias.` };
    return null;
  };

  const renderAcsVisits = (subKey: 'diabetesData' | 'hipertensaoData') => {
    const data = chronicData?.[subKey] || {};
    const nextVisit = calculateNextVisit(data.visitaAcs1, 180);
    const alert = getVisitAlert(nextVisit);

    const updateVisits = (v1: string, v2: string) => {
      setFormData((prev: any) => ({
        ...prev,
        clinicalData: {
          ...prev.clinicalData,
          chronic: {
            ...(prev.clinicalData?.chronic || {}),
            [subKey]: {
              ...(prev.clinicalData?.chronic?.[subKey] || {}),
              visitaAcs1: v1,
              visitaAcs2: v2,
            },
          },
        },
      }));
    };

    return (
      <div className="md:col-span-2 space-y-3 pt-2 border-t border-border dark:border-slate-800">
        <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Visitas ACS (mín. 2/ano)
        </span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Campo label="1ª Visita">
            <input
              type="date"
              disabled={isReadOnly}
              value={data.visitaAcs1 || ''}
              onChange={(e) => {
                const v1 = e.target.value;
                const v2 = calculateNextVisit(v1, 180);
                updateVisits(v1, v2);
              }}
              className={CAMPO_INPUT_CLASS}
            />
          </Campo>

          <Campo label="2ª Visita (+180 dias)">
            <input
              type="date"
              disabled={isReadOnly}
              value={data.visitaAcs2 || ''}
              onChange={(e) => updateVisits(data.visitaAcs1, e.target.value)}
              className={CAMPO_INPUT_CLASS}
            />
          </Campo>
        </div>

        {alert && (
          <div
            className={`p-3 rounded-lg flex items-center gap-2 text-xs font-medium ${
              alert.type === 'error'
                ? 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/40'
                : 'bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/40'
            }`}
          >
            <Activity className="w-4 h-4 shrink-0" />
            <span>{alert.message}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Bloco
        titulo="Condições Crônicas"
        cor={TEMA_CORES.principal}
        icone={<Activity className="w-4 h-4" />}
        colunas={2}
        className="animate-in fade-in slide-in-from-top-2"
      >
        <Campo label="Diabetes?">
          <select
            disabled={isReadOnly}
            value={chronicData.diabetes || 'Não'}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  chronic: { ...(prev.clinicalData?.chronic || {}), diabetes: e.target.value },
                },
              }))
            }
            className={CAMPO_INPUT_CLASS}
          >
            <option>Não</option>
            <option>Sim</option>
          </select>
        </Campo>

        <Campo label="Hipertensão?">
          <select
            disabled={isReadOnly}
            value={chronicData.hipertensao || 'Não'}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  chronic: { ...(prev.clinicalData?.chronic || {}), hipertensao: e.target.value },
                },
              }))
            }
            className={CAMPO_INPUT_CLASS}
          >
            <option>Não</option>
            <option>Sim</option>
          </select>
        </Campo>
      </Bloco>

      {chronicData.diabetes === 'Sim' && (
        <Bloco
          titulo="Diabetes"
          cor={TEMA_CORES.diabetes}
          icone={<Activity className="w-4 h-4" />}
          colunas={2}
          className="animate-in fade-in slide-in-from-top-2"
        >
          <Campo label="Avaliação dos Pés">
            <select
              disabled={isReadOnly}
              value={chronicData.diabetesData?.avaliacaoPes || 'Não'}
              onChange={(e) =>
                setFormData((prev: any) => ({
                  ...prev,
                  clinicalData: {
                    ...prev.clinicalData,
                    chronic: {
                      ...(prev.clinicalData?.chronic || {}),
                      diabetesData: {
                        ...(prev.clinicalData?.chronic?.diabetesData || {}),
                        avaliacaoPes: e.target.value,
                      },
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

          <Campo label="Hemoglobina Glicada">
            <select
              disabled={isReadOnly}
              value={chronicData.diabetesData?.hemoglobinaGlicada || 'Não'}
              onChange={(e) =>
                setFormData((prev: any) => ({
                  ...prev,
                  clinicalData: {
                    ...prev.clinicalData,
                    chronic: {
                      ...(prev.clinicalData?.chronic || {}),
                      diabetesData: {
                        ...(prev.clinicalData?.chronic?.diabetesData || {}),
                        hemoglobinaGlicada: e.target.value,
                      },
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

          <div className="md:col-span-2">
            <label className="flex items-center gap-3 p-3 bg-bg-primary dark:bg-slate-800/80 rounded-lg border border-blue-200 dark:border-blue-800/60 cursor-pointer hover:border-diabetes transition-colors text-left">
              <input
                type="checkbox"
                disabled={isReadOnly}
                checked={Boolean(
                  chronicData.diabetesData?.usoInsulina ||
                    chronicData.usoInsulina ||
                    chronicData.toma_insulina
                )}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setFormData((prev: any) => ({
                    ...prev,
                    clinicalData: {
                      ...prev.clinicalData,
                      chronic: {
                        ...(prev.clinicalData?.chronic || {}),
                        usoInsulina: checked,
                        toma_insulina: checked,
                        diabetesData: {
                          ...(prev.clinicalData?.chronic?.diabetesData || {}),
                          usoInsulina: checked,
                        },
                      },
                    },
                  }));
                }}
                className="w-4 h-4 text-diabetes rounded border-slate-300 focus:ring-diabetes cursor-pointer"
              />
              <div>
                <span className="text-sm font-medium text-slate-800 dark:text-slate-100 block">
                  Faz uso de insulina
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Marque se o paciente faz uso contínuo de insulina
                </span>
              </div>
            </label>
          </div>

          {renderAcsVisits('diabetesData')}
        </Bloco>
      )}

      {chronicData.hipertensao === 'Sim' && (
        <Bloco
          titulo="Hipertensão"
          cor={TEMA_CORES.hipertensao}
          icone={<HeartPulse className="w-4 h-4" />}
          colunas={2}
          className="animate-in fade-in slide-in-from-top-2"
        >
          <Campo label="Consultas nos últimos 6 meses" className="md:col-span-2">
            <select
              disabled={isReadOnly}
              value={chronicData.hipertensaoData?.consultas6Meses || 'Não'}
              onChange={(e) =>
                setFormData((prev: any) => ({
                  ...prev,
                  clinicalData: {
                    ...prev.clinicalData,
                    chronic: {
                      ...(prev.clinicalData?.chronic || {}),
                      hipertensaoData: {
                        ...(prev.clinicalData?.chronic?.hipertensaoData || {}),
                        consultas6Meses: e.target.value,
                      },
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

          {renderAcsVisits('hipertensaoData')}
        </Bloco>
      )}
    </div>
  );
}
