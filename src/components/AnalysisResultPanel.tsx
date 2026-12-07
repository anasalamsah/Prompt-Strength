import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileEdit,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { AnalysisResult, ComparisonSummary, ComponentAssessment } from '../types/prompt';

interface AnalysisResultPanelProps {
  result: AnalysisResult | null;
  comparison: ComparisonSummary | null;
  isDirtySinceAnalysis: boolean;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onEditAndRetest: (revisedPrompt: string) => void;
}

function getScoreTone(score: number): {
  barColor: string;
  textColor: string;
  label: string;
} {
  if (score >= 80) {
    return {
      barColor: 'bg-emerald-600',
      textColor: 'text-emerald-800',
      label: 'Kuat',
    };
  }
  if (score >= 50) {
    return {
      barColor: 'bg-[#C89211]',
      textColor: 'text-[#92610A]',
      label: 'Perlu penguatan',
    };
  }
  return {
    barColor: 'bg-red-600',
    textColor: 'text-red-700',
    label: 'Masih lemah',
  };
}

function ComponentRow({ component }: { component: ComponentAssessment }) {
  const scoreDisplay = component.applicable ? `${component.score}/4` : 'Tidak diperlukan';

  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono-tabular text-sm font-bold text-[#92610A]">
            {component.shortCode}
          </span>
          <h3 className="text-base font-bold text-[#0B2545]">{component.label}</h3>
          <span className="text-xs text-slate-500">Bobot {component.weight}%</span>
        </div>

        <div className="flex items-center gap-3">
          {component.applicable ? (
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`h-2 w-4 rounded-xs ${
                      step <= component.score ? 'bg-[#0B2545]' : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono-tabular text-base font-bold text-[#0B2545]">
                {scoreDisplay}
              </span>
            </div>
          ) : (
            <span className="text-sm font-semibold text-slate-600">{scoreDisplay}</span>
          )}
        </div>
      </div>

      {component.evidence && (
        <p className="mt-2 text-sm text-slate-700 bg-slate-50 border border-slate-200/80 rounded-md px-3 py-1.5 leading-snug">
          <span className="font-semibold text-slate-600">Bukti: </span>
          <span>“{component.evidence}”</span>
        </p>
      )}

      <p className="mt-2 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
        {component.reason}
      </p>
    </div>
  );
}

export function AnalysisResultPanel({
  result,
  comparison,
  isDirtySinceAnalysis,
  isLoading,
  error,
  onRetry,
  onEditAndRetest,
}: AnalysisResultPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyRevised = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via temporary textarea if clipboard API is restricted
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  if (error) {
    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-red-200 bg-white p-6 shadow-xs"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1">
            <h2 className="text-lg font-bold text-[#0B2545]">Analisis belum berhasil</h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-700 leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              disabled={isLoading}
              className="mt-4 min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#0B2545] bg-[#0B2545] px-4 py-2 text-sm font-semibold text-white hover:bg-[#143763] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Coba Analisis Ulang</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section
        aria-labelledby="empty-result-heading"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs flex flex-col justify-between"
      >
        <div>
          <h2
            id="empty-result-heading"
            className="text-lg sm:text-xl font-bold text-[#0B2545] tracking-tight"
          >
            Hasil penilaian akan muncul di sini
          </h2>
          <p className="mt-2 text-base text-slate-600 leading-relaxed">
            Tempel prompt Anda di sebelah kiri atau pilih salah satu contoh, lalu tekan{' '}
            <strong className="font-semibold text-[#0B2545]">Analisis Prompt</strong>.
          </p>

          <div className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200">
            <div className="py-3.5 flex items-baseline justify-between gap-4">
              <div>
                <span className="font-mono-tabular text-sm font-bold text-[#92610A] mr-2">T</span>
                <span className="font-semibold text-[#0B2545]">Tugas (Task)</span>
                <p className="text-sm text-slate-600 mt-0.5">
                  Tindakan dan bentuk hasil yang diminta AI.
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
                Bobot 50%
              </span>
            </div>

            <div className="py-3.5 flex items-baseline justify-between gap-4">
              <div>
                <span className="font-mono-tabular text-sm font-bold text-[#92610A] mr-2">C</span>
                <span className="font-semibold text-[#0B2545]">Konteks (Context)</span>
                <p className="text-sm text-slate-600 mt-0.5">
                  Situasi, tujuan, atau audiens untuk mengarahkan jawaban.
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
                Bobot 30%
              </span>
            </div>

            <div className="py-3.5 flex items-baseline justify-between gap-4">
              <div>
                <span className="font-mono-tabular text-sm font-bold text-[#92610A] mr-2">R</span>
                <span className="font-semibold text-[#0B2545]">Referensi (References)</span>
                <p className="text-sm text-slate-600 mt-0.5">
                  Catatan, data, atau contoh yang menjadi bahan kerja AI.
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
                Bobot 20%
              </span>
            </div>
          </div>
        </div>

        <p className="mt-6 text-sm text-slate-500 leading-relaxed">
          Penilaian berfokus pada kejelasan maksud prompt. Prompt singkat tetap bisa mendapat nilai
          100% jika semua unsur yang dibutuhkan sudah jelas.
        </p>
      </section>
    );
  }

  const tone = getScoreTone(result.overallScore);
  const componentList = [
    result.components.task,
    result.components.context,
    result.components.references,
  ];

  return (
    <section
      aria-live="polite"
      aria-labelledby="result-score-heading"
      className={`rounded-xl border bg-white p-5 sm:p-6 shadow-xs transition-opacity ${
        isDirtySinceAnalysis ? 'border-amber-300' : 'border-slate-200'
      }`}
    >
      {isDirtySinceAnalysis && (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-[#FFFBEB] px-4 py-2.5 text-sm font-semibold text-[#92610A]"
        >
          <span>Hasil sebelum perubahan</span>
          <span className="font-normal text-slate-700">
            Tekan “Analisis Prompt” untuk memperbarui penilaian.
          </span>
        </div>
      )}

      {comparison && !isDirtySinceAnalysis && (
        <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50/80 px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wide text-[#0B2545]">
              Perbandingan Revisi
            </span>
            <div className="flex items-center gap-2 text-sm font-semibold tabular-nums">
              <span className="text-slate-600">
                Skor sebelumnya: <strong className="text-slate-900">{comparison.previousScore}%</strong>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span className="text-[#0B2545]">
                Skor terbaru: <strong className="text-[#0B2545]">{comparison.currentScore}%</strong>
              </span>
              {comparison.scoreDiff !== 0 && (
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    comparison.scoreDiff > 0 ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {comparison.scoreDiff > 0 ? (
                    <TrendingUp className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    ({comparison.scoreDiff > 0 ? `+${comparison.scoreDiff}` : comparison.scoreDiff}%)
                  </span>
                </span>
              )}
            </div>
          </div>

          <div className="mt-2 text-sm text-slate-700">
            {comparison.changedComponents.length > 0 ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-medium text-slate-600">Komponen berubah:</span>
                {comparison.changedComponents.map((item) => (
                  <span key={item.key} className="font-mono-tabular font-semibold text-[#0B2545]">
                    {item.label}: {item.previousText} → {item.currentText}
                  </span>
                ))}
              </div>
            ) : (
              <span>Belum ada perubahan skor antar komponen dibanding pengujian sebelumnya.</span>
            )}
          </div>
        </div>
      )}

      {/* Skor Kekuatan Prompt & Unsur yang Ditemukan */}
      <div className="pb-5 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-600">Skor kekuatan prompt</p>
            <div className="mt-1 flex items-baseline gap-3">
              <span
                id="result-score-heading"
                className="text-5xl sm:text-6xl font-extrabold tracking-tight text-[#0B2545] tabular-nums"
              >
                {result.overallScore}%
              </span>
              <span className={`text-sm sm:text-base font-bold ${tone.textColor}`}>
                {tone.label}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">Skor berdasarkan rubrik TCR</p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs font-semibold text-slate-500">Unsur yang ditemukan</p>
            <p className="mt-1 text-sm sm:text-base font-semibold text-[#0B2545]">
              {result.detectedSummary}
            </p>
          </div>
        </div>

        <div
          className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={result.overallScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Skor kekuatan prompt"
        >
          <div
            className={`h-full transition-all duration-300 ${tone.barColor}`}
            style={{ width: `${result.overallScore}%` }}
          />
        </div>
      </div>

      {/* Rincian Tiga Komponen TCR */}
      <div className="py-5 border-b border-slate-200">
        <h2 className="text-sm font-bold text-[#0B2545] mb-3">Rincian Komponen</h2>
        <div className="divide-y divide-slate-200">
          {componentList.map((comp) => (
            <ComponentRow key={comp.key} component={comp} />
          ))}
        </div>
      </div>

      {/* Yang Paling Perlu Diperbaiki / Siap Dicoba */}
      <div className="py-5 border-b border-slate-200">
        <h2 className="text-sm font-bold text-[#0B2545] mb-2">Yang paling perlu diperbaiki</h2>
        {result.isReady ? (
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-emerald-900">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-base font-bold">Siap dicoba</p>
              <p className="text-sm text-emerald-800 mt-0.5">
                Unsur utama pada prompt Anda sudah jelas untuk kebutuhan tugas ini.
              </p>
            </div>
          </div>
        ) : (
          <p className="rounded-lg border border-[#E5C158] bg-[#FFFBEB] px-4 py-3 text-base font-medium text-[#0B2545] leading-relaxed">
            {result.topImprovement}
          </p>
        )}
      </div>

      {/* Contoh Revisi */}
      <div className="pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <h2 className="text-sm font-bold text-[#0B2545]">Contoh revisi</h2>
          <span className="text-xs text-slate-500">
            Placeholder seperti [tempel ...] perlu diisi bahan asli
          </span>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900 leading-relaxed whitespace-pre-wrap">
          {result.revisedPrompt}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleCopyRevised(result.revisedPrompt)}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0B2545] hover:bg-slate-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2545] cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Salin</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onEditAndRetest(result.revisedPrompt)}
            disabled={isLoading}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#C89211] bg-[#FFFBEB] px-4 py-2 text-sm font-semibold text-[#0B2545] hover:bg-[#FEF3C7] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89211] cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <FileEdit className="w-4 h-4 text-[#92610A]" aria-hidden="true" />
            <span>Edit &amp; Uji Ulang</span>
          </button>
        </div>
      </div>

      {/* Pengingat Evaluate & Iterate */}
      <div className="mt-6 pt-4 border-t border-slate-200 text-sm text-slate-600 leading-relaxed">
        <strong className="font-semibold text-[#0B2545]">Langkah berikutnya (Evaluate &amp; Iterate): </strong>
        Setelah mencoba prompt ini, periksa hasil AI. Apakah sudah sesuai kebutuhan Anda?
      </div>
    </section>
  );
}
