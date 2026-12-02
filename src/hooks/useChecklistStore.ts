/**
 * @file src/hooks/useChecklistStore.ts
 * @description Hook principal da SPA usando `useSyncExternalStore` (padrão React 19)
 * para sincronizar o estado das 4 categorias com o `localStorage` sem erros de hidratação SSR
 * nem `setState` em `useEffect`.
 */
"use client";

import {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { EMPTY_MATERIAL_FIELDS, STAGE_STEPS } from "@/constants/categories";
import type {
  ChecklistStoreData,
  MaterialCategoryId,
  MaterialFieldKey,
  MaterialRow,
  StageFilter,
  ViewMode,
} from "@/types/material";
import {
  computeMaterialStage,
  createEmptyMaterialRow,
  getCurrentLocalDate,
  getCurrentLocalTime,
  isMaterialRowEmpty,
  matchesSearchQuery,
  summarizeRows,
} from "@/utils/stage";
import {
  CHECKLIST_STORAGE_KEY,
  createInitialChecklistStore,
  loadChecklistFromStorage,
  parseImportedChecklistJson,
  saveChecklistToStorage,
} from "@/utils/storage";

/** Snapshot imutável estável utilizado durante SSR e antes da hidratação no cliente. */
const SERVER_SNAPSHOT: ChecklistStoreData = createInitialChecklistStore();

let clientSnapshot: ChecklistStoreData | null = null;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

function getClientSnapshot(): ChecklistStoreData {
  if (clientSnapshot === null) {
    clientSnapshot = loadChecklistFromStorage();
  }
  return clientSnapshot;
}

function getServerSnapshot(): ChecklistStoreData {
  return SERVER_SNAPSHOT;
}

function subscribeChecklistStore(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorageEvent = (event: StorageEvent) => {
    if (event.key === CHECKLIST_STORAGE_KEY) {
      clientSnapshot = loadChecklistFromStorage();
      notifyListeners();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorageEvent);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorageEvent);
    }
  };
}

const noopSubscribe = () => () => {};

export function useChecklistStore() {
  const store = useSyncExternalStore(
    subscribeChecklistStore,
    getClientSnapshot,
    getServerSnapshot,
  );
  const isHydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const [storageError, setStorageError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] =
    useState<MaterialCategoryId>("macas");
  const [stageFilter, setStageFilter] = useState<StageFilter>("todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("cards");

  /** Atualiza o snapshot em memória, persiste no `localStorage` e notifica os assinantes. */
  const commitStore = useCallback(
    (updater: (prev: ChecklistStoreData) => ChecklistStoreData) => {
      const current = getClientSnapshot();
      const next = updater(current);
      clientSnapshot = next;

      const saved = saveChecklistToStorage(next);
      if (saved) {
        setStorageError(null);
        setLastSavedAt(getCurrentLocalTime());
      } else {
        setStorageError(
          "Não foi possível salvar no armazenamento local do navegador.",
        );
      }

      notifyListeners();
    },
    [],
  );

  const updateCategoryRows = useCallback(
    (
      categoryId: MaterialCategoryId,
      updater: (rows: MaterialRow[]) => MaterialRow[],
    ) => {
      commitStore((prev) => ({
        ...prev,
        [categoryId]: updater(prev[categoryId]),
      }));
    },
    [commitStore],
  );

  /** Adiciona uma nova linha vazia ao final da categoria selecionada. */
  const addRow = useCallback(
    (categoryId: MaterialCategoryId) => {
      updateCategoryRows(categoryId, (rows) => [
        ...rows,
        createEmptyMaterialRow(),
      ]);
    },
    [updateCategoryRows],
  );

  /** Remove uma linha específica da categoria. */
  const removeRow = useCallback(
    (categoryId: MaterialCategoryId, rowId: string) => {
      updateCategoryRows(categoryId, (rows) =>
        rows.filter((row) => row.id !== rowId),
      );
    },
    [updateCategoryRows],
  );

  /** Remove todas as linhas vazias da categoria. */
  const removeEmptyRows = useCallback(
    (categoryId: MaterialCategoryId) => {
      updateCategoryRows(categoryId, (rows) =>
        rows.filter((row) => !isMaterialRowEmpty(row)),
      );
    },
    [updateCategoryRows],
  );

  /** Limpa os 10 campos de uma linha para deixá-la vazia novamente. */
  const clearRowFields = useCallback(
    (categoryId: MaterialCategoryId, rowId: string) => {
      const nowIso = new Date().toISOString();
      updateCategoryRows(categoryId, (rows) =>
        rows.map((row) =>
          row.id === rowId
            ? { ...row, ...EMPTY_MATERIAL_FIELDS, updatedAt: nowIso }
            : row,
        ),
      );
    },
    [updateCategoryRows],
  );

  /** Atualiza um campo individual de uma linha específica. */
  const updateField = useCallback(
    (
      categoryId: MaterialCategoryId,
      rowId: string,
      field: MaterialFieldKey,
      value: string,
    ) => {
      const nowIso = new Date().toISOString();
      updateCategoryRows(categoryId, (rows) =>
        rows.map((row) =>
          row.id === rowId
            ? { ...row, [field]: value, updatedAt: nowIso }
            : row,
        ),
      );
    },
    [updateCategoryRows],
  );

  /**
   * Preenche data e hora atuais do dispositivo para um estágio (retenção, liberação ou entrega)
   * em um único clique.
   */
  const fillStageWithNow = useCallback(
    (
      categoryId: MaterialCategoryId,
      rowId: string,
      stageKey: "retencao" | "liberacao" | "entrega",
    ) => {
      const step = STAGE_STEPS.find((item) => item.key === stageKey);
      if (!step) {
        return;
      }

      const nowDate = getCurrentLocalDate();
      const nowTime = getCurrentLocalTime();
      const nowIso = new Date().toISOString();

      updateCategoryRows(categoryId, (rows) =>
        rows.map((row) =>
          row.id === rowId
            ? {
                ...row,
                [step.dateField]: nowDate,
                [step.timeField]: nowTime,
                updatedAt: nowIso,
              }
            : row,
        ),
      );
    },
    [updateCategoryRows],
  );

  /** Limpa apenas a data e hora de um estágio específico da linha. */
  const clearStageDateTime = useCallback(
    (
      categoryId: MaterialCategoryId,
      rowId: string,
      stageKey: "retencao" | "liberacao" | "entrega",
    ) => {
      const step = STAGE_STEPS.find((item) => item.key === stageKey);
      if (!step) {
        return;
      }

      const nowIso = new Date().toISOString();
      updateCategoryRows(categoryId, (rows) =>
        rows.map((row) =>
          row.id === rowId
            ? {
                ...row,
                [step.dateField]: "",
                [step.timeField]: "",
                updatedAt: nowIso,
              }
            : row,
        ),
      );
    },
    [updateCategoryRows],
  );

  /** Importa um backup JSON validado pelo Zod substituindo o estado local. */
  const importBackup = useCallback(
    (rawJson: string) => {
      const result = parseImportedChecklistJson(rawJson);
      if (result.ok) {
        commitStore(() => result.data);
      }
      return result;
    },
    [commitStore],
  );

  /** Restaura o checklist completo para o estado inicial limpo. */
  const resetAllData = useCallback(() => {
    commitStore(() => createInitialChecklistStore());
  }, [commitStore]);

  const currentRows = store[activeCategory];

  const categorySummary = useMemo(
    () => summarizeRows(currentRows),
    [currentRows],
  );

  const globalSummary = useMemo(() => {
    const allRows = [
      ...store.macas,
      ...store.pranchas,
      ...store.outros_materiais,
      ...store.materiais_contaminados,
    ];
    return summarizeRows(allRows);
  }, [store]);

  const categoryCounts = useMemo(
    () => ({
      macas: summarizeRows(store.macas),
      pranchas: summarizeRows(store.pranchas),
      outros_materiais: summarizeRows(store.outros_materiais),
      materiais_contaminados: summarizeRows(store.materiais_contaminados),
    }),
    [store],
  );

  const filteredRows = useMemo(() => {
    return currentRows.filter((row) => {
      const stage = computeMaterialStage(row);
      const passesStage = stageFilter === "todos" || stage === stageFilter;
      const passesSearch = matchesSearchQuery(row, searchQuery);
      return passesStage && passesSearch;
    });
  }, [currentRows, stageFilter, searchQuery]);

  return {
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
  };
}
