/**
 * @file src/components/SummaryCards.tsx
 * @description Painel didático com os contadores por estágio da categoria ativa
 * (e totais gerais), funcionando também como filtro rápido de um clique.
 */
"use client";

import { STAGE_CONFIG } from "@/constants/categories";
import type { ProcessStage, StageFilter } from "@/types/material";
import type { CategoryStageSummary } from "@/utils/stage";

interface SummaryCardsProps {
  categoryLabel: string;
  categorySummary: CategoryStageSummary;
  globalActiveItems: number;
  activeFilter: StageFilter;
  onSelectFilter: (filter: StageFilter) => void;
}

interface SummaryCardItem {
  key: StageFilter;
  title: string;
  subtitle: string;
  count: number;
  dotClass: string;
  containerClass: string;
  activeRingClass: string;
}

export function SummaryCards({
  categoryLabel,
  categorySummary,
  globalActiveItems,
  activeFilter,
  onSelectFilter,
}: SummaryCardsProps) {
  const stageKeys: ProcessStage[] = ["retido", "liberado", "entregue"];

  const items: SummaryCardItem[] = [
    {
      key: "todos",
      title: `Em ${categoryLabel}`,
      subtitle: `${globalActiveItems} item(ns) ativos no total geral`,
      count: categorySummary.activeItems,
      dotClass: "bg-teal-600",
      containerClass: "border-slate-200 bg-white",
      activeRingClass: "ring-2 ring-teal-500 bg-teal-50/40",
    },
    ...stageKeys.map((stageId) => {
      const cfg = STAGE_CONFIG[stageId];
      return {
        key: stageId,
        title: cfg.label,
        subtitle: cfg.hint,
        count: categorySummary[stageId],
        dotClass: cfg.dotClass,
        containerClass: "border-slate-200 bg-white",
        activeRingClass: cfg.summaryActiveClass,
      };
    }),
  ];

  return (
    <section
      aria-label="Resumo por estágio de processo"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      {items.map((item) => {
        const isSelected = activeFilter === item.key;
        const nextFilter: StageFilter =
          isSelected && item.key !== "todos" ? "todos" : item.key;

        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelectFilter(nextFilter)}
            className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition hover:shadow-sm ${
              isSelected ? item.activeRingClass : item.containerClass
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${item.dotClass}`}
                  aria-hidden="true"
                />
                {item.title}
              </span>
              <span className="text-2xl font-bold text-slate-900 tabular-nums">
                {item.count}
              </span>
            </div>
            <p className="mt-1.5 line-clamp-1 text-xs text-slate-500">
              {item.subtitle}
            </p>
          </button>
        );
      })}
    </section>
  );
}
