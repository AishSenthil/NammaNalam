import React, { useState, useEffect } from 'react';
import { DayPlan, ProfileInfo } from '../types';
import {
  extractUniqueGroceryItems,
  generateMealPlanPdfBlob,
  triggerPdfDownload,
} from '../utils/exportMealPlanPdf';
import {
  X,
  FileDown,
  Share2,
  CheckSquare,
  Square,
  Calendar,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react';

interface ExportPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileInfo;
  weekPlan: DayPlan[];
}

export const ExportPdfModal: React.FC<ExportPdfModalProps> = ({
  isOpen,
  onClose,
  profile,
  weekPlan,
}) => {
  const [includeGroceryList, setIncludeGroceryList] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setExportStatus(null);
      setExportError(null);
    }
  }, [isOpen, profile.id]);

  if (!isOpen) return null;

  const groceryItems = extractUniqueGroceryItems(weekPlan);
  const canWebShareFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    typeof File !== 'undefined';

  const handleExport = async (mode: 'download' | 'share') => {
    setIsExporting(true);
    setExportStatus(null);
    setExportError(null);

    try {
      const { blob, fileName, pageCount } = await generateMealPlanPdfBlob({
        profile,
        weekPlan,
        includeGroceryList,
        groceryItems,
      });

      if (mode === 'share' && canWebShareFiles) {
        const pdfFile = new File([blob], fileName, { type: 'application/pdf' });
        if (navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            title: `நம்ம நலம் — ${profile.name}`,
            text: includeGroceryList
              ? '7-Day South Indian Therapeutic Meal Plan & Weekly Grocery List'
              : '7-Day South Indian Therapeutic Meal Plan',
            files: [pdfFile],
          });
          setExportStatus(`Shared ${fileName} (${pageCount} pages)`);
          return;
        }
      }

      triggerPdfDownload(blob, fileName);
      setExportStatus(`Saved ${fileName} (${pageCount} pages)`);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        setExportStatus('Share cancelled.');
      } else {
        console.error(err);
        setExportError('Could not generate PDF. Please try again.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-2xl border border-stone-200 flex flex-col">
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-stone-200 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-sm shrink-0">
              <FileDown className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">Export Plan as PDF</h2>
              <p className="text-xs text-stone-500">Offline printing & easy sharing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close export modal"
            className="p-2 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 flex-1 overflow-y-auto">
          {/* Active Plan Summary */}
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-orange-700">
                Selected Profile
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-white text-orange-700 border border-orange-200">
                {profile.badge}
              </span>
            </div>
            <h3 className="font-bold text-stone-900 text-sm">{profile.name}</h3>
            <div className="flex items-center space-x-2 text-xs text-stone-700 pt-1">
              <Calendar className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Full 7-day therapeutic schedule (Monday – Sunday, 28 meals)</span>
            </div>
          </div>

          {/* Optional Grocery List Confirmation */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-stone-800">
              Optional: Confirm Grocery List Inclusion
            </p>
            <button
              type="button"
              role="checkbox"
              aria-checked={includeGroceryList}
              onClick={() => setIncludeGroceryList(prev => !prev)}
              className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start space-x-3 ${
                includeGroceryList
                  ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                  : 'bg-stone-50 text-stone-800 border-stone-200 hover:border-orange-300'
              }`}
            >
              {includeGroceryList ? (
                <CheckSquare className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
              ) : (
                <Square className="w-5 h-5 text-stone-400 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold flex items-center space-x-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-orange-500" />
                    <span>Include Weekly Grocery List</span>
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                      includeGroceryList
                        ? 'bg-orange-500 text-white'
                        : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {includeGroceryList ? 'Included' : 'Optional'}
                  </span>
                </div>
                <p
                  className={`text-[11px] mt-1 ${
                    includeGroceryList ? 'text-stone-300' : 'text-stone-500'
                  }`}
                >
                  Append a printable 2-column shopping checklist ({groceryItems.length} ingredients)
                  at the end of the PDF.
                </p>
              </div>
            </button>
          </div>

          <p className="text-[11px] text-stone-500 font-medium">
            {includeGroceryList
              ? `PDF will include: 7-Day Meal Plan + Nutrition Guide + Weekly Grocery List (${groceryItems.length} items).`
              : 'PDF will include: 7-Day Meal Plan + Nutrition Guide (grocery list excluded).'}
          </p>

          {exportStatus && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-xs text-emerald-800 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-medium truncate">{exportStatus}</span>
            </div>
          )}

          {exportError && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 text-xs text-rose-700 font-medium">
              {exportError}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white border border-stone-200 text-stone-700 text-xs font-semibold hover:bg-stone-100 transition-colors"
          >
            Close
          </button>

          {canWebShareFiles && (
            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleExport('share')}
              className="px-4 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 disabled:opacity-50 transition-colors flex items-center space-x-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share PDF</span>
            </button>
          )}

          <button
            type="button"
            disabled={isExporting}
            onClick={() => handleExport('download')}
            className="px-4 py-2.5 rounded-xl bg-orange-500 text-white text-xs font-semibold hover:bg-orange-600 disabled:opacity-50 shadow-sm transition-colors flex items-center space-x-1.5"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Generating...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
