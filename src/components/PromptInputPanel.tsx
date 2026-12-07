import { useRef } from 'react';
import { Loader2, RotateCcw, SendHorizontal } from 'lucide-react';
import { EXAMPLE_PROMPTS } from '../data/examples';

interface PromptInputPanelProps {
  promptText: string;
  onChangePrompt: (nextText: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  isLoading: boolean;
  validationError: string | null;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export function PromptInputPanel({
  promptText,
  onChangePrompt,
  onAnalyze,
  onClear,
  isLoading,
  validationError,
  textareaRef,
}: PromptInputPanelProps) {
  const localRef = useRef<HTMLTextAreaElement | null>(null);
  const inputRef = textareaRef ?? localRef;

  const handleSelectExample = (exampleText: string) => {
    onChangePrompt(exampleText);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isLoading) {
        onAnalyze();
      }
    }
  };

  return (
    <section
      aria-labelledby="prompt-input-heading"
      className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs"
    >
      <div className="flex items-center justify-between gap-4 mb-3">
        <label
          id="prompt-input-heading"
          htmlFor="prompt-textarea"
          className="text-lg sm:text-xl font-bold text-[#0B2545] tracking-tight"
        >
          Tulis atau tempel prompt Anda
        </label>
        {promptText.trim().length > 0 && (
          <button
            type="button"
            onClick={onClear}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B2545] transition-colors px-2 py-1 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2545] whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bersihkan</span>
          </button>
        )}
      </div>

      <textarea
        ref={inputRef}
        id="prompt-textarea"
        value={promptText}
        onChange={(e) => onChangePrompt(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={7}
        placeholder="Contoh: Ringkas catatan shift berikut menjadi tiga poin untuk briefing pagi..."
        aria-invalid={validationError ? 'true' : 'false'}
        aria-describedby={validationError ? 'prompt-validation-error' : 'prompt-input-hint'}
        className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-4 py-3.5 text-base sm:text-[17px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#0B2545] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2545]/15 transition-colors resize-y min-h-[176px]"
      />

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-500">
        <span id="prompt-input-hint">
          Tidak perlu menulis label T, C, atau R. Tekan Ctrl+Enter untuk analisis cepat.
        </span>
        <span className="font-mono-tabular shrink-0">{promptText.length} karakter</span>
      </div>

      {validationError && (
        <div
          id="prompt-validation-error"
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {validationError}
        </div>
      )}

      <div className="mt-5">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isLoading}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#0B2545] px-6 py-3 text-base font-semibold text-white hover:bg-[#143763] active:bg-[#081C36] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89211] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-[#FACC15]" aria-hidden="true" />
              <span>Menganalisis Prompt...</span>
            </>
          ) : (
            <>
              <SendHorizontal className="w-5 h-5 text-[#FACC15]" aria-hidden="true" />
              <span>Analisis Prompt</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-7 pt-5 border-t border-slate-200">
        <div className="flex items-baseline justify-between gap-3 mb-3">
          <h2 className="text-sm font-bold text-[#0B2545] tracking-tight">Coba Contoh</h2>
          <span className="text-xs text-slate-500">Klik untuk mengisi kolom prompt</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {EXAMPLE_PROMPTS.map((example) => {
            const isSelected = promptText.trim() === example.text;
            return (
              <button
                key={example.id}
                type="button"
                onClick={() => handleSelectExample(example.text)}
                disabled={isLoading}
                className={`text-left rounded-lg border px-3.5 py-2.5 min-h-[44px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2545] cursor-pointer disabled:opacity-60 ${
                  isSelected
                    ? 'border-[#C89211] bg-[#FFFBEB] text-[#0B2545]'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 hover:border-slate-300 text-slate-800'
                }`}
              >
                <div className="text-xs font-semibold text-[#92610A] mb-0.5 truncate">
                  {example.shortTitle}
                </div>
                <div className="text-sm text-slate-700 line-clamp-2 leading-snug">
                  “{example.text}”
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
