/**
 * @file src/components/FilterBar.tsx
 * @description Barra de busca textual, filtro por estágio, controle para recolher/expandir
 * toda a lista, alternador de visualização (Cartões / Tabela no desktop) e botões de linha.
 */
"use client";

import {
  ChevronsDownUp,
  ChevronsUpDown,
  Eraser,
  LayoutGrid,
  Plus,
  Search,
  Table2,
  X,
} from "lucide-react";
import { STAGE_CONFIG } from "@/constants/categories";
import type { StageFilter, ViewMode } from "@/types/material";

interface FilterBarProps {
  categoryLabel: string;
  categoryDescription: string;
  searchQuery: string;
  stageFilter: StageFilter;
  viewMode: ViewMode;
  emptyRowsCount: number;
  hasVisibleRows: boolean;
  allCollapsed: boolean;
  onSearchChange: (value: string) => void;
  onStageFilterChange: (filter: StageFilter) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onToggleCollapseAll: () => void;
  onAddRow: () => void;
  onRemoveEmptyRows: () => void;
}

const FILTER_OPTIONS: { value: StageFilter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "retido", label: STAGE_CONFIG.retido.label },
  { value: "liberado", label: STAGE_CONFIG.liberado.label },
  { value: "entregue", label: STAGE_CONFIG.entregue.label },
  { value: "vazio", label: "Linhas vazias" },
];

export function FilterBar({
  categoryLabel,
  categoryDescription,
  searchQuery,
  stageFilter,
  viewMode,
  emptyRowsCount,
  hasVisibleRows,
  allCollapsed,
  onSearchChange,
  onStageFilterChange,
  onViewModeChange,
  onToggleCollapseAll,
  onAddRow,
  onRemoveEmptyRows,
}: FilterBarProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            {categoryLabel}
          </h2>
          <p className="text-xs text-slate-600 sm:text-sm">
            {categoryDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasVisibleRows && (
            <button
              type="button"
              onClick={onToggleCollapseAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              title={
                allCollapsed
                  ? "Expandir todos os itens listados"
                  : "Recolher todos os itens deixando apenas número, estado e OBM"
              }
            >
              {allCollapsed ? (
                <>
                  <ChevronsUpDown
                    className="h-4 w-4 text-slate-500"
                    aria-hidden="true"
                  />
                  Expandir lista
                </>
              ) : (
                <>
                  <ChevronsDownUp
                    className="h-4 w-4 text-slate-500"
                    aria-hidden="true"
                  />
                  Recolher lista
                </>
              )}
            </button>
          )}

          {emptyRowsCount > 0 && (
            <button
              type="button"
              onClick={onRemoveEmptyRows}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              title="Remove todas as linhas que estão completamente vazias nesta categoria"
            >
              <Eraser className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Remover vazias ({emptyRowsCount})
            </button>
          )}

          <button
            type="button"
            onClick={onAddRow}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700 sm:flex-initial"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Adicionar linha
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por OBM, localização, entregue ao ou observação..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50/60 py-2 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
              aria-label="Limpar busca"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
            role="group"
            aria-label="Filtrar por estágio"
          >
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onStageFilterChange(option.value)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  stageFilter === option.value
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div
            className="hidden items-center gap-1 rounded-lg bg-slate-100 p-1 md:flex"
            role="group"
            aria-label="Modo de exibição"
          >
            <button
              type="button"
              onClick={() => onViewModeChange("cards")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                viewMode === "cards"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Cartões
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("table")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                viewMode === "table"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              Tabela
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
