/**
 * @file src/components/MaterialRowCard.tsx
 * @description Cartão didático responsivo para edição de uma linha de material hospitalar.
 * Suporta recolher/expandir os detalhes ao clicar no início da linha (exibindo somente
 * número do item, badge de estado, seta indicativa e OBM quando recolhido).
 */
"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  Ambulance,
  ChevronDown,
  ChevronUp,
  FileText,
  MapPin,
  UserCheck,
} from "lucide-react";
import { STAGE_CONFIG, STAGE_STEPS } from "@/constants/categories";
import { validateMaterialRow } from "@/schemas/materialSchema";
import type { MaterialFieldKey, MaterialRow } from "@/types/material";
import { computeMaterialStage, isMaterialRowEmpty } from "@/utils/stage";
import { DateTimeFieldGroup } from "@/components/DateTimeFieldGroup";
import { RowActions } from "@/components/RowActions";

interface MaterialRowCardProps {
  row: MaterialRow;
  index: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onFieldChange: (field: MaterialFieldKey, value: string) => void;
  onFillStageNow: (stageKey: "retencao" | "liberacao" | "entrega") => void;
  onClearStageDateTime: (stageKey: "retencao" | "liberacao" | "entrega") => void;
  onClearFields: () => void;
  onRemoveRow: () => void;
}

export function MaterialRowCard({
  row,
  index,
  isCollapsed,
  onToggleCollapse,
  onFieldChange,
  onFillStageNow,
  onClearStageDateTime,
  onClearFields,
  onRemoveRow,
}: MaterialRowCardProps) {
  const stage = computeMaterialStage(row);
  const stageConfig = STAGE_CONFIG[stage];
  const isEmpty = isMaterialRowEmpty(row);
  const errors = useMemo(() => validateMaterialRow(row), [row]);
  const errorMessages = Object.values(errors).filter(Boolean);
  const hasErrors = errorMessages.length > 0;

  return (
    <article
      className={`rounded-2xl border border-l-[6px] p-4 shadow-xs transition sm:p-5 ${stageConfig.cardBorderClass} ${stageConfig.cardBgClass}`}
    >
      {/* Faixa horizontal clicável em toda a largura para recolher/expandir */}
      <div
        className={`flex flex-col gap-3 ${
          isCollapsed ? "" : "border-b border-slate-200/80 pb-3.5"
        }`}
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!isCollapsed}
          title={
            isCollapsed
              ? "Expandir informações do item"
              : "Recolher informações do item"
          }
          className="group -mx-1.5 -mt-1 flex w-[calc(100%+0.75rem)] items-center justify-between gap-3 rounded-xl px-1.5 py-1.5 text-left transition hover:bg-slate-900/[0.04]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-slate-900 px-2 text-xs font-bold text-white tabular-nums">
              #{index + 1}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${stageConfig.badgeClass}`}
            >
              <span
                className={`h-2 w-2 rounded-full ${stageConfig.dotClass}`}
                aria-hidden="true"
              />
              {stageConfig.label}
            </span>

            {hasErrors && (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800"
                title={errorMessages.join(" ")}
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Revisar datas/horas
              </span>
            )}
          </div>

          <span className="inline-flex shrink-0 items-center justify-center text-slate-500 transition group-hover:text-slate-900">
            {isCollapsed ? (
              <ChevronDown className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ChevronUp className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </span>
        </button>

        {/* Campo OBM sempre visível + ações quando expandido */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1 sm:max-w-xs">
            <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Ambulance className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
              OBM
            </label>
            <input
              type="text"
              value={row.obm}
              onChange={(e) => onFieldChange("obm", e.target.value)}
              placeholder="Ex: 1º BBM / UR-04"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
            />
            {!isCollapsed && errors.obm && (
              <p className="mt-1 text-xs font-medium text-rose-700">
                {errors.obm}
              </p>
            )}
          </div>

          {!isCollapsed && (
            <div className="flex items-center justify-end">
              <RowActions
                isEmpty={isEmpty}
                onClearFields={onClearFields}
                onRemoveRow={onRemoveRow}
              />
            </div>
          )}
        </div>
      </div>

      {/* Demais informações exibidas apenas quando a linha estiver expandida */}
      {!isCollapsed && (
        <>
          <div className="mt-3.5 grid grid-cols-1 gap-3 lg:grid-cols-3">
            {STAGE_STEPS.map((step) => (
              <DateTimeFieldGroup
                key={step.key}
                step={step}
                dateValue={row[step.dateField]}
                timeValue={row[step.timeField]}
                dateError={errors[step.dateField]}
                timeError={errors[step.timeField]}
                onFieldChange={onFieldChange}
                onFillNow={() => onFillStageNow(step.key)}
                onClearStage={() => onClearStageDateTime(step.key)}
              />
            ))}
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-4">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                Localização atual
              </label>
              <input
                type="text"
                value={row.localizacaoAtual}
                onChange={(e) =>
                  onFieldChange("localizacaoAtual", e.target.value)
                }
                placeholder="Ex: Sala vermelha, CME, corredor..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
              />
              {errors.localizacaoAtual && (
                <p className="mt-1 text-xs font-medium text-rose-700">
                  {errors.localizacaoAtual}
                </p>
              )}
            </div>

            <div className="md:col-span-4">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <UserCheck
                  className="h-3.5 w-3.5 text-slate-500"
                  aria-hidden="true"
                />
                Entregue ao
              </label>
              <input
                type="text"
                value={row.entregueAo}
                onChange={(e) => onFieldChange("entregueAo", e.target.value)}
                placeholder="Nome / graduação / equipe"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
              />
              {errors.entregueAo && (
                <p className="mt-1 text-xs font-medium text-rose-700">
                  {errors.entregueAo}
                </p>
              )}
            </div>

            <div className="md:col-span-4">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <FileText
                  className="h-3.5 w-3.5 text-slate-500"
                  aria-hidden="true"
                />
                Observações
              </label>
              <input
                type="text"
                value={row.observacoes}
                onChange={(e) => onFieldChange("observacoes", e.target.value)}
                placeholder="Detalhes do estado, falta de tirante, etc."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
              />
              {errors.observacoes && (
                <p className="mt-1 text-xs font-medium text-rose-700">
                  {errors.observacoes}
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </article>
  );
}
