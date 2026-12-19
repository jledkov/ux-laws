import type { Lang } from './types';

const ACCENT = '#e12d1b';
const ON_ACCENT = '#000000';
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export async function renderResultCard(opts: {
  score: number;
  title: string;
  lang: Lang;
}): Promise<Blob> {
  await document.fonts.ready;

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');

  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, 0, 1200, 630);

  ctx.fillStyle = ON_ACCENT;
  ctx.font = `700 28px ${FONT}`;
  ctx.fillText('UX CHEATER', 80, 120);

  const scoreText = `${opts.score}/8`;
  let scoreSize = 220;
  ctx.font = `800 ${scoreSize}px ${FONT}`;
  while (scoreSize > 96 && ctx.measureText(scoreText).width > 1000) {
    scoreSize -= 4;
    ctx.font = `800 ${scoreSize}px ${FONT}`;
  }
  ctx.fillText(scoreText, 76, 360);

  let titleSize = 72;
  ctx.font = `700 ${titleSize}px ${FONT}`;
  while (titleSize > 36 && ctx.measureText(opts.title).width > 1000) {
    titleSize -= 2;
    ctx.font = `700 ${titleSize}px ${FONT}`;
  }
  ctx.fillText(opts.title, 80, 470);

  ctx.font = `600 28px ${FONT}`;
  ctx.fillText('ux-cheater.ledkov.design', 80, 560);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('png');
  return blob;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function xIntent(lang: Lang, score: number, title: string): string {
  const text = lang === 'ru'
    ? `Я набрал ${score}/8 в UX Cheater — ${title}.`
    : `I scored ${score}/8 on UX Cheater — ${title}.`;
  const url = `${location.origin}/${lang}`;
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}
