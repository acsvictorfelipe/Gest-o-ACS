import React, { useState, useEffect, useRef } from 'react';
import { Home, MessageCircle, Phone, Gift, Users } from 'lucide-react';
import { useToast } from '../../Toast';
import { TEMA_CORES } from '../../../constants/themeColors';
import { Bloco } from '../../ui/Bloco';
import { Campo, CAMPO_INPUT_CLASS } from '../../ui/Campo';

interface EnderecoSectionProps {
  formData: any;
  setFormData: (updater: any) => void;
  isReadOnly?: boolean;
  streets?: string[];
  onOpenHouseholdModal?: () => void;
}

export function EnderecoSection({
  formData,
  setFormData,
  isReadOnly,
  streets = [],
  onOpenHouseholdModal,
}: EnderecoSectionProps) {
  const [showStreets, setShowStreets] = useState(false);
  const [filteredStreets, setFilteredStreets] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { warning } = useToast();

  const handleWhatsApp = (phone: string) => {
    if (!phone) return;
    const cleanNumber = phone.replace(/\D/g, '');
    if (cleanNumber.length < 10) {
      warning('Número de telefone incompleto.');
      return;
    }
    const finalNumber = cleanNumber.startsWith('55') ? cleanNumber : `55${cleanNumber}`;
    window.open(`https://wa.me/${finalNumber}`, '_blank');
  };

  useEffect(() => {
    if (formData.address) {
      const filtered = streets.filter((s) =>
        s.toLowerCase().includes(formData.address.toLowerCase())
      );
      setFilteredStreets(filtered);
    } else {
      setFilteredStreets(streets);
    }
  }, [formData.address, streets]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowStreets(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-6">
      <Bloco
        titulo="Endereço e Contato"
        cor={TEMA_CORES.principal}
        icone={<Home className="w-4 h-4" />}
        colunas={12}
        acaoHeader={
          formData.householdId && onOpenHouseholdModal ? (
            <button
              type="button"
              onClick={onOpenHouseholdModal}
              className="flex items-center gap-1.5 px-3 py-1 bg-white/15 hover:bg-white/25 text-white rounded-lg text-xs font-semibold border border-white/25 transition-colors cursor-pointer"
              title="Abrir lista de familiares residentes no mesmo domicílio"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Ver Familiares</span>
            </button>
          ) : undefined
        }
      >
        <div className="md:col-span-8 relative" ref={dropdownRef}>
          <Campo label="Logradouro / Rua">
            <div className="relative">
              <input
                type="text"
                disabled={isReadOnly}
                value={formData.address || ''}
                onFocus={() => !isReadOnly && setShowStreets(true)}
                onChange={(e) => {
                  setFormData((prev: any) => ({ ...prev, address: e.target.value }));
                  setShowStreets(true);
                }}
                className={CAMPO_INPUT_CLASS}
                placeholder="Ex: Rua das Flores"
              />
              {showStreets && filteredStreets.length > 0 && !isReadOnly && (
                <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl shadow-xl max-h-60 overflow-y-auto custom-scrollbar animate-in fade-in zoom-in-95 duration-200">
                  {filteredStreets.map((street, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        setFormData((prev: any) => ({ ...prev, address: street }));
                        setShowStreets(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-principal/10 hover:text-principal transition-colors border-b border-border/50 last:border-0 font-medium text-slate-900 dark:text-slate-100"
                    >
                      {street}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Campo>
        </div>

        <Campo label="Número" className="md:col-span-2">
          <input
            type="text"
            disabled={isReadOnly}
            value={formData.number || ''}
            onChange={(e) => setFormData((prev: any) => ({ ...prev, number: e.target.value }))}
            className={CAMPO_INPUT_CLASS}
          />
        </Campo>

        <Campo label="Complemento" className="md:col-span-2">
          <input
            type="text"
            disabled={isReadOnly}
            value={formData.complement || ''}
            onChange={(e) =>
              setFormData((prev: any) => ({ ...prev, complement: e.target.value }))
            }
            className={CAMPO_INPUT_CLASS}
          />
        </Campo>

        <Campo
          label="Contato / WhatsApp"
          className="md:col-span-4"
          headerAction={
            formData.contact ? (
              <button
                type="button"
                onClick={() => handleWhatsApp(formData.contact)}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Abrir
              </button>
            ) : undefined
          }
        >
          <div className="relative">
            <input
              type="text"
              disabled={isReadOnly}
              value={formData.contact || ''}
              onChange={(e) => setFormData((prev: any) => ({ ...prev, contact: e.target.value }))}
              className={`${CAMPO_INPUT_CLASS} pl-9`}
              placeholder="(00) 00000-0000"
            />
            <Phone className="absolute left-3 top-[55%] -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </Campo>

        <Campo
          label="Telefone Recado"
          className="md:col-span-4"
          headerAction={
            formData.contact2 ? (
              <button
                type="button"
                onClick={() => handleWhatsApp(formData.contact2)}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Abrir
              </button>
            ) : undefined
          }
        >
          <div className="relative">
            <input
              type="text"
              disabled={isReadOnly}
              value={formData.contact2 || ''}
              onChange={(e) =>
                setFormData((prev: any) => ({ ...prev, contact2: e.target.value }))
              }
              className={`${CAMPO_INPUT_CLASS} pl-9`}
              placeholder="(00) 00000-0000"
            />
            <Phone className="absolute left-3 top-[55%] -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </Campo>

        <Campo label="Nome para Recado" className="md:col-span-4">
          <input
            type="text"
            disabled={isReadOnly}
            value={formData.messageContact || ''}
            onChange={(e) =>
              setFormData((prev: any) => ({ ...prev, messageContact: e.target.value }))
            }
            className={CAMPO_INPUT_CLASS}
            placeholder="Ex: Esposo, Mãe..."
          />
        </Campo>
      </Bloco>

      <Bloco
        titulo="Benefícios Sociais"
        cor={TEMA_CORES.prevencao}
        icone={<Gift className="w-4 h-4" />}
        colunas={2}
      >
        <p className="md:col-span-2 text-xs text-slate-600 dark:text-slate-400">
          Selecione os programas governamentais dos quais o cidadão é beneficiário:
        </p>
        {['Bolsa Família', 'BPC-LOAS'].map((benefit) => (
          <label
            key={benefit}
            className="flex items-center gap-3 p-3 bg-bg-primary dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-prevencao/50 transition-colors cursor-pointer text-left"
          >
            <input
              type="checkbox"
              disabled={isReadOnly}
              checked={formData.clinicalData?.socialBenefits?.includes(benefit) || false}
              onChange={(e) => {
                const current = formData.clinicalData?.socialBenefits || [];
                const next = e.target.checked
                  ? [...current, benefit]
                  : current.filter((b: string) => b !== benefit);
                setFormData((prev: any) => ({
                  ...prev,
                  clinicalData: {
                    ...prev.clinicalData,
                    socialBenefits: next,
                  },
                }));
              }}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-prevencao focus:ring-prevencao/25 disabled:opacity-50"
            />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {benefit}
            </span>
          </label>
        ))}
      </Bloco>
    </div>
  );
}
