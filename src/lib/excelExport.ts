import {
  formatDate,
  getAgeNumber,
  isPatientAcamado,
  isPatientBolsaFamilia,
  isPatientDiabetic,
  isPatientDomiciliado,
  isPatientHipertenso,
  isPatientIdoso,
  isPatientLoas,
  isPatientWoman,
} from './dateUtils';

export interface ExcelSheetData {
  name: string;
  rows: Array<Record<string, string | number>>;
}

export interface PatientHistoryEntry {
  date: string; // YYYY-MM-DD
  type: string;
  outcome: string;
  summary: string;
  source: string;
}

export interface BuildMonthlyVisitsExcelOptions {
  filteredVisits: any[];
  allVisits: any[];
  patients: any[];
  householdsMap: Record<string, any>;
  scopeLabel?: string;
  periodLabel?: string;
  microarea?: string;
  fileSlug?: string;
}

export interface BuildPatientsExcelOptions {
  patients: any[];
  allVisits: any[];
  householdsMap: Record<string, any>;
  categoryLabel: string;
  microarea?: string;
}

export interface BuildHouseholdsExcelOptions {
  households: any[];
  householdResidentsMap: Record<string, any[]>;
  allVisits: any[];
  householdsMap: Record<string, any>;
  microarea?: string;
}

const EXCEL_MAX_CELL_LENGTH = 32000;

export function sanitizeSheetName(name: string): string {
  const cleaned = String(name || 'Planilha')
    .replace(/[:\\/?*[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (cleaned || 'Planilha').slice(0, 31);
}

export function sanitizeExcelText(value: unknown): string {
  if (value === null || value === undefined) return '';
  let str = String(value).trim();
  if (!str) return '';
  if (/^[=+@]/.test(str) || (str.startsWith('-') && str.length > 1 && !/^\-\d+(\.\d+)?$/.test(str))) {
    str = `'${str}`;
  }
  if (str.length > EXCEL_MAX_CELL_LENGTH) {
    str = `${str.slice(0, EXCEL_MAX_CELL_LENGTH - 3)}...`;
  }
  return str;
}

function cleanIsoDate(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return trimmed.includes('T') ? trimmed.split('T')[0] : trimmed;
}

function formatCns(cns?: string | null): string {
  if (!cns) return 'Sem CNS';
  const digits = String(cns).replace(/\s+/g, '');
  if (/^\d{15}$/.test(digits)) {
    return digits.replace(/(\d{3})(\d{4})(\d{4})(\d{4})/, '$1 $2 $3 $4');
  }
  return cns;
}

function getPatientAddress(patient: any, householdsMap: Record<string, any>): string {
  const h = patient?.household_id ? householdsMap[patient.household_id] : null;
  if (h?.address) {
    const num = h.number ? `, nº ${h.number}` : '';
    const comp = h.complement ? ` (${h.complement})` : '';
    return `${h.address}${num}${comp}`;
  }
  const c = patient?.clinical_data || {};
  if (c.address) {
    const num = c.address_number ? `, nº ${c.address_number}` : '';
    const comp = c.address_complement ? ` (${c.address_complement})` : '';
    return `${c.address}${num}${comp}`;
  }
  return 'Não informado';
}

function getPatientContact(patient: any, householdsMap: Record<string, any>): string {
  const h = patient?.household_id ? householdsMap[patient.household_id] : null;
  const c = patient?.clinical_data || {};
  return patient?.contact || c.contact || c.contact2 || c.message_contact || h?.contact || '-';
}

export function getPatientProfileLabels(patient: any): string {
  if (!patient) return 'Geral';
  const tags: string[] = [];
  if (isPatientWoman(patient)) tags.push('Mulher');
  if (patient?.categories?.includes('Gestante')) tags.push('Gestante');
  if (isPatientBolsaFamilia(patient)) tags.push('Bolsa Família');
  if (isPatientLoas(patient)) tags.push('LOAS/BPC');
  if (isPatientDiabetic(patient)) tags.push('Diabético');
  if (isPatientHipertenso(patient)) tags.push('Hipertenso');
  if (isPatientIdoso(patient)) tags.push('Idoso');
  if (isPatientAcamado(patient)) tags.push('Acamado');
  if (isPatientDomiciliado(patient)) tags.push('Domiciliado');
  if (Array.isArray(patient.categories)) {
    patient.categories.forEach((cat: string) => {
      if (cat === 'Criança' && !tags.includes('Criança')) tags.push('Criança');
      if ((cat === 'SaudeMental' || cat === 'Saúde Mental') && !tags.includes('Saúde Mental')) tags.push('Saúde Mental');
    });
  }
  return tags.join(', ') || 'Geral';
}

function resolveVisitPatient(visit: any, patientsById: Record<string, any>): any {
  const fromList = visit?.patient_id ? patientsById[visit.patient_id] : null;
  const fromRelation = visit?.patients && typeof visit.patients === 'object' ? visit.patients : null;
  if (fromList && fromRelation) {
    return {
      ...fromRelation,
      ...fromList,
      clinical_data: fromList.clinical_data || fromRelation.clinical_data,
      categories: fromList.categories?.length ? fromList.categories : fromRelation.categories,
    };
  }
  return fromList || fromRelation || {};
}

export function collectPatientVisitHistory(patient: any, patientDbVisits: any[]): PatientHistoryEntry[] {
  const entries: PatientHistoryEntry[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (entry: PatientHistoryEntry, checkDateOnly = false) => {
    const cleanDate = cleanIsoDate(entry.date);
    if (!cleanDate) return;
    const normSummary = (entry.summary || '').trim().toLowerCase();
    const fullKey = `${cleanDate}|${normSummary}`;
    const dateKey = `${cleanDate}|*`;

    if (seenKeys.has(fullKey)) return;
    if (checkDateOnly && Array.from(seenKeys).some(k => k.startsWith(`${cleanDate}|`))) return;

    seenKeys.add(fullKey);
    if (!normSummary) seenKeys.add(dateKey);
    entries.push({ ...entry, date: cleanDate });
  };

  // 1. Registered visits from database table
  (patientDbVisits || []).forEach((v) => {
    const cleanDate = cleanIsoDate(v.date);
    if (!cleanDate) return;
    const type = v.type || 'Rotina';
    const outcome = v.outcome || (type === 'Ausente' ? 'Ausente' : 'Realizada');
    pushUnique({
      date: cleanDate,
      type,
      outcome,
      summary: (v.summary || '').trim(),
      source: 'Visita ACS',
    });
  });

  // 2. Local clinical_data.visitasGerais
  const clinical = patient?.clinical_data || {};
  if (Array.isArray(clinical.visitasGerais)) {
    clinical.visitasGerais.forEach((vg: any) => {
      if (!vg?.date) return;
      const type = vg.type || 'Rotina';
      const outcome = vg.outcome || (type === 'Ausente' ? 'Ausente' : 'Realizada');
      pushUnique(
        {
          date: cleanIsoDate(vg.date),
          type,
          outcome,
          summary: (vg.summary || '').trim(),
          source: 'Registro Clínico',
        },
        !(vg.summary && String(vg.summary).trim())
      );
    });
  }

  // 3. Category-specific ACS milestone visits stored in clinical_data
  const pushDateMilestone = (rawDate: any, typeLabel: string, summaryText: string) => {
    const d = cleanIsoDate(typeof rawDate === 'string' ? rawDate : '');
    if (!d) return;
    pushUnique(
      {
        date: d,
        type: typeLabel,
        outcome: 'Realizada',
        summary: summaryText,
        source: 'Ficha Clínica',
      },
      true
    );
  };

  if (clinical.gestante) {
    if (Array.isArray(clinical.gestante.visitasAcs)) {
      clinical.gestante.visitasAcs.forEach((d: string) =>
        pushDateMilestone(d, 'Visita Gestante', 'Acompanhamento pré-natal pela ACS')
      );
    }
    pushDateMilestone(clinical.gestante.puerperioVisita, 'Pós-Parto', 'Visita puerperal domiciliar');
  }

  if (clinical.crianca) {
    if (Array.isArray(clinical.crianca.visitasAcs)) {
      clinical.crianca.visitasAcs.forEach((d: string) =>
        pushDateMilestone(d, 'Visita Criança', 'Acompanhamento de puericultura pela ACS')
      );
    }
    pushDateMilestone(clinical.crianca.visita30dias, 'Visita 1º Mês (30d)', 'Avaliação pós-natal de 30 dias');
    pushDateMilestone(clinical.crianca.visita6meses, 'Visita 6º Mês', 'Avaliação de crescimento e introdução alimentar');
  }

  if (clinical.chronic?.diabetesData) {
    pushDateMilestone(clinical.chronic.diabetesData.visitaAcs1, 'Visita Diabetes (1º Sem.)', 'Acompanhamento semestral de diabetes');
    pushDateMilestone(clinical.chronic.diabetesData.visitaAcs2, 'Visita Diabetes (2º Sem.)', 'Acompanhamento semestral de diabetes');
  }

  if (clinical.chronic?.hipertensaoData) {
    pushDateMilestone(clinical.chronic.hipertensaoData.visitaAcs1, 'Visita Hipertensão (1º Sem.)', 'Acompanhamento semestral de hipertensão');
    pushDateMilestone(clinical.chronic.hipertensaoData.visitaAcs2, 'Visita Hipertensão (2º Sem.)', 'Acompanhamento semestral de hipertensão');
  }

  if (clinical.idoso) {
    pushDateMilestone(clinical.idoso.visitaAcs1, 'Visita Idoso (1º Sem.)', 'Acompanhamento semestral da pessoa idosa');
    pushDateMilestone(clinical.idoso.visitaAcs2, 'Visita Idoso (2º Sem.)', 'Acompanhamento semestral da pessoa idosa');
  }

  // Sort descending by date (newest first)
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

export function formatVisitHistorySummary(entries: PatientHistoryEntry[]): string {
  if (!entries || entries.length === 0) return 'Sem histórico registrado';
  return entries
    .map((entry) => {
      const dateStr = formatDate(entry.date) || entry.date;
      const desc = entry.summary ? ` — ${entry.summary}` : '';
      return `• ${dateStr} | ${entry.type} (${entry.outcome})${desc}`;
    })
    .join('\n');
}

function indexData(patients: any[], allVisits: any[]) {
  const patientsById: Record<string, any> = {};
  (patients || []).forEach((p) => {
    if (p?.id) patientsById[p.id] = p;
  });

  const visitsByPatientId: Record<string, any[]> = {};
  (allVisits || []).forEach((v) => {
    if (!v?.patient_id) return;
    if (!visitsByPatientId[v.patient_id]) {
      visitsByPatientId[v.patient_id] = [];
    }
    visitsByPatientId[v.patient_id].push(v);
  });

  return { patientsById, visitsByPatientId };
}

function getCompetenceLabel(dateStr?: string | null): string {
  const clean = cleanIsoDate(dateStr);
  if (!clean) return '-';
  const parts = clean.split('-');
  if (parts.length < 2) return clean;
  return `${parts[1]}/${parts[0]}`;
}

export function buildMonthlyVisitsWorkbookData({
  filteredVisits,
  allVisits,
  patients,
  householdsMap,
  scopeLabel = 'Todas as Visitas',
  periodLabel = '',
  microarea = '',
  fileSlug = 'Visitas',
}: BuildMonthlyVisitsExcelOptions): { sheets: ExcelSheetData[]; filename: string } {
  const { patientsById, visitsByPatientId } = indexData(patients, allVisits);
  const filteredVisitIds = new Set((filteredVisits || []).map((v) => v.id).filter(Boolean));

  const historyCache = new Map<string, PatientHistoryEntry[]>();
  const getHistory = (patientId: string | undefined, patientObj: any): PatientHistoryEntry[] => {
    if (patientId && historyCache.has(patientId)) {
      return historyCache.get(patientId)!;
    }
    const dbList = patientId ? visitsByPatientId[patientId] || [] : [];
    const computed = collectPatientVisitHistory(patientObj, dbList);
    if (patientId) historyCache.set(patientId, computed);
    return computed;
  };

  // Sheet 1: Visits performed in the filtered period/scope + full patient history
  const visitRows = (filteredVisits || []).map((v, idx) => {
    const p = resolveVisitPatient(v, patientsById);
    const history = getHistory(v.patient_id || p.id, p);
    const sexLabel = isPatientWoman(p) ? 'Feminino' : p.gender || 'Masculino';
    const ageVal = p.birth_date ? getAgeNumber(p.birth_date) : '';

    return {
      'Nº': idx + 1,
      'Data da Visita': formatDate(v.date) || '-',
      'Cidadão (Paciente)': sanitizeExcelText(p.name || 'Paciente não localizado'),
      'Cartão SUS (CNS)': sanitizeExcelText(formatCns(p.cns)),
      'CPF': sanitizeExcelText(p.cpf || p.clinical_data?.cpf || '-'),
      'Data de Nascimento': p.birth_date ? formatDate(p.birth_date) : '-',
      'Idade': ageVal,
      'Sexo': sanitizeExcelText(sexLabel),
      'Endereço': sanitizeExcelText(getPatientAddress(p, householdsMap)),
      'Telefone / Contato': sanitizeExcelText(getPatientContact(p, householdsMap)),
      'Perfil / Categorias': sanitizeExcelText(getPatientProfileLabels(p)),
      'Tipo de Atendimento': sanitizeExcelText(v.type || 'Rotina'),
      'Desfecho': sanitizeExcelText(v.outcome || (v.type === 'Ausente' ? 'Ausente' : 'Realizada')),
      'Resumo da Visita': sanitizeExcelText(v.summary || '-'),
      'Total de Visitas do Paciente': history.length,
      'Última Visita Registrada': history[0]?.date ? formatDate(history[0].date) : '-',
      'Histórico Completo de Visitas do Paciente': sanitizeExcelText(formatVisitHistorySummary(history)),
    };
  });

  // Collect unique patients appearing in filteredVisits
  const uniquePatientsMap = new Map<string, { patient: any; periodCount: number }>();
  (filteredVisits || []).forEach((v) => {
    const p = resolveVisitPatient(v, patientsById);
    const pid = v.patient_id || p.id || `name:${p.name || v.id}`;
    const existing = uniquePatientsMap.get(pid);
    if (existing) {
      existing.periodCount += 1;
    } else {
      uniquePatientsMap.set(pid, { patient: p, periodCount: 1 });
    }
  });

  // Sheet 2: Unique patients summary + chronological history
  const patientSummaryRows = Array.from(uniquePatientsMap.entries())
    .sort(([, a], [, b]) => String(a.patient.name || '').localeCompare(String(b.patient.name || ''), 'pt-BR'))
    .map(([pid, entry], idx) => {
      const p = entry.patient;
      const realId = p.id || (pid.startsWith('name:') ? undefined : pid);
      const history = getHistory(realId, p);
      const newest = history[0]?.date ? formatDate(history[0].date) : '-';
      const oldest = history[history.length - 1]?.date ? formatDate(history[history.length - 1].date) : '-';
      const sexLabel = isPatientWoman(p) ? 'Feminino' : p.gender || 'Masculino';

      return {
        'Nº': idx + 1,
        'Cidadão (Paciente)': sanitizeExcelText(p.name || 'Paciente não localizado'),
        'Cartão SUS (CNS)': sanitizeExcelText(formatCns(p.cns)),
        'Data de Nascimento': p.birth_date ? formatDate(p.birth_date) : '-',
        'Idade': p.birth_date ? getAgeNumber(p.birth_date) : '',
        'Sexo': sanitizeExcelText(sexLabel),
        'Endereço': sanitizeExcelText(getPatientAddress(p, householdsMap)),
        'Telefone / Contato': sanitizeExcelText(getPatientContact(p, householdsMap)),
        'Perfil / Categorias': sanitizeExcelText(getPatientProfileLabels(p)),
        'Visitas no Período': entry.periodCount,
        'Total de Visitas (Histórico)': history.length,
        'Primeira Visita': oldest,
        'Última Visita': newest,
        'Histórico Completo de Visitas': sanitizeExcelText(formatVisitHistorySummary(history)),
      };
    });

  // Sheet 3: All individual historical visits for the patients in the filtered report (1 row per visit)
  const patientDetailedHistoryRows: Array<Record<string, string | number>> = [];
  Array.from(uniquePatientsMap.entries())
    .sort(([, a], [, b]) => String(a.patient.name || '').localeCompare(String(b.patient.name || ''), 'pt-BR'))
    .forEach(([pid, entry]) => {
      const p = entry.patient;
      const realId = p.id || (pid.startsWith('name:') ? undefined : pid);
      const dbVisits = realId ? visitsByPatientId[realId] || [] : [];
      const history = getHistory(realId, p);
      const dbDatesInPeriod = new Set(
        dbVisits.filter((dv) => filteredVisitIds.has(dv.id)).map((dv) => cleanIsoDate(dv.date))
      );

      history.forEach((h) => {
        patientDetailedHistoryRows.push({
          'Cidadão (Paciente)': sanitizeExcelText(p.name || 'Paciente não localizado'),
          'Cartão SUS (CNS)': sanitizeExcelText(formatCns(p.cns)),
          'Data da Visita': formatDate(h.date) || '-',
          'Competência': getCompetenceLabel(h.date),
          'Tipo de Atendimento': sanitizeExcelText(h.type),
          'Desfecho': sanitizeExcelText(h.outcome),
          'Resumo / Observações': sanitizeExcelText(h.summary || '-'),
          'Origem do Registro': sanitizeExcelText(h.source),
          'Perfil / Categorias': sanitizeExcelText(getPatientProfileLabels(p)),
          'No Período Filtrado?': dbDatesInPeriod.has(h.date) ? 'Sim' : 'Não',
        });
      });
    });

  // Sheet 4: All visits performed by the agent across all time (when available and larger than filtered)
  const allAgentVisitRows = (allVisits || [])
    .slice()
    .sort((a, b) => cleanIsoDate(b.date).localeCompare(cleanIsoDate(a.date)))
    .map((v, idx) => {
      const p = resolveVisitPatient(v, patientsById);
      const history = getHistory(v.patient_id || p.id, p);
      return {
        'Nº': idx + 1,
        'Data da Visita': formatDate(v.date) || '-',
        'Competência': getCompetenceLabel(v.date),
        'Cidadão (Paciente)': sanitizeExcelText(p.name || 'Paciente não localizado'),
        'Cartão SUS (CNS)': sanitizeExcelText(formatCns(p.cns)),
        'Perfil / Categorias': sanitizeExcelText(getPatientProfileLabels(p)),
        'Tipo de Atendimento': sanitizeExcelText(v.type || 'Rotina'),
        'Desfecho': sanitizeExcelText(v.outcome || (v.type === 'Ausente' ? 'Ausente' : 'Realizada')),
        'Resumo da Visita': sanitizeExcelText(v.summary || '-'),
        'Total Visitas do Paciente': history.length,
        'Histórico Completo do Paciente': sanitizeExcelText(formatVisitHistorySummary(history)),
      };
    });

  const sheets: ExcelSheetData[] = [
    {
      name: sanitizeSheetName(`Visitas (${scopeLabel})`),
      rows: visitRows.length > 0 ? visitRows : [{ Mensagem: 'Nenhuma visita encontrada neste filtro/período.' }],
    },
    {
      name: 'Resumo por Paciente',
      rows: patientSummaryRows.length > 0 ? patientSummaryRows : [{ Mensagem: 'Nenhum paciente visitado neste período.' }],
    },
    {
      name: 'Histórico dos Pacientes',
      rows: patientDetailedHistoryRows.length > 0
        ? patientDetailedHistoryRows
        : [{ Mensagem: 'Sem registros históricos para os pacientes listados.' }],
    },
  ];

  if (allAgentVisitRows.length > 0) {
    sheets.push({
      name: 'Todas as Visitas (Geral)',
      rows: allAgentVisitRows,
    });
  }

  const safeSlug = String(fileSlug || 'Visitas').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const safePeriod = periodLabel ? `_${periodLabel.replace(/[^a-zA-Z0-9_-]+/g, '_')}` : '';
  const safeMa = microarea ? `_MA_${String(microarea).replace(/[^a-zA-Z0-9_-]+/g, '_')}` : '';

  return {
    sheets,
    filename: `Visitas_e_Historico_${safeSlug}${safeMa}${safePeriod}.xlsx`,
  };
}

export function buildPatientsHistoryWorkbookData({
  patients,
  allVisits,
  householdsMap,
  categoryLabel,
  microarea = '',
}: BuildPatientsExcelOptions): { sheets: ExcelSheetData[]; filename: string } {
  const { visitsByPatientId } = indexData(patients, allVisits);
  const patientIdsSet = new Set((patients || []).map((p) => p.id).filter(Boolean));

  const patientRows = (patients || []).map((p, idx) => {
    const dbVisits = p.id ? visitsByPatientId[p.id] || [] : [];
    const history = collectPatientVisitHistory(p, dbVisits);
    const sexLabel = isPatientWoman(p) ? 'Feminino' : p.gender || 'Masculino';

    return {
      'Nº': idx + 1,
      'Cidadão (Paciente)': sanitizeExcelText(p.name || 'Sem nome'),
      'Cartão SUS (CNS)': sanitizeExcelText(formatCns(p.cns)),
      'CPF': sanitizeExcelText(p.cpf || p.clinical_data?.cpf || '-'),
      'Data de Nascimento': p.birth_date ? formatDate(p.birth_date) : '-',
      'Idade': p.birth_date ? getAgeNumber(p.birth_date) : '',
      'Sexo': sanitizeExcelText(sexLabel),
      'Endereço': sanitizeExcelText(getPatientAddress(p, householdsMap)),
      'Telefone / Contato': sanitizeExcelText(getPatientContact(p, householdsMap)),
      'Perfil / Categorias': sanitizeExcelText(getPatientProfileLabels(p)),
      'Total de Visitas': history.length,
      'Primeira Visita': history[history.length - 1]?.date ? formatDate(history[history.length - 1].date) : '-',
      'Última Visita': history[0]?.date ? formatDate(history[0].date) : '-',
      'Histórico Completo de Visitas': sanitizeExcelText(formatVisitHistorySummary(history)),
    };
  });

  const detailVisitRows: Array<Record<string, string | number>> = [];
  (patients || []).forEach((p) => {
    if (!p?.id && !p?.name) return;
    const dbVisits = p.id ? visitsByPatientId[p.id] || [] : [];
    const history = collectPatientVisitHistory(p, dbVisits);
    history.forEach((h) => {
      detailVisitRows.push({
        'Cidadão (Paciente)': sanitizeExcelText(p.name || 'Sem nome'),
        'Cartão SUS (CNS)': sanitizeExcelText(formatCns(p.cns)),
        'Data da Visita': formatDate(h.date) || '-',
        'Competência': getCompetenceLabel(h.date),
        'Tipo de Atendimento': sanitizeExcelText(h.type),
        'Desfecho': sanitizeExcelText(h.outcome),
        'Resumo / Observações': sanitizeExcelText(h.summary || '-'),
        'Origem do Registro': sanitizeExcelText(h.source),
        'Perfil / Categorias': sanitizeExcelText(getPatientProfileLabels(p)),
      });
    });
  });

  // Include orphan agent visits if category is Geral
  const allAgentRows =
    categoryLabel === 'Geral'
      ? (allVisits || [])
          .filter((v) => !v.patient_id || patientIdsSet.has(v.patient_id))
          .sort((a, b) => cleanIsoDate(b.date).localeCompare(cleanIsoDate(a.date)))
          .map((v, idx) => ({
            'Nº': idx + 1,
            'Data da Visita': formatDate(v.date) || '-',
            'Cidadão (Paciente)': sanitizeExcelText(v.patients?.name || 'Paciente'),
            'Tipo de Atendimento': sanitizeExcelText(v.type || 'Rotina'),
            'Desfecho': sanitizeExcelText(v.outcome || 'Realizada'),
            'Resumo': sanitizeExcelText(v.summary || '-'),
          }))
      : [];

  const sheets: ExcelSheetData[] = [
    {
      name: sanitizeSheetName(`Pacientes - ${categoryLabel}`),
      rows: patientRows.length > 0 ? patientRows : [{ Mensagem: 'Nenhum paciente encontrado neste filtro.' }],
    },
    {
      name: 'Histórico de Visitas',
      rows: detailVisitRows.length > 0
        ? detailVisitRows
        : [{ Mensagem: 'Nenhuma visita registrada para os pacientes filtrados.' }],
    },
  ];

  if (allAgentRows.length > 0) {
    sheets.push({
      name: 'Visitas Realizadas (Cronol.)',
      rows: allAgentRows,
    });
  }

  const safeCat = String(categoryLabel || 'Geral')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_');
  const safeMa = microarea ? `_MA_${String(microarea).replace(/[^a-zA-Z0-9_-]+/g, '_')}` : '';

  return {
    sheets,
    filename: `Relatorio_${safeCat}_com_Historico${safeMa}.xlsx`,
  };
}

export function buildHouseholdsHistoryWorkbookData({
  households,
  householdResidentsMap,
  allVisits,
  householdsMap,
  microarea = '',
}: BuildHouseholdsExcelOptions): { sheets: ExcelSheetData[]; filename: string } {
  const allResidents: any[] = [];
  const seenResidentIds = new Set<string>();

  const householdRows = (households || []).map((h, idx) => {
    const residents = householdResidentsMap[h.id] || [];
    residents.forEach((r) => {
      const rid = r.id || `${h.id}:${r.name}`;
      if (!seenResidentIds.has(rid)) {
        seenResidentIds.add(rid);
        allResidents.push({ ...r, household_id: r.household_id || h.id });
      }
    });

    const resp = residents.find((r) => r.is_family_responsible) || residents[0];
    const residentsSummary = residents
      .map((r) => `${r.name}${r.birth_date ? ` (${formatDate(r.birth_date)})` : ''}`)
      .join('\n');

    return {
      'Nº': idx + 1,
      'Logradouro': sanitizeExcelText(h.address || 'Não informado'),
      'Número': sanitizeExcelText(h.number || 'S/N'),
      'Complemento': sanitizeExcelText(h.complement || '-'),
      'Bairro': sanitizeExcelText(h.neighborhood || '-'),
      'Microárea': sanitizeExcelText(h.microarea || microarea || '-'),
      'Responsável Familiar': sanitizeExcelText(resp?.name || h.responsible_name || 'Não informado'),
      'Contato': sanitizeExcelText(h.contact || resp?.contact || resp?.clinical_data?.contact || '-'),
      'Qtd. Moradores': residents.length,
      'Moradores': sanitizeExcelText(residentsSummary || '-'),
    };
  });

  const residentsExport = buildPatientsHistoryWorkbookData({
    patients: allResidents,
    allVisits,
    householdsMap,
    categoryLabel: 'Moradores',
    microarea,
  });

  const sheets: ExcelSheetData[] = [
    {
      name: 'Domicílios',
      rows: householdRows.length > 0 ? householdRows : [{ Mensagem: 'Nenhum domicílio encontrado.' }],
    },
    ...residentsExport.sheets,
  ];

  const safeMa = microarea ? `_MA_${String(microarea).replace(/[^a-zA-Z0-9_-]+/g, '_')}` : '';
  return {
    sheets,
    filename: `Domicilios_Moradores_Historico${safeMa}.xlsx`,
  };
}

function autoFitColumns(rows: Array<Record<string, any>>) {
  if (!rows || rows.length === 0) return [];
  const keys = Object.keys(rows[0]);
  return keys.map((key) => {
    let maxLen = key.length;
    rows.forEach((row) => {
      const val = row[key];
      if (val === null || val === undefined) return;
      const lines = String(val).split('\n');
      lines.forEach((line) => {
        if (line.length > maxLen) maxLen = line.length;
      });
    });
    const clamped = Math.min(Math.max(maxLen + 3, 12), 62);
    return { wch: clamped };
  });
}

export async function downloadWorkbookFromSheets(sheets: ExcelSheetData[], filename: string): Promise<void> {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  const usedNames = new Set<string>();

  sheets.forEach((sheet) => {
    let baseName = sanitizeSheetName(sheet.name);
    let finalName = baseName;
    let suffix = 2;
    while (usedNames.has(finalName)) {
      const tag = ` (${suffix})`;
      finalName = `${baseName.slice(0, 31 - tag.length)}${tag}`;
      suffix++;
    }
    usedNames.add(finalName);

    const safeRows = sheet.rows.length > 0 ? sheet.rows : [{ Aviso: 'Sem dados para exportar.' }];
    const ws = XLSX.utils.json_to_sheet(safeRows);
    ws['!cols'] = autoFitColumns(safeRows);
    XLSX.utils.book_append_sheet(wb, ws, finalName);
  });

  XLSX.writeFile(wb, filename);
}

export async function exportMonthlyVisitsToExcel(options: BuildMonthlyVisitsExcelOptions): Promise<void> {
  const { sheets, filename } = buildMonthlyVisitsWorkbookData(options);
  await downloadWorkbookFromSheets(sheets, filename);
}

export async function exportPatientsWithHistoryToExcel(options: BuildPatientsExcelOptions): Promise<void> {
  const { sheets, filename } = buildPatientsHistoryWorkbookData(options);
  await downloadWorkbookFromSheets(sheets, filename);
}

export async function exportHouseholdsWithHistoryToExcel(options: BuildHouseholdsExcelOptions): Promise<void> {
  const { sheets, filename } = buildHouseholdsHistoryWorkbookData(options);
  await downloadWorkbookFromSheets(sheets, filename);
}
