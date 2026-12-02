/**
 * @file src/components/ChecklistApp.tsx
 * @description Orquestrador principal da SPA de controle de materiais hospitalares.
 * Conecta o estado local persistido no dispositivo com os painéis de resumo,
 * categorias, filtros, controle de recolhimento individual/em lote e modos responsivos.
 */
"use client";

import { useCallback, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { CATEGORY_BY_ID, STAGE_CONFIG } from "@/constants/categories";
import { useChecklistStore } from "@/hooks/useChecklistStore";
import type { ProcessStage } from "@/types/material";
import { CategoryTabs } from "@/components/CategoryTabs";
import { FilterBar } from "@/components/FilterBar";
import { Header } from "@/components/Header";
import { MaterialRowCard } from "@/components/MaterialRowCard";
import { MaterialTableView } from "@/components/MaterialTableView";
import { SummaryCards } from "@/components/SummaryCards";

const LEGEND_STAGES: ProcessStage[] = ["vazio", "retido", "liberado", "entregue"];

export function ChecklistApp() {
  const {
    store,
    isHydrated,
    storageError,
    lastSavedAt,
    activeCategory,
    setActiveCategory,
    stageFilter,
    setStageFilter,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    currentRows,
    filteredRows,
    categorySummary,
    globalSummary,
    categoryCounts,
    addRow,
    removeRow,
    removeEmptyRows,
    clearRowFields,
    updateField,
    fillStageWithNow,
    clearStageDateTime,
    importBackup,
    resetAllData,
  } = useChecklistStore();

  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  const toggleCollapseRow = useCallback((rowId: string) => {
    setCollapsedIds((prev) => ({
      ...prev,
      [rowId]: !prev[rowId],
    }));
  }, []);

  const allCollapsed = useMemo(
    () =>
      filteredRows.length > 0 &&
      filteredRows.every((row) => Boolean(collapsedIds[row.id])),
    [filteredRows, collapsedIds],
  );

  const toggleCollapseAll = useCallback(() => {
    const nextValue = !allCollapsed;
    setCollapsedIds((prev) => {
      const updated = { ...prev };
      for (const row of filteredRows) {
        updated[row.id] = nextValue;
      }
      return updated;
    });
  }, [allCollapsed, filteredRows]);

  const activeCategoryMeta = CATEGORY_BY_ID[activeCategory];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        store={store}
        isHydrated={isHydrated}
        lastSavedAt={lastSavedAt}
        storageError={storageError}
        onImportBackup={importBackup}
        onResetAll={resetAllData}
      />

      <main className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
        {/* Navegação entre as 4 categorias obrigatórias */}
        <CategoryTabs
          activeCategory={activeCategory}
          categoryCounts={categoryCounts}
          onSelectCategory={(catId) => {
            setActiveCategory(catId);
            setStageFilter("todos");
          }}
        />

        {/* Cards didáticos de resumo por estágio */}
        <SummaryCards
          categoryLabel={activeCategoryMeta.label}
          categorySummary={categorySummary}
          globalActiveItems={globalSummary.activeItems}
          activeFilter={stageFilter}
          onSelectFilter={setStageFilter}
        />

        {/* Legenda rápida de cores dos estágios */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
          <span className="font-bold text-slate-700">Legenda de cores:</span>
          {LEGEND_STAGES.map((stageId) => {
            const cfg = STAGE_CONFIG[stageId];
            return (
              <span key={stageId} className="inline-flex items-center gap-1.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${cfg.dotClass}`}
                  aria-hidden="true"
                />
                <strong className="text-slate-800">{cfg.label}:</strong>
                <span>{cfg.hint}</span>
              </span>
            );
          })}
        </div>

        {/* Filtros, busca e ações dinâmicas de linha */}
        <FilterBar
          categoryLabel={activeCategoryMeta.label}
          categoryDescription={activeCategoryMeta.description}
          searchQuery={searchQuery}
          stageFilter={stageFilter}
          viewMode={viewMode}
          emptyRowsCount={categorySummary.vazio}
          hasVisibleRows={filteredRows.length > 0}
          allCollapsed={allCollapsed}
          onSearchChange={setSearchQuery}
          onStageFilterChange={setStageFilter}
          onViewModeChange={setViewMode}
          onToggleCollapseAll={toggleCollapseAll}
          onAddRow={() => addRow(activeCategory)}
          onRemoveEmptyRows={() => removeEmptyRows(activeCategory)}
        />

        {/* Lista de linhas (Cartões responsivos ou Tabela no desktop) */}
        {currentRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white px-4 py-12 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Nenhuma linha cadastrada em {activeCategoryMeta.label}.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Clique no botão abaixo para adicionar uma nova linha sob demanda.
            </p>
            <button
              type="button"
              onClick={() => addRow(activeCategory)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Adicionar primeira linha
            </button>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Nenhum item encontrado com os filtros aplicados.
            </p>
            <button
              type="button"
              onClick={() => {
                setStageFilter("todos");
                setSearchQuery("");
              }}
              className="mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <>
            {/* No mobile sempre exibe cartões para evitar rolagem horizontal difícil; no desktop respeita viewMode */}
            <div className={viewMode === "table" ? "space-y-4 md:hidden" : "space-y-4"}>
              {filteredRows.map((row, index) => (
                <MaterialRowCard
                  key={row.id}
                  row={row}
                  index={index}
                  isCollapsed={Boolean(collapsedIds[row.id])}
                  onToggleCollapse={() => toggleCollapseRow(row.id)}
                  onFieldChange={(field, value) =>
                    updateField(activeCategory, row.id, field, value)
                  }
                  onFillStageNow={(stageKey) =>
                    fillStageWithNow(activeCategory, row.id, stageKey)
                  }
                  onClearStageDateTime={(stageKey) =>
                    clearStageDateTime(activeCategory, row.id, stageKey)
                  }
                  onClearFields={() => clearRowFields(activeCategory, row.id)}
                  onRemoveRow={() => removeRow(activeCategory, row.id)}
                />
              ))}
            </div>

            {viewMode === "table" && (
              <div className="hidden md:block">
                <MaterialTableView
                  rows={filteredRows}
                  collapsedIds={collapsedIds}
                  onToggleCollapse={toggleCollapseRow}
                  onFieldChange={(rowId, field, value) =>
                    updateField(activeCategory, rowId, field, value)
                  }
                  onFillStageNow={(rowId, stageKey) =>
                    fillStageWithNow(activeCategory, rowId, stageKey)
                  }
                  onClearFields={(rowId) => clearRowFields(activeCategory, rowId)}
                  onRemoveRow={(rowId) => removeRow(activeCategory, rowId)}
                />
              </div>
            )}

            {/* Botão inferior conveniente para adicionar novas linhas após rolar */}
            <div className="flex justify-center pt-1 pb-6">
              <button
                type="button"
                onClick={() => addRow(activeCategory)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-teal-400 bg-teal-50/50 px-5 py-3 text-sm font-bold text-teal-800 transition hover:border-teal-500 hover:bg-teal-50 sm:w-auto"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Adicionar nova linha em {activeCategoryMeta.label}
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
