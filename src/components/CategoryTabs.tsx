/**
 * @file src/components/CategoryTabs.tsx
 * @description Navegação em abas para as 4 categorias fixas (Macas, Pranchas,
 * Outros Materiais e Materiais Contaminados), exibindo contadores de ativos e retidos.
 */
"use client";

import type { ComponentType } from "react";
import { Bed, Biohazard, ClipboardList, Package } from "lucide-react";
import { MATERIAL_CATEGORIES } from "@/constants/categories";
import type { MaterialCategoryId } from "@/types/material";
import type { CategoryStageSummary } from "@/utils/stage";

const CATEGORY_ICONS: Record<
  MaterialCategoryId,
  ComponentType<{ className?: string }>
> = {
  macas: Bed,
  pranchas: ClipboardList,
  outros_materiais: Package,
  materiais_contaminados: Biohazard,
};

interface CategoryTabsProps {
  activeCategory: MaterialCategoryId;
  categoryCounts: Record<MaterialCategoryId, CategoryStageSummary>;
  onSelectCategory: (categoryId: MaterialCategoryId) => void;
}

export function CategoryTabs({
  activeCategory,
  categoryCounts,
  onSelectCategory,
}: CategoryTabsProps) {
  return (
    <nav
      aria-label="Categorias de materiais hospitalares"
      className="grid grid-cols-2 gap-2.5 lg:grid-cols-4"
    >
      {MATERIAL_CATEGORIES.map((category) => {
        const Icon = CATEGORY_ICONS[category.id];
        const summary = categoryCounts[category.id];
        const isActive = activeCategory === category.id;

        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelectCategory(category.id)}
            aria-pressed={isActive}
            className={`flex flex-col justify-between rounded-xl border-2 p-3.5 text-left transition ${
              isActive
                ? `${category.accentClasses} shadow-xs`
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="text-sm font-bold leading-tight sm:text-base">
                  {category.label}
                </span>
              </div>
              <span
                className={`inline-flex min-w-6 items-center justify-center rounded-full border px-2 py-0.5 text-xs font-bold tabular-nums ${category.badgeClasses}`}
                title="Itens preenchidos nesta categoria"
              >
                {summary.activeItems}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
              {summary.retido > 0 && (
                <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-amber-900">
                  {summary.retido} retido(s)
                </span>
              )}
              {summary.liberado > 0 && (
                <span className="rounded-md bg-sky-100 px-1.5 py-0.5 text-sky-900">
                  {summary.liberado} liberado(s)
                </span>
              )}
              {summary.entregue > 0 && (
                <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-emerald-900">
                  {summary.entregue} entregue(s)
                </span>
              )}
              {summary.activeItems === 0 && (
                <span className="text-slate-500">Sem registros ativos</span>
              )}
            </div>
          </button>
        );
      })}
    </nav>
  );
}
