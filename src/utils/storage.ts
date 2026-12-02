/**
 * @file src/utils/storage.ts
 * @description Camada de persistência local no navegador (`localStorage`) e utilitários
 * de exportação/importação de backup JSON validados pelo Zod.
 */
import { checklistStoreSchema } from "@/schemas/materialSchema";
import type { ChecklistStoreData } from "@/types/material";
import { createEmptyMaterialRow } from "@/utils/stage";

export const CHECKLIST_STORAGE_KEY = "checklist_hospitais_spa_v1";

/** Cria o estado inicial com as 4 categorias e 1 linha pronta para preenchimento em cada. */
export function createInitialChecklistStore(): ChecklistStoreData {
  return {
    macas: [createEmptyMaterialRow()],
    pranchas: [createEmptyMaterialRow()],
    outros_materiais: [createEmptyMaterialRow()],
    materiais_contaminados: [createEmptyMaterialRow()],
  };
}

/**
 * Carrega os dados salvos no `localStorage` do dispositivo.
 * Em caso de dados ausentes ou inválidos, retorna a estrutura inicial segura.
 */
export function loadChecklistFromStorage(): ChecklistStoreData {
  if (typeof window === "undefined") {
    return createInitialChecklistStore();
  }

  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) {
      return createInitialChecklistStore();
    }

    const parsedJson: unknown = JSON.parse(raw);
    const validated = checklistStoreSchema.safeParse(parsedJson);
    if (!validated.success) {
      return createInitialChecklistStore();
    }

    return validated.data;
  } catch {
    return createInitialChecklistStore();
  }
}

/**
 * Salva o estado completo das 4 categorias no `localStorage` do dispositivo.
 * Retorna `true` se salvo com sucesso ou `false` se o navegador bloquear o armazenamento.
 */
export function saveChecklistToStorage(data: ChecklistStoreData): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/** Valida um texto JSON importado pelo usuário utilizando o schema Zod do checklist. */
export function parseImportedChecklistJson(
  rawText: string,
): { ok: true; data: ChecklistStoreData } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(rawText);
    const result = checklistStoreSchema.safeParse(parsed);
    if (!result.success) {
      return {
        ok: false,
        error: "O arquivo JSON não corresponde à estrutura esperada do checklist.",
      };
    }
    return { ok: true, data: result.data };
  } catch {
    return {
      ok: false,
      error: "Não foi possível ler o arquivo. Verifique se é um JSON válido.",
    };
  }
}

/** Dispara o download de um arquivo `.json` com os registros salvos no dispositivo. */
export function triggerJsonBackupDownload(data: ChecklistStoreData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `checklist-materiais-${dateStamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
