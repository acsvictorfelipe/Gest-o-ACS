import React, { useState } from 'react';
import { Sparkles, X, FileText, Check, ChevronDown, ChevronUp } from 'lucide-react';
import {
  VISIT_TEMPLATES,
  VISIT_CATEGORIES,
  getTemplateForType,
  isDefaultVisitTemplate,
  VisitTemplate,
} from '../../../constants/visitTemplates';
import { replaceDateInClinicalData } from '../../../lib/dateUtils';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface VisitaSectionProps {
  formData: any;
  setFormData: (updater: any) => void;
  isReadOnly?: boolean;
}

export function VisitaSection({ formData, setFormData, isReadOnly }: VisitaSectionProps) {
  const [showTemplates, setShowTemplates] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('Todas');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!formData.visitDate) return null;

  const handleCancelTodayVisit = () => {
    setFormData((prev: any) => ({
      ...prev,
      visitDate: '',
      visitType: 'Rotina',
      visitSummary: '',
    }));
  };

  const handleSelectType = (selectedType: string) => {
    const template = getTemplateForType(selectedType);
    setFormData((prev: any) => {
      const currentSummary = prev.visitSummary || '';
      const shouldAutoFill =
        (!currentSummary.trim() || isDefaultVisitTemplate(currentSummary)) && template;

      return {
        ...prev,
        visitType: selectedType,
        visitSummary: shouldAutoFill ? template.defaultText : currentSummary,
      };
    });
  };

  const handleApplyTemplate = (template: VisitTemplate) => {
    setFormData((prev: any) => ({
      ...prev,
      visitType: template.type,
      visitSummary: template.defaultText,
    }));
    setCopiedId(template.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const filteredTemplates =
    activeCategory === 'Todas'
      ? VISIT_TEMPLATES
      : VISIT_TEMPLATES.filter((t) => t.category === activeCategory);

  return (
    <Bloco
      id="secao-visita"
      titulo="Registrar Visita ACS"
      subtitulo="Registro e evolução clínica domiciliar"
      cor={TEMA_CORES.saudeMental}
      icone={<Sparkles className="w-4 h-4" />}
      colunas={2}
      className="animate-in fade-in duration-300"
      acaoHeader={
        <button
          type="button"
          onClick={handleCancelTodayVisit}
          className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
          title="Cancelar registro da visita de hoje"
        >
          <X className="w-4 h-4" />
        </button>
      }
    >
      <Campo label="Data da Visita">
        <input
          type="date"
          disabled={isReadOnly}
          value={formData.visitDate}
          onChange={(e) => {
            const newDate = e.target.value;
            setFormData((prev: any) => {
              if (prev.visitDate && newDate) {
                const res = replaceDateInClinicalData(
                  prev.clinicalData,
                  prev.visitDate,
                  newDate
                );
                return {
                  ...prev,
                  visitDate: newDate,
                  ...(res.changed ? { clinicalData: res.updated } : {}),
                };
              }
              return { ...prev, visitDate: newDate };
            });
          }}
          className={CAMPO_INPUT_CLASS}
        />
      </Campo>

      <Campo
        label="Tipo de Visita"
        headerAction={
          getTemplateForType(formData.visitType) ? (
            <button
              type="button"
              onClick={() => {
                const t = getTemplateForType(formData.visitType);
                if (t) handleApplyTemplate(t);
              }}
              className="text-xs font-medium text-principal hover:underline cursor-pointer flex items-center gap-1"
            >
              <FileText className="w-3 h-3" />
              Inserir modelo
            </button>
          ) : undefined
        }
      >
        <select
          disabled={isReadOnly}
          value={formData.visitType}
          onChange={(e) => handleSelectType(e.target.value)}
          className={CAMPO_INPUT_CLASS}
        >
          <optgroup label="Geral & Cadastro">
            <option value="Rotina">Rotina</option>
            <option value="Acompanhamento">Acompanhamento</option>
            <option value="Atualização de Cadastro">Atualização de Cadastro</option>
            <option value="Urgência">Urgência</option>
            <option value="Ausente">Ausente (Cidadão Ausente)</option>
          </optgroup>

          <optgroup label="Gestante & Puerpério">
            <option value="Visita Gestante">Visita Gestante</option>
            <option value="Fechamento Pré-Natal">Fechamento Pré-Natal</option>
            <option value="Fechamento Pré-Natal e 1ª Consulta RN">
              Fechamento Pré-Natal e 1ª Consulta RN
            </option>
            <option value="Pós-Parto">Pós-Parto</option>
            <option value="Recém-Nascido">Recém-Nascido</option>
          </optgroup>

          <optgroup label="Equipe Multiprofissional">
            <option value="Médico / Enfermeira">Médico / Enfermeira</option>
          </optgroup>

          <optgroup label="Exames & Procedimentos">
            <option value="Coleta de Exames">Coleta de Exames</option>
          </optgroup>

          <optgroup label="Busca Ativa">
            <option value="Busca Ativa">Busca Ativa</option>
          </optgroup>
        </select>
      </Campo>

      {/* Modelos de Evolução */}
      <div className="md:col-span-2 bg-bg-primary dark:bg-slate-800/60 rounded-xl p-3.5 border border-border dark:border-slate-700 space-y-3">
        <div
          className="flex items-center justify-between cursor-pointer"
          onClick={() => setShowTemplates(!showTemplates)}
        >
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-principal" />
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Modelos de Evolução por Categoria ({VISIT_TEMPLATES.length})
            </span>
          </div>
          <button type="button" className="text-text-muted hover:text-text-primary p-1">
            {showTemplates ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showTemplates && (
          <div className="space-y-3 pt-2 border-t border-border/50 dark:border-slate-700/60">
            <div className="flex flex-wrap gap-1.5">
              {['Todas', ...VISIT_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-principal text-white'
                      : 'bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto custom-scrollbar p-0.5">
              {filteredTemplates.map((template) => {
                const isApplied = formData.visitSummary === template.defaultText;
                return (
                  <div
                    key={template.id}
                    onClick={() => !isReadOnly && handleApplyTemplate(template)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 group ${
                      isApplied
                        ? 'bg-teal-50 dark:bg-teal-950/40 border-principal dark:border-teal-700'
                        : 'bg-white dark:bg-slate-800 border-border dark:border-slate-700/70 hover:border-principal/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {template.label}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                        {template.category.split('&')[0]}
                      </span>
                    </div>

                    <p className="text-xs text-text-muted line-clamp-2 leading-relaxed">
                      {template.defaultText}
                    </p>

                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border/40 font-medium">
                      <span className="text-principal">Tipo: {template.type}</span>
                      <span className="text-principal flex items-center gap-1 group-hover:underline">
                        {copiedId === template.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            Aplicado!
                          </>
                        ) : (
                          'Clique para aplicar'
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <Campo
        label="Anotações da Visita"
        className="md:col-span-2"
        hint="Você pode editar e personalizar o texto livremente antes de salvar."
        headerAction={
          formData.visitSummary && !isReadOnly ? (
            <button
              type="button"
              onClick={() => setFormData((prev: any) => ({ ...prev, visitSummary: '' }))}
              className="text-xs font-medium text-red-500 hover:underline cursor-pointer"
            >
              Limpar texto
            </button>
          ) : undefined
        }
      >
        <textarea
          disabled={isReadOnly}
          value={formData.visitSummary || ''}
          onChange={(e) =>
            setFormData((prev: any) => ({ ...prev, visitSummary: e.target.value }))
          }
          rows={4}
          className={`${CAMPO_INPUT_CLASS} leading-relaxed`}
          placeholder="Descreva a conduta ou selecione um dos modelos acima para preencher automaticamente."
        />
      </Campo>
    </Bloco>
  );
}
