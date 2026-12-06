import { Check, Download, Share2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ContentItem } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  item: ContentItem;
  onClose: () => void;
}

function wrapArabicLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function renderShareCardPng(item: ContentItem): Promise<string> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const width = 1080;
  const paddingX = 96;
  const maxTextWidth = width - paddingX * 2;
  const isAyah = item.type === 'ayah';
  const topLabel = isAyah ? 'القرآن الكريم' : 'الحديث الشريف';
  const explanationLabel = isAyah ? 'التفسير الميسر' : 'شرح الحديث';
  const fullExplanation = isAyah ? item.tafsirMuyassar : item.explanation;

  // Offscreen canvas for measurement first
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d')!;

  const mainFontSize =
    item.text.length > 210 ? 40 : item.text.length > 140 ? 46 : 54;
  const mainLineHeight = Math.round(mainFontSize * 1.75);
  mCtx.font = `700 ${mainFontSize}px "Amiri", serif`;
  const mainLines = wrapArabicLines(mCtx, item.text, maxTextWidth - 20);

  const expFontSize = 26;
  const expLineHeight = 46;
  mCtx.font = `400 ${expFontSize}px "IBM Plex Sans Arabic", sans-serif`;
  let expLines = wrapArabicLines(mCtx, fullExplanation, maxTextWidth - 64);
  if (expLines.length > 4) {
    expLines = expLines.slice(0, 4);
    expLines[3] = `${expLines[3].replace(/[،.؛:\s]+$/, '')}...`;
  }

  const mainBlockHeight = mainLines.length * mainLineHeight;
  const expBoxHeight = 86 + expLines.length * expLineHeight + 28;
  const height = Math.max(1080, 460 + mainBlockHeight + expBoxHeight);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Deep emerald-charcoal background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#061108');
  bgGrad.addColorStop(0.5, '#08150b');
  bgGrad.addColorStop(1, '#050d06');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle radial glow behind center text
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.36,
    20,
    width / 2,
    height * 0.36,
    460
  );
  glow.addColorStop(0, 'rgba(30, 86, 49, 0.22)');
  glow.addColorStop(1, 'rgba(6, 17, 8, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Outer & inner decorative frame borders
  ctx.strokeStyle = 'rgba(212, 168, 56, 0.22)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 28, 28, width - 56, height - 56, 28);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(212, 168, 56, 0.1)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 22);
  ctx.stroke();

  // Top category pill
  ctx.font = '600 24px "IBM Plex Sans Arabic", sans-serif';
  const labelWidth = ctx.measureText(topLabel).width + 56;
  const pillX = (width - labelWidth) / 2;
  const pillY = 86;
  ctx.fillStyle = 'rgba(30, 86, 49, 0.26)';
  ctx.strokeStyle = 'rgba(130, 175, 130, 0.28)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, pillX, pillY, labelWidth, 46, 23);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#9dbf9e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'rtl';
  ctx.fillText(topLabel, width / 2, pillY + 24);

  // Main vocalized Quran/Hadith text
  ctx.fillStyle = '#f4f2ec';
  ctx.font = `700 ${mainFontSize}px "Amiri", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let textStartY = 205;
  for (let i = 0; i < mainLines.length; i++) {
    ctx.fillText(mainLines[i], width / 2, textStartY + i * mainLineHeight + mainLineHeight / 2);
  }

  // Divider line below text
  const dividerY = textStartY + mainBlockHeight + 36;
  ctx.strokeStyle = 'rgba(212, 168, 56, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 70, dividerY);
  ctx.lineTo(width / 2 + 70, dividerY);
  ctx.stroke();

  // Reference text
  const refY = dividerY + 42;
  ctx.fillStyle = '#d4a838';
  ctx.font = '600 28px "IBM Plex Sans Arabic", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(item.reference, width / 2, refY);

  // Explanation box
  const boxX = paddingX - 24;
  const boxY = refY + 48;
  const boxW = width - (paddingX - 24) * 2;
  ctx.fillStyle = 'rgba(12, 24, 15, 0.85)';
  ctx.strokeStyle = 'rgba(212, 168, 56, 0.14)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, boxX, boxY, boxW, expBoxHeight, 20);
  ctx.fill();
  ctx.stroke();

  // Explanation label (Right aligned)
  ctx.fillStyle = '#89b48d';
  ctx.font = '600 22px "IBM Plex Sans Arabic", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(explanationLabel, boxX + boxW - 32, boxY + 38);

  // Explanation excerpt lines
  ctx.fillStyle = '#d7d2c5';
  ctx.font = `400 ${expFontSize}px "IBM Plex Sans Arabic", sans-serif`;
  ctx.textAlign = 'right';
  for (let i = 0; i < expLines.length; i++) {
    ctx.fillText(
      expLines[i],
      boxX + boxW - 32,
      boxY + 86 + i * expLineHeight
    );
  }

  // Footer: subtle crescent + app name
  const footerY = height - 86;
  ctx.strokeStyle = 'rgba(212, 168, 56, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(width / 2, footerY - 28, 9, Math.PI * 0.3, Math.PI * 1.7, false);
  ctx.stroke();

  ctx.fillStyle = '#89b48d';
  ctx.font = '600 24px "IBM Plex Sans Arabic", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('تطبيق آية وحديث', width / 2, footerY + 8);

  return canvas.toDataURL('image/png');
}

export function ShareModal({ isOpen, item, onClose }: ShareModalProps) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [copiedOrShared, setCopiedOrShared] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setImageUrl('');
    renderShareCardPng(item).then((url) => {
      if (active) setImageUrl(url);
    });
    return () => {
      active = false;
    };
  }, [isOpen, item]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleDownload() {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `ayah-hadith-${item.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleShare() {
    if (!imageUrl) return;
    const shareText = `${item.text}\n— ${item.reference}\n(تطبيق آية وحديث)`;

    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const file = new File([blob], `ayah-hadith-${item.id}.png`, {
        type: 'image/png',
      });

      if (
        typeof navigator !== 'undefined' &&
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: 'آية وحديث',
          text: shareText,
        });
        return;
      }

      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: 'آية وحديث',
          text: shareText,
        });
        return;
      }
    } catch {
      // User cancelled share or browser does not support Web Share API
    }

    // Graceful fallback: copy text and download PNG
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setCopiedOrShared(true);
        window.setTimeout(() => setCopiedOrShared(false), 2000);
      }
    } catch {
      // Ignore clipboard failure
    }
    handleDownload();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[var(--border-modal)] bg-[var(--bg-modal)] p-5 sm:p-6 shadow-2xl relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute left-4 top-4 w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h2
          id="share-modal-title"
          className="text-base sm:text-lg font-semibold text-[var(--text-main)] text-center mb-4"
        >
          مشاركة الصورة
        </h2>

        {/* Generated PNG Preview */}
        <div className="w-full rounded-xl overflow-hidden border border-[var(--border-card)] bg-[#061108] flex items-center justify-center min-h-[280px]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={`${item.text} - ${item.reference}`}
              className="w-full h-auto block max-h-[58vh] object-contain"
            />
          ) : (
            <div className="py-16 text-xs text-[var(--text-muted)]">
              جاري تجهيز البطاقة...
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <button
            type="button"
            onClick={handleShare}
            disabled={!imageUrl}
            className="flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] py-2.5 px-4 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            {copiedOrShared ? (
              <>
                <Check className="w-4 h-4" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>مشاركة</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!imageUrl}
            className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent)] text-[var(--text-main)] py-2.5 px-4 text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>حفظ</span>
          </button>
        </div>

        <p className="text-xs text-[var(--text-muted)] text-center mt-3">
          اضغط على الصورة مطولاً لحفظها مباشرة
        </p>
      </div>
    </div>
  );
}
