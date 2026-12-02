/**
 * @file src/components/RowActions.tsx
 * @description Botões reutilizáveis (DRY) para limpar ou remover uma linha.
 * Linhas vazias são removidas imediatamente com 1 clique; linhas preenchidas
 * exibem confirmação inline para evitar perda acidental de registros.
 */
"use client";

import { useState } from "react";
import { Eraser, Trash } from "lucide-react";

interface RowActionsProps {
  isEmpty: boolean;
  compact?: boolean;
  onClearFields: () => void;
  onRemoveRow: () => void;
}

export function RowActions({
  isEmpty,
  compact = false,
  onClearFields,
  onRemoveRow,
}: RowActionsProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (confirmingDelete && !isEmpty) {
    return (
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs">
        <span className="font-semibold text-rose-800">
          Linha preenchida:
        </span>
        <button
          type="button"
          onClick={() => {
            onClearFields();
            setConfirmingDelete(false);
          }}
          className="rounded bg-white px-2 py-0.5 font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
        >
          Só limpar
        </button>
        <button
          type="button"
          onClick={() => {
            onRemoveRow();
            setConfirmingDelete(false);
          }}
          className="rounded bg-rose-600 px-2 py-0.5 font-semibold text-white hover:bg-rose-700"
        >
          Excluir
        </button>
        <button
          type="button"
          onClick={() => setConfirmingDelete(false)}
          className="px-1.5 py-0.5 font-medium text-slate-600 hover:text-slate-900"
        >
          Cancelar
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      {!isEmpty && (
        <button
          type="button"
          onClick={onClearFields}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          title="Esvaziar todos os campos desta linha"
        >
          <Eraser className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          {!compact && <span>Limpar</span>}
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          if (isEmpty) {
            onRemoveRow();
          } else {
            setConfirmingDelete(true);
          }
        }}
        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
          isEmpty
            ? "border-slate-300 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
            : "border-slate-200 bg-white/80 text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
        }`}
        title={
          isEmpty
            ? "Remover linha vazia"
            : "Remover linha (pedirá confirmação pois possui dados)"
        }
        aria-label={isEmpty ? "Remover linha vazia" : "Remover linha"}
      >
        <Trash className="h-3.5 w-3.5" aria-hidden="true" />
        {!compact && <span>{isEmpty ? "Remover vazia" : "Remover"}</span>}
      </button>
    </div>
  );
}
