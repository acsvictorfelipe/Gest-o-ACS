import React from 'react';
import { User } from 'lucide-react';
import { calculateAge } from '../../../lib/dateUtils';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface DadosPessoaisSectionProps {
  formData: any;
  setFormData: (updater: any) => void;
  isReadOnly?: boolean;
  parentHousehold?: any;
}

export function DadosPessoaisSection({
  formData,
  setFormData,
  isReadOnly,
  parentHousehold,
}: DadosPessoaisSectionProps) {
  return (
    <Bloco
      titulo="Identificação Geral"
      cor={TEMA_CORES.principal}
      icone={<User className="w-4 h-4" />}
      colunas={12}
    >
      <Campo label="SUS / CNS" className="md:col-span-4">
        <input
          type="text"
          disabled={isReadOnly}
          value={formData.cns || ''}
          onChange={(e) => setFormData({ ...formData, cns: e.target.value.replace(/\s+/g, '') })}
          className={CAMPO_INPUT_CLASS}
        />
      </Campo>

      <Campo label="Responsável?" className="md:col-span-2">
        <select
          disabled={isReadOnly || Boolean(parentHousehold)}
          value={formData.isFamilyResponsible ? 'Sim' : 'Não'}
          onChange={(e) =>
            setFormData({ ...formData, isFamilyResponsible: e.target.value === 'Sim' })
          }
          className={CAMPO_INPUT_CLASS}
        >
          <option>Não</option>
          {!parentHousehold && <option>Sim</option>}
        </select>
      </Campo>

      <Campo label="Nome Completo" className="md:col-span-6">
        <input
          type="text"
          disabled={isReadOnly}
          value={formData.name || ''}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className={CAMPO_INPUT_CLASS}
        />
      </Campo>

      <Campo
        label={formData.isFamilyResponsible ? 'Seu CNS (Responsável)' : 'CNS do Responsável'}
        className="md:col-span-4"
      >
        <input
          type="text"
          value={(formData.isFamilyResponsible ? formData.cns : formData.responsibleCns) || ''}
          onChange={(e) =>
            setFormData({ ...formData, responsibleCns: e.target.value.replace(/\s+/g, '') })
          }
          disabled={formData.isFamilyResponsible || isReadOnly || Boolean(parentHousehold)}
          className={CAMPO_INPUT_CLASS}
          placeholder="000 0000 0000 0000"
        />
      </Campo>

      <Campo label="Gênero" className="md:col-span-2">
        <select
          required
          disabled={isReadOnly}
          value={formData.gender || ''}
          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
          className={CAMPO_INPUT_CLASS}
        >
          <option value="" disabled>
            Selecione
          </option>
          <option>Feminino</option>
          <option>Masculino</option>
          <option>Outro</option>
        </select>
      </Campo>

      <Campo label="Nascimento" className="md:col-span-3">
        <input
          type="date"
          disabled={isReadOnly}
          value={formData.birthDate || ''}
          onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
          className={CAMPO_INPUT_CLASS}
        />
      </Campo>

      <Campo label="Idade" className="md:col-span-3">
        <input
          disabled
          type="text"
          value={calculateAge(formData.birthDate) || ''}
          className={CAMPO_INPUT_CLASS}
        />
      </Campo>

      {/* Óbito */}
      <div className="md:col-span-12 border-t border-border dark:border-slate-800/60 pt-4 mt-1">
        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            id="flg_obito"
            disabled={isReadOnly}
            checked={formData.clinicalData?.obito?.flg_obito || false}
            onChange={(e) => {
              const checked = e.target.checked;
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  obito: {
                    ...prev.clinicalData?.obito,
                    flg_obito: checked,
                    data_obito: checked
                      ? prev.clinicalData?.obito?.data_obito ||
                        new Date().toISOString().split('T')[0]
                      : '',
                  },
                },
              }));
            }}
            className="rounded border-slate-300 text-principal focus:ring-principal h-4 w-4 cursor-pointer"
          />
          <span>Marcar paciente como falecido (Óbito)</span>
        </label>

        {formData.clinicalData?.obito?.flg_obito && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4 p-4 bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-xl animate-in fade-in slide-in-from-top-1 duration-200">
            <Campo label="Data do Óbito" className="md:col-span-4">
              <input
                type="date"
                disabled={isReadOnly}
                value={formData.clinicalData?.obito?.data_obito || ''}
                onChange={(e) =>
                  setFormData((prev: any) => ({
                    ...prev,
                    clinicalData: {
                      ...prev.clinicalData,
                      obito: {
                        ...prev.clinicalData?.obito,
                        data_obito: e.target.value,
                      },
                    },
                  }))
                }
                className={CAMPO_INPUT_CLASS}
              />
            </Campo>

            <Campo label="Observações / Causa" className="md:col-span-8">
              <input
                type="text"
                disabled={isReadOnly}
                value={formData.clinicalData?.obito?.observacoes || ''}
                placeholder="Ex: Falecimento por causas naturais..."
                onChange={(e) =>
                  setFormData((prev: any) => ({
                    ...prev,
                    clinicalData: {
                      ...prev.clinicalData,
                      obito: {
                        ...prev.clinicalData?.obito,
                        observacoes: e.target.value,
                      },
                    },
                  }))
                }
                className={CAMPO_INPUT_CLASS}
              />
            </Campo>
          </div>
        )}
      </div>
    </Bloco>
  );
}
