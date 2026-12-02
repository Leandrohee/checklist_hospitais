/**
 * @file src/schemas/materialSchema.ts
 * @description Schemas Zod para validação de datas (YYYY-MM-DD real no calendário),
 * horas (HH:MM 24h), pareamento data/hora e consistência cronológica entre retenção,
 * liberação e entrega. Também valida backups JSON importados.
 */
import { z } from "zod";
import type {
  MaterialFieldErrors,
  MaterialFieldKey,
  MaterialRowFields,
} from "@/types/material";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Verifica se uma string no formato YYYY-MM-DD representa uma data real de calendário
 * (por exemplo, rejeita 2026-02-30 ou mês 13).
 */
export function isValidCalendarDate(value: string): boolean {
  if (!DATE_REGEX.test(value)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (year < 1900 || year > 2100) {
    return false;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

/** Schema Zod reutilizável para campo de data opcional (vazio ou YYYY-MM-DD válido). */
export const optionalDateSchema = z
  .string()
  .trim()
  .refine((val) => val === "" || isValidCalendarDate(val), {
    message: "Informe uma data válida.",
  });

/** Schema Zod reutilizável para campo de hora opcional (vazio ou HH:MM de 00:00 a 23:59). */
export const optionalTimeSchema = z
  .string()
  .trim()
  .refine((val) => val === "" || TIME_REGEX.test(val), {
    message: "Informe uma hora válida no formato HH:MM.",
  });

/**
 * Converte par (data, hora) válidos em chave numérica comparável (minutos desde época)
 * ou retorna null quando a data não está preenchida/válida.
 */
function toComparableTimestamp(date: string, time: string): number | null {
  if (!isValidCalendarDate(date)) {
    return null;
  }
  const effectiveTime = TIME_REGEX.test(time) ? time : "00:00";
  const [hourStr, minuteStr] = effectiveTime.split(":");
  const [yearStr, monthStr, dayStr] = date.split("-");
  return Date.UTC(
    Number(yearStr),
    Number(monthStr) - 1,
    Number(dayStr),
    Number(hourStr),
    Number(minuteStr),
  );
}

/**
 * Valida de forma uniforme se a hora foi preenchida sem a data correspondente
 * e se a ordem cronológica entre dois estágios consecutivos é válida.
 */
function validateStagePairAndOrder(
  ctx: z.RefinementCtx,
  stage: {
    date: string;
    time: string;
    dateField: MaterialFieldKey;
    timeField: MaterialFieldKey;
    label: string;
  },
  previous?: {
    date: string;
    time: string;
    label: string;
  },
): void {
  const hasDate = stage.date.trim() !== "";
  const hasTime = stage.time.trim() !== "";

  if (hasTime && !hasDate) {
    ctx.addIssue({
      code: "custom",
      path: [stage.dateField],
      message: `Informe a data de ${stage.label} junto com a hora.`,
    });
  }

  if (!previous || !hasDate || previous.date.trim() === "") {
    return;
  }

  const currentTs = toComparableTimestamp(stage.date, stage.time);
  const previousTs = toComparableTimestamp(previous.date, previous.time);

  if (currentTs === null || previousTs === null) {
    return;
  }

  // Se ambos possuem hora ou apenas datas estão preenchidas, o estágio atual não pode preceder o anterior
  const bothHaveTimes = TIME_REGEX.test(stage.time) && TIME_REGEX.test(previous.time);
  const sameDate = stage.date === previous.date;

  if (sameDate && !bothHaveTimes) {
    return;
  }

  if (currentTs < previousTs) {
    const targetField = sameDate ? stage.timeField : stage.dateField;
    ctx.addIssue({
      code: "custom",
      path: [targetField],
      message: `A ${stage.label} não pode ser anterior à ${previous.label}.`,
    });
  }
}

/** Schema Zod dos 10 campos de uma linha de material com validações de formato e cronologia. */
export const materialFieldsSchema = z
  .object({
    obm: z.string().max(120, "Máximo de 120 caracteres."),
    dataRetencao: optionalDateSchema,
    horaRetencao: optionalTimeSchema,
    dataLiberacao: optionalDateSchema,
    horaLiberacao: optionalTimeSchema,
    dataEntrega: optionalDateSchema,
    horaEntrega: optionalTimeSchema,
    localizacaoAtual: z.string().max(160, "Máximo de 160 caracteres."),
    entregueAo: z.string().max(160, "Máximo de 160 caracteres."),
    observacoes: z.string().max(500, "Máximo de 500 caracteres."),
  })
  .superRefine((data, ctx) => {
    const retencao = {
      date: data.dataRetencao,
      time: data.horaRetencao,
      dateField: "dataRetencao" as const,
      timeField: "horaRetencao" as const,
      label: "retenção",
    };
    const liberacao = {
      date: data.dataLiberacao,
      time: data.horaLiberacao,
      dateField: "dataLiberacao" as const,
      timeField: "horaLiberacao" as const,
      label: "liberação",
    };
    const entrega = {
      date: data.dataEntrega,
      time: data.horaEntrega,
      dateField: "dataEntrega" as const,
      timeField: "horaEntrega" as const,
      label: "entrega",
    };

    validateStagePairAndOrder(ctx, retencao);
    validateStagePairAndOrder(ctx, liberacao, retencao);
    validateStagePairAndOrder(
      ctx,
      entrega,
      liberacao.date.trim() !== "" ? liberacao : retencao,
    );
  });

/** Schema completo de uma linha salva (incluindo metadados de ID e timestamps). */
export const materialRowSchema = materialFieldsSchema.safeExtend({
  id: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

/** Schema completo do arquivo de backup/localStorage para as 4 categorias. */
export const checklistStoreSchema = z.object({
  macas: z.array(materialRowSchema),
  pranchas: z.array(materialRowSchema),
  outros_materiais: z.array(materialRowSchema),
  materiais_contaminados: z.array(materialRowSchema),
});

/**
 * Executa a validação Zod em uma linha e devolve um mapa `{ campo: mensagem }`
 * pronto para exibição imediata nos inputs.
 */
export function validateMaterialRow(fields: MaterialRowFields): MaterialFieldErrors {
  const result = materialFieldsSchema.safeParse(fields);
  if (result.success) {
    return {};
  }

  const errors: MaterialFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as MaterialFieldKey | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}
