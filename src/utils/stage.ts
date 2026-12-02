/**
 * @file src/utils/stage.ts
 * @description Funções utilitárias puras para criação de linhas, detecção de linha vazia,
 * cálculo dinâmico de estágio do processo, manipulação de data/hora local e busca textual.
 */
import {
  EMPTY_MATERIAL_FIELDS,
  MATERIAL_FIELD_KEYS,
} from "@/constants/categories";
import type {
  MaterialRow,
  MaterialRowFields,
  ProcessStage,
} from "@/types/material";

/** Gera um identificador único para cada linha adicionada no navegador. */
function generateRowId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `row_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/** Retorna a data local atual no formato ISO `YYYY-MM-DD` (compatível com input date). */
export function getCurrentLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Retorna a hora local atual no formato `HH:MM` (24h, compatível com input time). */
export function getCurrentLocalTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/** Formata `YYYY-MM-DD` para o padrão brasileiro `DD/MM/AAAA` para exibição visual. */
export function formatDateToBr(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate;
  }
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

/** Cria uma nova linha vazia com ID único e carimbos de data/hora de criação. */
export function createEmptyMaterialRow(): MaterialRow {
  const timestamp = new Date().toISOString();
  return {
    id: generateRowId(),
    ...EMPTY_MATERIAL_FIELDS,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

/**
 * Verifica se todos os 10 campos da linha estão vazios (ignorando espaços).
 * Utilizada para habilitar a remoção direta de linhas vazias conforme regra de negócio.
 */
export function isMaterialRowEmpty(fields: MaterialRowFields): boolean {
  return MATERIAL_FIELD_KEYS.every((key) => fields[key].trim() === "");
}

/**
 * Calcula automaticamente o estágio atual do material com base nos campos preenchidos:
 * - vazio: nenhum campo preenchido
 * - entregue: data/hora de entrega ou "entregue ao" preenchidos
 * - liberado: data ou hora de liberação preenchidas
 * - retido: qualquer registro inicial (OBM, retenção, localização, observações)
 */
export function computeMaterialStage(fields: MaterialRowFields): ProcessStage {
  if (isMaterialRowEmpty(fields)) {
    return "vazio";
  }

  const hasEntrega =
    fields.dataEntrega.trim() !== "" ||
    fields.horaEntrega.trim() !== "" ||
    fields.entregueAo.trim() !== "";
  if (hasEntrega) {
    return "entregue";
  }

  const hasLiberacao =
    fields.dataLiberacao.trim() !== "" || fields.horaLiberacao.trim() !== "";
  if (hasLiberacao) {
    return "liberado";
  }

  return "retido";
}

/** Verifica se a linha corresponde ao termo de busca em qualquer campo de texto ou data. */
export function matchesSearchQuery(row: MaterialRow, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return true;
  }

  const searchableValues = [
    row.obm,
    row.localizacaoAtual,
    row.entregueAo,
    row.observacoes,
    formatDateToBr(row.dataRetencao),
    formatDateToBr(row.dataLiberacao),
    formatDateToBr(row.dataEntrega),
    row.dataRetencao,
    row.dataLiberacao,
    row.dataEntrega,
  ];

  return searchableValues.some((val) => val.toLowerCase().includes(query));
}

export interface CategoryStageSummary {
  totalRows: number;
  activeItems: number;
  vazio: number;
  retido: number;
  liberado: number;
  entregue: number;
}

/** Calcula os totais por estágio de uma lista de linhas. */
export function summarizeRows(rows: MaterialRow[]): CategoryStageSummary {
  const summary: CategoryStageSummary = {
    totalRows: rows.length,
    activeItems: 0,
    vazio: 0,
    retido: 0,
    liberado: 0,
    entregue: 0,
  };

  for (const row of rows) {
    const stage = computeMaterialStage(row);
    summary[stage] += 1;
    if (stage !== "vazio") {
      summary.activeItems += 1;
    }
  }

  return summary;
}
