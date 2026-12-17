import React from 'react';
import { Stethoscope } from 'lucide-react';
import { getAgeNumber } from '../../../lib/dateUtils';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface RastreamentoSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  isReadOnly?: boolean;
}

export function RastreamentoSection({
  formData,
  setFormData,
  isReadOnly,
}: RastreamentoSectionProps) {
  const age = getAgeNumber(formData.birthDate);
  const isFemale = formData.gender === 'Feminino';

  const shouldShow = (isFemale && age >= 14 && age <= 69) || (age >= 9 && age <= 14);

  if (!shouldShow) return null;

  return (
    <Bloco
      titulo="Rastreamento e Prevenção"
      cor={TEMA_CORES.prevencao}
      icone={<Stethoscope className="w-4 h-4" />}
      colunas={2}
    >
      {isFemale && age >= 25 && age <= 64 && (
        <Campo label="Exame Citopatológico">
          <select
            disabled={isReadOnly}
            value={formData.clinicalData.rastreamento?.exameCitopatologico || 'Não'}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  rastreamento: {
                    ...(prev.clinicalData?.rastreamento || {}),
                    exameCitopatologico: e.target.value,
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
      )}

      {isFemale && age >= 14 && age <= 69 && (
        <Campo label="Saúde Sexual Reprodutiva">
          <select
            disabled={isReadOnly}
            value={formData.clinicalData.rastreamento?.saudeSexualReprodutiva || 'Não'}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  rastreamento: {
                    ...(prev.clinicalData?.rastreamento || {}),
                    saudeSexualReprodutiva: e.target.value,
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
      )}

      {isFemale && age >= 50 && age <= 69 && (
        <Campo label="Mamografia">
          <select
            disabled={isReadOnly}
            value={formData.clinicalData.rastreamento?.mamografia || 'Não'}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  rastreamento: {
                    ...(prev.clinicalData?.rastreamento || {}),
                    mamografia: e.target.value,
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
      )}

      {age >= 9 && age <= 14 && (
        <Campo label="Vacina HPV">
          <select
            disabled={isReadOnly}
            value={formData.clinicalData.rastreamento?.vacinaHpv || 'Não'}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  rastreamento: {
                    ...(prev.clinicalData?.rastreamento || {}),
                    vacinaHpv: e.target.value,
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
      )}
    </Bloco>
  );
}
