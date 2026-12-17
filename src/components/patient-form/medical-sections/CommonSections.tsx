import React from 'react';
import { User, HeartPulse } from 'lucide-react';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface CommonSectionsProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  isReadOnly?: boolean;
}

export function CommonSections({ formData, setFormData, isReadOnly }: CommonSectionsProps) {
  const isAdulto = formData.categories.includes('Adulto');
  const isIdoso = formData.categories.includes('Idoso');

  if (!isAdulto && !isIdoso) return null;

  return (
    <div className="space-y-6">
      {isAdulto && (
        <Bloco
          titulo="Adulto"
          cor={TEMA_CORES.principal}
          icone={<User className="w-4 h-4" />}
          colunas={1}
          className="animate-in fade-in slide-in-from-top-2"
        >
          <Campo label="Anotações Gerais">
            <textarea
              disabled={isReadOnly}
              value={formData.clinicalData?.adulto?.notes || ''}
              onChange={(e) =>
                setFormData((prev: any) => ({
                  ...prev,
                  clinicalData: {
                    ...prev.clinicalData,
                    adulto: { ...(prev.clinicalData?.adulto || {}), notes: e.target.value },
                  },
                }))
              }
              rows={4}
              className={CAMPO_INPUT_CLASS}
              placeholder="Descreva observações relevantes..."
            />
          </Campo>
        </Bloco>
      )}

      {isIdoso && (
        <Bloco
          titulo="Idoso"
          cor={TEMA_CORES.idoso}
          icone={<HeartPulse className="w-4 h-4" />}
          colunas={2}
          className="animate-in fade-in slide-in-from-top-2"
        >
          <Campo label="Vacina Influenza (Anual)">
            <select
              disabled={isReadOnly}
              value={formData.clinicalData?.idoso?.vacinaInfluenza || 'Não'}
              onChange={(e) =>
                setFormData((prev: any) => ({
                  ...prev,
                  clinicalData: {
                    ...prev.clinicalData,
                    idoso: {
                      ...(prev.clinicalData?.idoso || {}),
                      vacinaInfluenza: e.target.value,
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

          <Campo label="Consulta Médica Anual">
            <input
              type="date"
              disabled={isReadOnly}
              value={formData.clinicalData?.idoso?.consultaMedicaAnualData || ''}
              onChange={(e) =>
                setFormData((prev: any) => ({
                  ...prev,
                  clinicalData: {
                    ...prev.clinicalData,
                    idoso: {
                      ...(prev.clinicalData?.idoso || {}),
                      consultaMedicaAnualData: e.target.value,
                    },
                  },
                }))
              }
              className={CAMPO_INPUT_CLASS}
            />
          </Campo>

          <Campo label="Anotações Gerais" className="md:col-span-2">
            <textarea
              disabled={isReadOnly}
              value={formData.clinicalData?.idoso?.notes || ''}
              onChange={(e) =>
                setFormData((prev: any) => ({
                  ...prev,
                  clinicalData: {
                    ...prev.clinicalData,
                    idoso: { ...(prev.clinicalData?.idoso || {}), notes: e.target.value },
                  },
                }))
              }
              rows={4}
              className={CAMPO_INPUT_CLASS}
              placeholder="Descreva observações relevantes..."
            />
          </Campo>
        </Bloco>
      )}
    </div>
  );
}
