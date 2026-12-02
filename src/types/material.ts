/**
 * @file src/types/material.ts
 * @description Define os tipos de domínio do controle de materiais hospitalares:
 * categorias fixas, campos de cada linha, estágios do fluxo de processo e estrutura de armazenamento.
 */

/** Identificadores das 4 categorias obrigatórias de materiais hospitalares. */
export type MaterialCategoryId =
  | "macas"
  | "pranchas"
  | "outros_materiais"
  | "materiais_contaminados";

/** Estágios possíveis de processo de uma linha no checklist. */
export type ProcessStage = "vazio" | "retido" | "liberado" | "entregue";

/** Chaves dos 10 campos editáveis de cada linha de material. */
export type MaterialFieldKey =
  | "obm"
  | "dataRetencao"
  | "horaRetencao"
  | "dataLiberacao"
  | "horaLiberacao"
  | "dataEntrega"
  | "horaEntrega"
  | "localizacaoAtual"
  | "entregueAo"
  | "observacoes";

/** Campos de texto/data/hora de uma linha de controle de material. */
export interface MaterialRowFields {
  obm: string;
  dataRetencao: string;
  horaRetencao: string;
  dataLiberacao: string;
  horaLiberacao: string;
  dataEntrega: string;
  horaEntrega: string;
  localizacaoAtual: string;
  entregueAo: string;
  observacoes: string;
}

/** Registro completo de uma linha dentro de uma categoria. */
export interface MaterialRow extends MaterialRowFields {
  id: string;
  createdAt: string;
  updatedAt: string;
}

/** Mapa de erros de validação por campo (gerado via Zod). */
export type MaterialFieldErrors = Partial<Record<MaterialFieldKey, string>>;

/** Estrutura completa persistida no localStorage do dispositivo. */
export type ChecklistStoreData = Record<MaterialCategoryId, MaterialRow[]>;

/** Filtro de estágio selecionado na interface. */
export type StageFilter = "todos" | ProcessStage;

/** Modo de visualização na tela (Cartões didáticos ou Tabela compacta). */
export type ViewMode = "cards" | "table";
