import { describe, it, expect } from 'vitest';
import {
  buildHouseholdsHistoryWorkbookData,
  buildMonthlyVisitsWorkbookData,
  buildPatientsHistoryWorkbookData,
  collectPatientVisitHistory,
  sanitizeExcelText,
  sanitizeSheetName,
} from '../excelExport';

describe('excelExport helpers', () => {
  describe('sanitizeSheetName & sanitizeExcelText', () => {
    it('removes forbidden Excel characters and truncates sheet names to 31 chars', () => {
      const clean = sanitizeSheetName('Visitas: Mulheres [25/64] * Teste Muito Longo');
      expect(clean.length).toBeLessThanOrEqual(31);
      expect(clean).not.toMatch(/[:\\/?*[\]]/);
    });

    it('neutralizes leading formula characters while keeping normal negative numbers safe', () => {
      expect(sanitizeExcelText('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
      expect(sanitizeExcelText('+55 11 99999-9999')).toBe("'+55 11 99999-9999");
      expect(sanitizeExcelText('@teste')).toBe("'@teste");
      expect(sanitizeExcelText('-')).toBe('-');
      expect(sanitizeExcelText('Paciente normal')).toBe('Paciente normal');
    });
  });

  describe('collectPatientVisitHistory', () => {
    it('aggregates database visits, visitasGerais, and clinical milestones without duplicating same-day visits', () => {
      const patient = {
        id: 'p1',
        name: 'Maria Silva',
        categories: ['Gestante'],
        clinical_data: {
          visitasGerais: [
            { date: '2026-12-01', type: 'Rotina', summary: 'Acompanhamento mensal' }, // duplicate of db visit
            { date: '2026-10-15', type: 'Busca Ativa', summary: 'Atualização de cartão' },
          ],
          gestante: {
            visitasAcs: ['2026-12-01', '2026-09-10'],
            puerperioVisita: '2026-12-10',
          },
        },
      };

      const dbVisits = [
        { id: 'v1', patient_id: 'p1', date: '2026-12-01', type: 'Rotina', outcome: 'Realizada', summary: 'Acompanhamento mensal' },
      ];

      const history = collectPatientVisitHistory(patient, dbVisits);

      expect(history.map((h) => h.date)).toEqual([
        '2026-12-10',
        '2026-12-01',
        '2026-10-15',
        '2026-09-10',
      ]);
      expect(history[1].summary).toBe('Acompanhamento mensal');
    });
  });

  describe('buildMonthlyVisitsWorkbookData', () => {
    const patients = [
      {
        id: 'p1',
        name: 'Ana Souza',
        cns: '700000000000001',
        birth_date: '1988-05-10',
        gender: 'Feminino',
        household_id: 'h1',
        categories: ['Hipertenso'],
        clinical_data: {
          contact: '(11) 98888-1111',
          chronic: { hipertensao: 'Sim' },
        },
      },
      {
        id: 'p2',
        name: 'João Pereira',
        cns: '700000000000002',
        birth_date: '1955-02-20',
        gender: 'Masculino',
        household_id: 'h1',
        categories: ['Idoso'],
        clinical_data: {},
      },
    ];

    const householdsMap = {
      h1: { id: 'h1', address: 'Rua das Flores', number: '120', complement: 'Casa B', contact: '(11) 3333-4444' },
    };

    const allVisits = [
      {
        id: 'v1',
        patient_id: 'p1',
        date: '2026-12-05',
        type: 'Rotina',
        outcome: 'Realizada',
        summary: 'Aferição de PA',
        patients: patients[0],
      },
      {
        id: 'v2',
        patient_id: 'p1',
        date: '2026-10-10',
        type: 'Acompanhamento',
        outcome: 'Realizada',
        summary: 'Visita anterior de controle',
        patients: patients[0],
      },
      {
        id: 'v3',
        patient_id: 'p2',
        date: '2026-09-12',
        type: 'Rotina',
        outcome: 'Ausente',
        summary: 'Morador ausente',
        patients: patients[1],
      },
    ];

    it('builds monthly visits sheet alongside full patient history, unique summary, and all visits sheet', () => {
      const { sheets, filename } = buildMonthlyVisitsWorkbookData({
        filteredVisits: [allVisits[0]],
        allVisits,
        patients,
        householdsMap,
        scopeLabel: 'Todas as Visitas',
        periodLabel: '12_2026',
        microarea: '01',
        fileSlug: 'Todas_Visitas',
      });

      expect(filename).toBe('Visitas_e_Historico_Todas_Visitas_MA_01_12_2026.xlsx');
      expect(sheets).toHaveLength(4);

      const visitRows = sheets[0].rows;
      expect(visitRows).toHaveLength(1);
      expect(visitRows[0]['Cidadão (Paciente)']).toBe('Ana Souza');
      expect(visitRows[0]['Endereço']).toBe('Rua das Flores, nº 120 (Casa B)');
      expect(visitRows[0]['Total de Visitas do Paciente']).toBe(2);
      expect(String(visitRows[0]['Histórico Completo de Visitas do Paciente'])).toContain('05/12/2026');
      expect(String(visitRows[0]['Histórico Completo de Visitas do Paciente'])).toContain('10/10/2026');

      const summaryRows = sheets[1].rows;
      expect(summaryRows).toHaveLength(1);
      expect(summaryRows[0]['Visitas no Período']).toBe(1);
      expect(summaryRows[0]['Total de Visitas (Histórico)']).toBe(2);

      const detailedHistoryRows = sheets[2].rows;
      expect(detailedHistoryRows).toHaveLength(2);
      expect(detailedHistoryRows[0]['No Período Filtrado?']).toBe('Sim');
      expect(detailedHistoryRows[1]['No Período Filtrado?']).toBe('Não');

      const allAgentRows = sheets[3].rows;
      expect(allAgentRows).toHaveLength(3);
    });
  });

  describe('buildPatientsHistoryWorkbookData & buildHouseholdsHistoryWorkbookData', () => {
    it('exports category patients and households with linked resident visit history', () => {
      const patients = [
        {
          id: 'p1',
          name: 'Carla Mendes',
          cns: '700000000000003',
          birth_date: '1992-07-15',
          gender: 'Feminino',
          household_id: 'h1',
          is_family_responsible: true,
          categories: ['Gestante'],
          clinical_data: {},
        },
      ];
      const allVisits = [
        {
          id: 'v10',
          patient_id: 'p1',
          date: '2026-11-20',
          type: 'Visita Gestante',
          outcome: 'Realizada',
          summary: 'Pré-natal em dia',
        },
      ];
      const households = [{ id: 'h1', address: 'Av. Brasil', number: '45', microarea: '02' }];
      const householdsMap = { h1: households[0] };

      const catResult = buildPatientsHistoryWorkbookData({
        patients,
        allVisits,
        householdsMap,
        categoryLabel: 'Gestante',
        microarea: '02',
      });
      expect(catResult.filename).toBe('Relatorio_Gestante_com_Historico_MA_02.xlsx');
      expect(catResult.sheets[0].rows[0]['Total de Visitas']).toBe(1);
      expect(String(catResult.sheets[0].rows[0]['Histórico Completo de Visitas'])).toContain('20/11/2026');

      const hhResult = buildHouseholdsHistoryWorkbookData({
        households,
        householdResidentsMap: { h1: patients },
        allVisits,
        householdsMap,
        microarea: '02',
      });
      expect(hhResult.sheets[0].name).toBe('Domicílios');
      expect(hhResult.sheets[0].rows[0]['Qtd. Moradores']).toBe(1);
      expect(hhResult.sheets[1].rows[0]['Cidadão (Paciente)']).toBe('Carla Mendes');
      expect(hhResult.sheets[2].rows[0]['Resumo / Observações']).toBe('Pré-natal em dia');
    });
  });
});
