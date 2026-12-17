import React from 'react';
import { Activity } from 'lucide-react';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface SaudeMentalSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  isReadOnly?: boolean;
}

export function SaudeMentalSection({
  formData,
  setFormData,
  isReadOnly,
}: SaudeMentalSectionProps) {
  if (!formData.categories.includes('SaudeMental')) return null;

  return (
    <Bloco
      titulo="Saúde Mental"
      cor={TEMA_CORES.saudeMental}
      icone={<Activity className="w-4 h-4" />}
      colunas={1}
      className="animate-in fade-in slide-in-from-top-2"
    >
      <Campo label="Anotações de Saúde Mental">
        <textarea
          disabled={isReadOnly}
          value={formData.clinicalData?.saudeMental?.notes || ''}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              clinicalData: {
                ...prev.clinicalData,
                saudeMental: { ...(prev.clinicalData?.saudeMental || {}), notes: e.target.value },
              },
            }))
          }
          rows={4}
          className={CAMPO_INPUT_CLASS}
          placeholder="Descreva observações relevantes sobre a saúde mental do paciente..."
        />
      </Campo>
    </Bloco>
  );
}
