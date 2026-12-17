import React from 'react';
import { Activity } from 'lucide-react';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface AcamadoSectionProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  isReadOnly?: boolean;
}

export function AcamadoSection({ formData, setFormData, isReadOnly }: AcamadoSectionProps) {
  const cats: string[] = Array.isArray(formData.categories) ? formData.categories : [];
  const hasLegacy = cats.includes('AcamadoDomiciliado');
  const hasAcamado = cats.includes('Acamado');
  const hasDomiciliado = cats.includes('Domiciliado');

  if (!hasLegacy && !hasAcamado && !hasDomiciliado) return null;

  const currentCondicao =
    hasAcamado && hasDomiciliado
      ? 'Acamado e Domiciliado'
      : hasDomiciliado
      ? 'Domiciliado'
      : hasAcamado
      ? 'Acamado'
      : formData.clinicalData?.acamadodomiciliado?.condicao === 'Domiciliado'
      ? 'Domiciliado'
      : formData.clinicalData?.acamadodomiciliado?.condicao === 'Acamado e Domiciliado'
      ? 'Acamado e Domiciliado'
      : 'Acamado';

  const sectionTitle =
    currentCondicao === 'Acamado e Domiciliado'
      ? 'Acamado e Domiciliado'
      : currentCondicao === 'Domiciliado'
      ? 'Domiciliado (Restrito ao Domicílio)'
      : 'Acamado (Restrito ao Leito)';

  const handleCondicaoChange = (newCond: string) => {
    setFormData((prev: any) => {
      const cleanedCats = (Array.isArray(prev.categories) ? prev.categories : []).filter(
        (c: string) => c !== 'AcamadoDomiciliado' && c !== 'Acamado' && c !== 'Domiciliado'
      );
      if (newCond === 'Acamado' || newCond === 'Acamado e Domiciliado') {
        cleanedCats.push('Acamado');
      }
      if (newCond === 'Domiciliado' || newCond === 'Acamado e Domiciliado') {
        cleanedCats.push('Domiciliado');
      }

      return {
        ...prev,
        categories: cleanedCats,
        clinicalData: {
          ...prev.clinicalData,
          acamadodomiciliado: {
            ...(prev.clinicalData?.acamadodomiciliado || {}),
            condicao: newCond,
          },
        },
      };
    });
  };

  return (
    <Bloco
      titulo={sectionTitle}
      cor={TEMA_CORES.acamado}
      icone={<Activity className="w-4 h-4" />}
      colunas={3}
      className="animate-in fade-in slide-in-from-top-2 duration-300"
    >
      <Campo label="Classificação">
        <select
          disabled={isReadOnly}
          value={currentCondicao}
          onChange={(e) => handleCondicaoChange(e.target.value)}
          className={CAMPO_INPUT_CLASS}
        >
          <option value="Acamado">Acamado (Restrito ao leito)</option>
          <option value="Domiciliado">Domiciliado (Não acamado, restrito ao lar)</option>
          <option value="Acamado e Domiciliado">Acamado e Domiciliado</option>
        </select>
      </Campo>

      <Campo label="Grau de Dependência">
        <select
          disabled={isReadOnly}
          value={formData.clinicalData?.acamadodomiciliado?.dependencia || 'Total'}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              clinicalData: {
                ...prev.clinicalData,
                acamadodomiciliado: {
                  ...(prev.clinicalData?.acamadodomiciliado || {}),
                  dependencia: e.target.value,
                },
              },
            }))
          }
          className={CAMPO_INPUT_CLASS}
        >
          <option>Total</option>
          <option>Parcial</option>
          <option>Mínima</option>
        </select>
      </Campo>

      <Campo label="Uso de Curativos">
        <select
          disabled={isReadOnly}
          value={formData.clinicalData?.acamadodomiciliado?.curativos || 'Não'}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              clinicalData: {
                ...prev.clinicalData,
                acamadodomiciliado: {
                  ...(prev.clinicalData?.acamadodomiciliado || {}),
                  curativos: e.target.value,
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

      <Campo label="Cuidador Presente">
        <select
          disabled={isReadOnly}
          value={formData.clinicalData?.acamadodomiciliado?.cuidador || 'Não'}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              clinicalData: {
                ...prev.clinicalData,
                acamadodomiciliado: {
                  ...(prev.clinicalData?.acamadodomiciliado || {}),
                  cuidador: e.target.value,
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

      <Campo label="Uso de Fralda">
        <select
          disabled={isReadOnly}
          value={formData.clinicalData?.acamadodomiciliado?.usoFralda || 'Não'}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              clinicalData: {
                ...prev.clinicalData,
                acamadodomiciliado: {
                  ...(prev.clinicalData?.acamadodomiciliado || {}),
                  usoFralda: e.target.value,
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

      {formData.clinicalData?.acamadodomiciliado?.usoFralda === 'Sim' && (
        <Campo label="Tamanho da Fralda">
          <select
            disabled={isReadOnly}
            value={formData.clinicalData?.acamadodomiciliado?.tamanhoFralda || ''}
            onChange={(e) =>
              setFormData((prev: any) => ({
                ...prev,
                clinicalData: {
                  ...prev.clinicalData,
                  acamadodomiciliado: {
                    ...(prev.clinicalData?.acamadodomiciliado || {}),
                    tamanhoFralda: e.target.value,
                  },
                },
              }))
            }
            className={CAMPO_INPUT_CLASS}
          >
            <option value="">Selecione...</option>
            <option>Infantil P</option>
            <option>Infantil M</option>
            <option>Infantil G</option>
            <option>Infantil GG</option>
            <option>Adulto P</option>
            <option>Adulto M</option>
            <option>Adulto G</option>
            <option>Adulto GG</option>
            <option>Adulto EXG</option>
          </select>
        </Campo>
      )}

      <Campo label="Observações" className="md:col-span-3">
        <textarea
          disabled={isReadOnly}
          value={formData.clinicalData?.acamadodomiciliado?.observacoes || ''}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              clinicalData: {
                ...prev.clinicalData,
                acamadodomiciliado: {
                  ...(prev.clinicalData?.acamadodomiciliado || {}),
                  observacoes: e.target.value,
                },
              },
            }))
          }
          rows={4}
          className={CAMPO_INPUT_CLASS}
          placeholder="Descreva condições específicas..."
        />
      </Campo>
    </Bloco>
  );
}
