/**
 * @file src/constants/categories.ts
 * @description Configurações centralizadas (DRY) das 4 categorias de materiais,
 * dos estágios de processo com cores didáticas e dos 3 blocos de data/hora.
 */
import type {
  MaterialCategoryId,
  MaterialFieldKey,
  MaterialRowFields,
  ProcessStage,
} from "@/types/material";

export interface CategoryMeta {
  id: MaterialCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  accentClasses: string;
  badgeClasses: string;
  isCritical?: boolean;
}

/** Lista ordenada das 4 categorias de controle exigidas pela regra de negócio. */
export const MATERIAL_CATEGORIES: readonly CategoryMeta[] = [
  {
    id: "macas",
    label: "Macas",
    shortLabel: "Macas",
    description: "Controle de macas retidas, liberadas para higienização e devolvidas às OBMs.",
    accentClasses: "border-indigo-500 text-indigo-700 bg-indigo-50/70",
    badgeClasses: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  {
    id: "pranchas",
    label: "Pranchas",
    shortLabel: "Pranchas",
    description: "Controle de pranchas rígidas de imobilização e seus estágios de devolução.",
    accentClasses: "border-cyan-500 text-cyan-800 bg-cyan-50/70",
    badgeClasses: "bg-cyan-100 text-cyan-800 border-cyan-200",
  },
  {
    id: "outros_materiais",
    label: "Outros Materiais",
    shortLabel: "Outros",
    description: "Colares cervicais, tirantes, talas, oxímetros e demais equipamentos.",
    accentClasses: "border-violet-500 text-violet-800 bg-violet-50/70",
    badgeClasses: "bg-violet-100 text-violet-800 border-violet-200",
  },
  {
    id: "materiais_contaminados",
    label: "Materiais Contaminados",
    shortLabel: "Contaminados",
    description: "Itens com risco biológico aguardando descontaminação, liberação e entrega.",
    accentClasses: "border-rose-500 text-rose-800 bg-rose-50/70",
    badgeClasses: "bg-rose-100 text-rose-800 border-rose-200",
    isCritical: true,
  },
] as const;

/** Índice de busca rápida de categoria por ID. */
export const CATEGORY_BY_ID: Record<MaterialCategoryId, CategoryMeta> = {
  macas: MATERIAL_CATEGORIES[0],
  pranchas: MATERIAL_CATEGORIES[1],
  outros_materiais: MATERIAL_CATEGORIES[2],
  materiais_contaminados: MATERIAL_CATEGORIES[3],
};

export interface StageVisualConfig {
  id: ProcessStage;
  label: string;
  hint: string;
  cardBorderClass: string;
  cardBgClass: string;
  badgeClass: string;
  dotClass: string;
  summaryActiveClass: string;
}

/**
 * Paleta didática por estágio para identificação visual instantânea:
 * - vazio: neutro (slate)
 * - retido: atenção/retenção (amber)
 * - liberado: pronto para retirada (sky/blue)
 * - entregue: concluído (emerald)
 */
export const STAGE_CONFIG: Record<ProcessStage, StageVisualConfig> = {
  vazio: {
    id: "vazio",
    label: "Linha vazia",
    hint: "Preencha os campos para iniciar o controle",
    cardBorderClass: "border-l-slate-300 border-slate-200",
    cardBgClass: "bg-white",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-400",
    summaryActiveClass: "ring-2 ring-slate-400 bg-slate-50",
  },
  retido: {
    id: "retido",
    label: "Retido",
    hint: "Material retido no hospital aguardando liberação",
    cardBorderClass: "border-l-amber-500 border-amber-200",
    cardBgClass: "bg-amber-50/30",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    dotClass: "bg-amber-500",
    summaryActiveClass: "ring-2 ring-amber-500 bg-amber-50",
  },
  liberado: {
    id: "liberado",
    label: "Liberado",
    hint: "Liberado para retirada pela OBM",
    cardBorderClass: "border-l-sky-500 border-sky-200",
    cardBgClass: "bg-sky-50/35",
    badgeClass: "bg-sky-100 text-sky-900 border-sky-300",
    dotClass: "bg-sky-500",
    summaryActiveClass: "ring-2 ring-sky-500 bg-sky-50",
  },
  entregue: {
    id: "entregue",
    label: "Entregue",
    hint: "Ciclo concluído e material entregue",
    cardBorderClass: "border-l-emerald-500 border-emerald-200",
    cardBgClass: "bg-emerald-50/35",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    dotClass: "bg-emerald-500",
    summaryActiveClass: "ring-2 ring-emerald-500 bg-emerald-50",
  },
};

export interface StageStepConfig {
  key: "retencao" | "liberacao" | "entrega";
  title: string;
  stepNumber: number;
  dateField: MaterialFieldKey;
  timeField: MaterialFieldKey;
  dateLabel: string;
  timeLabel: string;
  containerClass: string;
  headerBadgeClass: string;
}

/** Definição parametrizada dos 3 blocos de data/hora para renderização DRY. */
export const STAGE_STEPS: readonly StageStepConfig[] = [
  {
    key: "retencao",
    title: "1. Retenção",
    stepNumber: 1,
    dateField: "dataRetencao",
    timeField: "horaRetencao",
    dateLabel: "Data de retenção",
    timeLabel: "Hora de retenção",
    containerClass: "bg-amber-50/60 border-amber-200/80",
    headerBadgeClass: "bg-amber-100 text-amber-900",
  },
  {
    key: "liberacao",
    title: "2. Liberação",
    stepNumber: 2,
    dateField: "dataLiberacao",
    timeField: "horaLiberacao",
    dateLabel: "Data de liberação",
    timeLabel: "Hora de liberação",
    containerClass: "bg-sky-50/60 border-sky-200/80",
    headerBadgeClass: "bg-sky-100 text-sky-900",
  },
  {
    key: "entrega",
    title: "3. Entrega",
    stepNumber: 3,
    dateField: "dataEntrega",
    timeField: "horaEntrega",
    dateLabel: "Data de entrega",
    timeLabel: "Hora de entrega",
    containerClass: "bg-emerald-50/60 border-emerald-200/80",
    headerBadgeClass: "bg-emerald-100 text-emerald-900",
  },
] as const;

/** Valores iniciais vazios dos 10 campos de uma linha. */
export const EMPTY_MATERIAL_FIELDS: MaterialRowFields = {
  obm: "",
  dataRetencao: "",
  horaRetencao: "",
  dataLiberacao: "",
  horaLiberacao: "",
  dataEntrega: "",
  horaEntrega: "",
  localizacaoAtual: "",
  entregueAo: "",
  observacoes: "",
};

/** Lista ordenada das chaves dos 10 campos editáveis para iteração uniforme. */
export const MATERIAL_FIELD_KEYS = Object.keys(
  EMPTY_MATERIAL_FIELDS,
) as MaterialFieldKey[];
