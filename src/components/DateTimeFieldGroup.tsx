/**
 * @file src/components/DateTimeFieldGroup.tsx
 * @description Bloco reutilizável (DRY) para entrada de Data e Hora de cada estágio
 * (Retenção, Liberação, Entrega), com ícones interativos para abrir o seletor nativo,
 * botão rápido "Agora" e exibição imediata de erros validados pelo Zod.
 */
"use client";

import { useRef } from "react";
import { Calendar, Clock, X, Zap } from "lucide-react";
import type { StageStepConfig } from "@/constants/categories";
import type { MaterialFieldKey } from "@/types/material";

interface DateTimeFieldGroupProps {
  step: StageStepConfig;
  dateValue: string;
  timeValue: string;
  dateError?: string;
  timeError?: string;
  onFieldChange: (field: MaterialFieldKey, value: string) => void;
  onFillNow: () => void;
  onClearStage: () => void;
}

/** Aciona `showPicker()` quando suportado pelo navegador para facilitar a seleção pelo ícone. */
function openNativePicker(input: HTMLInputElement | null): void {
  if (!input) {
    return;
  }
  input.focus();
  if (typeof input.showPicker === "function") {
    try {
      input.showPicker();
    } catch {
      // Alguns navegadores móveis já abrem o seletor apenas com o focus/click
    }
  }
}

export function DateTimeFieldGroup({
  step,
  dateValue,
  timeValue,
  dateError,
  timeError,
  onFieldChange,
  onFillNow,
  onClearStage,
}: DateTimeFieldGroupProps) {
  const dateInputRef = useRef<HTMLInputElement>(null);
  const timeInputRef = useRef<HTMLInputElement>(null);
  const hasAnyValue = dateValue.trim() !== "" || timeValue.trim() !== "";

  return (
    <div className={`rounded-xl border p-3 ${step.containerClass}`}>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${step.headerBadgeClass}`}
        >
          {step.title}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onFillNow}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300/80 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
            title={`Preencher data e hora atuais em ${step.title}`}
          >
            <Zap className="h-3 w-3 text-teal-600" aria-hidden="true" />
            Agora
          </button>

          {hasAnyValue && (
            <button
              type="button"
              onClick={onClearStage}
              className="inline-flex items-center rounded-md border border-slate-300/80 bg-white p-1 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
              title={`Limpar data e hora de ${step.title}`}
              aria-label={`Limpar data e hora de ${step.title}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-700">
            {step.dateLabel}
          </label>
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => openNativePicker(dateInputRef.current)}
              className="absolute left-2.5 text-slate-500 transition hover:text-teal-700"
              title="Abrir calendário"
              aria-label={`Abrir calendário para ${step.dateLabel}`}
            >
              <Calendar className="h-4 w-4" />
            </button>
            <input
              ref={dateInputRef}
              type="date"
              value={dateValue}
              onChange={(e) => onFieldChange(step.dateField, e.target.value)}
              className={`w-full rounded-lg border bg-white py-1.5 pr-2 pl-8 text-xs font-medium text-slate-900 focus:ring-2 focus:outline-none sm:text-sm ${
                dateError
                  ? "border-rose-500 ring-rose-500/20 focus:border-rose-600"
                  : "border-slate-300 focus:border-teal-500 focus:ring-teal-500/20"
              }`}
            />
          </div>
          {dateError && (
            <p className="mt-1 text-[11px] font-medium text-rose-700">
              {dateError}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-700">
            {step.timeLabel}
          </label>
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => openNativePicker(timeInputRef.current)}
              className="absolute left-2.5 text-slate-500 transition hover:text-teal-700"
              title="Abrir seletor de hora"
              aria-label={`Abrir seletor de hora para ${step.timeLabel}`}
            >
              <Clock className="h-4 w-4" />
            </button>
            <input
              ref={timeInputRef}
              type="time"
              value={timeValue}
              onChange={(e) => onFieldChange(step.timeField, e.target.value)}
              className={`w-full rounded-lg border bg-white py-1.5 pr-2 pl-8 text-xs font-medium text-slate-900 focus:ring-2 focus:outline-none sm:text-sm ${
                timeError
                  ? "border-rose-500 ring-rose-500/20 focus:border-rose-600"
                  : "border-slate-300 focus:border-teal-500 focus:ring-teal-500/20"
              }`}
            />
          </div>
          {timeError && (
            <p className="mt-1 text-[11px] font-medium text-rose-700">
              {timeError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
