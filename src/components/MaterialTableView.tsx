/**
 * @file src/components/MaterialTableView.tsx
 * @description Visualização tabular compacta para telas desktop (`md+`) contendo
 * todos os 10 campos, suporte a recolher/expandir cada linha deixando exposto apenas
 * número, estágio, seta e OBM, além de validação Zod inline.
 */
"use client";

import { AlertTriangle, ChevronDown, ChevronUp, Zap } from "lucide-react";
import { STAGE_CONFIG, STAGE_STEPS } from "@/constants/categories";
import { validateMaterialRow } from "@/schemas/materialSchema";
import type { MaterialFieldKey, MaterialRow } from "@/types/material";
import { computeMaterialStage, isMaterialRowEmpty } from "@/utils/stage";
import { RowActions } from "@/components/RowActions";

interface MaterialTableViewProps {
  rows: MaterialRow[];
  collapsedIds: Record<string, boolean>;
  onToggleCollapse: (rowId: string) => void;
  onFieldChange: (rowId: string, field: MaterialFieldKey, value: string) => void;
  onFillStageNow: (
    rowId: string,
    stageKey: "retencao" | "liberacao" | "entrega",
  ) => void;
  onClearFields: (rowId: string) => void;
  onRemoveRow: (rowId: string) => void;
}

export function MaterialTableView({
  rows,
  collapsedIds,
  onToggleCollapse,
  onFieldChange,
  onFillStageNow,
  onClearFields,
  onRemoveRow,
}: MaterialTableViewProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
      <table className="min-w-[1160px] w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-100/80 text-[11px] font-bold tracking-wide text-slate-700 uppercase">
            <th className="px-3 py-3">Estágio</th>
            <th className="px-3 py-3">OBM</th>
            <th className="bg-amber-50/70 px-3 py-3 text-amber-900">
              1. Retenção (Data / Hora)
            </th>
            <th className="bg-sky-50/70 px-3 py-3 text-sky-900">
              2. Liberação (Data / Hora)
            </th>
            <th className="bg-emerald-50/70 px-3 py-3 text-emerald-900">
              3. Entrega (Data / Hora)
            </th>
            <th className="px-3 py-3">Localização atual</th>
            <th className="px-3 py-3">Entregue ao</th>
            <th className="px-3 py-3">Observações</th>
            <th className="px-3 py-3 text-right">Ações</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200">
          {rows.map((row, index) => {
            const stage = computeMaterialStage(row);
            const stageCfg = STAGE_CONFIG[stage];
            const isEmpty = isMaterialRowEmpty(row);
            const isCollapsed = Boolean(collapsedIds[row.id]);
            const errors = validateMaterialRow(row);
            const hasErrors = Object.keys(errors).length > 0;

            return (
              <tr key={row.id} className={`align-top ${stageCfg.cardBgClass}`}>
                <td className="px-3 py-2.5 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onToggleCollapse(row.id)}
                    aria-expanded={!isCollapsed}
                    title={
                      isCollapsed
                        ? "Expandir detalhes da linha"
                        : "Recolher detalhes da linha"
                    }
                    className="group flex flex-col items-start gap-1 rounded-lg p-1 text-left transition hover:bg-slate-900/5"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-700">
                        #{index + 1}
                      </span>
                      <span className="inline-flex items-center justify-center text-slate-500 transition group-hover:text-slate-900">
                        {isCollapsed ? (
                          <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
                        ) : (
                          <ChevronUp className="h-4 w-4" strokeWidth={1.75} />
                        )}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${stageCfg.badgeClass}`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${stageCfg.dotClass}`}
                      />
                      {stageCfg.label}
                    </span>
                    {hasErrors && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700">
                        <AlertTriangle className="h-3 w-3" />
                        Erro data/hora
                      </span>
                    )}
                  </button>
                </td>

                <td className="px-2.5 py-2.5">
                  <input
                    type="text"
                    value={row.obm}
                    onChange={(e) => onFieldChange(row.id, "obm", e.target.value)}
                    placeholder="OBM"
                    className="w-32 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </td>

                {isCollapsed ? (
                  <td
                    colSpan={7}
                    className="px-3 py-3 text-xs text-slate-500 italic"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleCollapse(row.id)}
                      className="flex w-full items-center justify-between gap-2 text-left font-medium text-slate-500 transition hover:text-slate-900"
                    >
                      <span>Detalhes recolhidos — clique para expandir</span>
                      <ChevronDown className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    </button>
                  </td>
                ) : (
                  <>
                    {STAGE_STEPS.map((step) => {
                      const dateError = errors[step.dateField];
                      const timeError = errors[step.timeField];
                      return (
                        <td key={step.key} className="px-2.5 py-2.5">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1">
                              <input
                                type="date"
                                value={row[step.dateField]}
                                onChange={(e) =>
                                  onFieldChange(
                                    row.id,
                                    step.dateField,
                                    e.target.value,
                                  )
                                }
                                aria-label={step.dateLabel}
                                className={`w-[126px] rounded-md border bg-white px-1.5 py-1 text-xs text-slate-900 focus:outline-none ${
                                  dateError
                                    ? "border-rose-500"
                                    : "border-slate-300 focus:border-teal-500"
                                }`}
                              />
                              <input
                                type="time"
                                value={row[step.timeField]}
                                onChange={(e) =>
                                  onFieldChange(
                                    row.id,
                                    step.timeField,
                                    e.target.value,
                                  )
                                }
                                aria-label={step.timeLabel}
                                className={`w-[86px] rounded-md border bg-white px-1.5 py-1 text-xs text-slate-900 focus:outline-none ${
                                  timeError
                                    ? "border-rose-500"
                                    : "border-slate-300 focus:border-teal-500"
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => onFillStageNow(row.id, step.key)}
                                className="rounded-md border border-slate-300 bg-white p-1 text-teal-700 hover:bg-slate-50"
                                title={`Preencher ${step.title} com agora`}
                                aria-label={`Preencher ${step.title} com data e hora atuais`}
                              >
                                <Zap className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            {(dateError || timeError) && (
                              <span className="max-w-[230px] text-[10px] font-medium text-rose-700">
                                {dateError || timeError}
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}

                    <td className="px-2.5 py-2.5">
                      <input
                        type="text"
                        value={row.localizacaoAtual}
                        onChange={(e) =>
                          onFieldChange(
                            row.id,
                            "localizacaoAtual",
                            e.target.value,
                          )
                        }
                        placeholder="Localização"
                        className="w-36 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-none"
                      />
                    </td>

                    <td className="px-2.5 py-2.5">
                      <input
                        type="text"
                        value={row.entregueAo}
                        onChange={(e) =>
                          onFieldChange(row.id, "entregueAo", e.target.value)
                        }
                        placeholder="Entregue ao"
                        className="w-32 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-none"
                      />
                    </td>

                    <td className="px-2.5 py-2.5">
                      <input
                        type="text"
                        value={row.observacoes}
                        onChange={(e) =>
                          onFieldChange(row.id, "observacoes", e.target.value)
                        }
                        placeholder="Observações"
                        className="w-44 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-teal-500 focus:outline-none"
                      />
                    </td>

                    <td className="px-3 py-2.5 text-right">
                      <div className="flex justify-end">
                        <RowActions
                          isEmpty={isEmpty}
                          compact
                          onClearFields={() => onClearFields(row.id)}
                          onRemoveRow={() => onRemoveRow(row.id)}
                        />
                      </div>
                    </td>
                  </>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
