/**
 * @file src/components/Header.tsx
 * @description Cabeçalho principal da SPA com identificação do sistema hospitalar,
 * indicador de salvamento automático no dispositivo e ações de backup (exportar/importar/resetar).
 */
"use client";

import { useRef, useState } from "react";
import {
  Ambulance,
  CircleCheck,
  Download,
  HardDrive,
  RotateCcw,
  Upload,
} from "lucide-react";
import type { ChecklistStoreData } from "@/types/material";
import { triggerJsonBackupDownload } from "@/utils/storage";

interface HeaderProps {
  store: ChecklistStoreData;
  isHydrated: boolean;
  lastSavedAt: string | null;
  storageError: string | null;
  onImportBackup: (rawJson: string) => { ok: true } | { ok: false; error: string };
  onResetAll: () => void;
}

export function Header({
  store,
  isHydrated,
  lastSavedAt,
  storageError,
  onImportBackup,
  onResetAll,
}: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const content = await file.text();
      const result = onImportBackup(content);
      if (result.ok) {
        setFeedback({
          type: "success",
          text: "Backup importado e validado com sucesso.",
        });
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Falha ao ler o arquivo selecionado.",
      });
    } finally {
      event.target.value = "";
    }
  };

  return (
    <header className="border-b border-slate-200 bg-white shadow-xs">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
            <Ambulance className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              Controle de Materiais Hospitalares
            </h1>
            <p className="text-xs text-slate-600 sm:text-sm">
              Acompanhamento de retenção, liberação e devolução por OBM — salvo
              diretamente neste dispositivo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
            title="Os dados ficam salvos apenas no localStorage do navegador"
          >
            {storageError ? (
              <span className="text-rose-700">{storageError}</span>
            ) : isHydrated ? (
              <>
                <CircleCheck
                  className="h-3.5 w-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                <span>
                  Salvo no navegador{lastSavedAt ? ` às ${lastSavedAt}` : ""}
                </span>
              </>
            ) : (
              <>
                <HardDrive
                  className="h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
                <span>Carregando dispositivo...</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => triggerJsonBackupDownload(store)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Exportar JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Importar JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Importar arquivo JSON de backup"
          />

          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs">
              <span className="font-medium text-rose-800">Zerar tudo?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  setFeedback({
                    type: "success",
                    text: "Checklist reiniciado neste dispositivo.",
                  });
                }}
                className="rounded bg-rose-600 px-2 py-0.5 font-semibold text-white hover:bg-rose-700"
              >
                Sim
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded border border-slate-300 bg-white px-2 py-0.5 font-medium text-slate-700 hover:bg-slate-50"
              >
                Não
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              title="Apagar todos os registros salvos neste navegador"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Limpar tudo
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`border-t px-4 py-2 text-center text-xs font-medium sm:px-6 ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-3 underline"
          >
            Fechar
          </button>
        </div>
      )}
    </header>
  );
}
