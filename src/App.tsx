import { useMemo, useRef, useState } from 'react';
import { PromptInputPanel } from './components/PromptInputPanel';
import { AnalysisResultPanel } from './components/AnalysisResultPanel';
import type { AnalysisResult } from './types/prompt';
import { buildComparisonSummary } from './utils/comparison';

export default function App() {
  const [promptText, setPromptText] = useState('');
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [previousResult, setPreviousResult] = useState<AnalysisResult | null>(null);
  const [isDirtySinceAnalysis, setIsDirtySinceAnalysis] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleChangePrompt = (nextText: string) => {
    setPromptText(nextText);
    if (validationError && nextText.trim()) {
      setValidationError(null);
    }
    if (apiError) {
      setApiError(null);
    }
    if (currentResult) {
      setIsDirtySinceAnalysis(nextText.trim() !== currentResult.promptText.trim());
    }
  };

  const handleClear = () => {
    setPromptText('');
    setCurrentResult(null);
    setPreviousResult(null);
    setIsDirtySinceAnalysis(false);
    setValidationError(null);
    setApiError(null);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleAnalyze = async () => {
    const trimmed = promptText.trim();
    if (!trimmed) {
      setValidationError('Tulis atau tempel prompt terlebih dahulu sebelum menganalisis.');
      setApiError(null);
      setCurrentResult(null);
      setPreviousResult(null);
      setIsDirtySinceAnalysis(false);
      textareaRef.current?.focus();
      return;
    }

    setValidationError(null);
    setApiError(null);
    setIsLoading(true);

    try {
      const attemptAnalyze = async () => {
        const response = await fetch('/api/analyze-prompt', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prompt: trimmed }),
        });

        const rawText = await response.text();
        let payload: (AnalysisResult & { error?: string }) | null = null;
        try {
          payload = JSON.parse(rawText) as AnalysisResult & { error?: string };
        } catch {
          payload = null;
        }

        return { response, payload };
      };

      let { response, payload } = await attemptAnalyze();

      // Retry once if upstream proxy/server returned a transient non-JSON or 404/503 response
      if (!payload || response.status === 404 || response.status === 503) {
        await new Promise((resolve) => window.setTimeout(resolve, 900));
        ({ response, payload } = await attemptAnalyze());
      }

      if (!payload) {
        throw new Error(
          'Layanan analisis belum merespons dalam format yang benar. Teks Anda tetap tersimpan—silakan coba analisis ulang.'
        );
      }

      if (!response.ok) {
        throw new Error(
          payload.error ||
            'Layanan analisis gagal memproses permintaan. Teks Anda tetap tersimpan.'
        );
      }

      if (currentResult) {
        setPreviousResult(currentResult);
      }
      setCurrentResult(payload);
      setIsDirtySinceAnalysis(false);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Terjadi gangguan saat menghubungi layanan analisis. Teks Anda tetap tersimpan.';
      setApiError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditAndRetest = (revisedPrompt: string) => {
    setPromptText(revisedPrompt);
    setValidationError(null);
    setApiError(null);
    if (currentResult) {
      setIsDirtySinceAnalysis(revisedPrompt.trim() !== currentResult.promptText.trim());
    }
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    });
  };

  const comparison = useMemo(() => {
    if (!previousResult || !currentResult) {
      return null;
    }
    return buildComparisonSummary(previousResult, currentResult);
  }, [previousResult, currentResult]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="h-1 bg-[#D4A017]" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-8">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B2545] whitespace-nowrap shrink-0">
            Cek Kekuatan Prompt
          </h1>
          <p className="text-sm font-medium text-slate-600">
            IHT AI · PLN Indonesia Power UBP Grati · Sesi Prompt Engineering
          </p>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5">
            <PromptInputPanel
              promptText={promptText}
              onChangePrompt={handleChangePrompt}
              onAnalyze={handleAnalyze}
              onClear={handleClear}
              isLoading={isLoading}
              validationError={validationError}
              textareaRef={textareaRef}
            />
          </div>

          <div className="lg:col-span-7">
            <AnalysisResultPanel
              result={currentResult}
              comparison={comparison}
              isDirtySinceAnalysis={isDirtySinceAnalysis}
              isLoading={isLoading}
              error={apiError}
              onRetry={handleAnalyze}
              onEditAndRetest={handleEditAndRetest}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
