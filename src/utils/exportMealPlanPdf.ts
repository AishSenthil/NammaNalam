import { jsPDF } from 'jspdf';
import { DayPlan, Meal, ProfileInfo } from '../types';

export interface ExportMealPlanPdfOptions {
  profile: ProfileInfo;
  weekPlan: DayPlan[];
  includeGroceryList: boolean;
  groceryItems?: string[];
}

export interface GeneratedPdfResult {
  blob: Blob;
  fileName: string;
  pageCount: number;
}

const PAGE_W = 1240;
const PAGE_H = 1754;
const MARGIN_X = 64;
const MARGIN_TOP = 64;
const MARGIN_BOTTOM = 78;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const FONT_STACK = '"Noto Sans Tamil", "Latha", "Inter", system-ui, -apple-system, sans-serif';

export function extractUniqueGroceryItems(weekPlan: DayPlan[]): string[] {
  const allIngredients: string[] = [];
  weekPlan.forEach(day => {
    (['breakfast', 'lunch', 'dinner', 'snack'] as const).forEach(mealType => {
      const meal = day[mealType];
      if (meal && meal.ingredients) {
        allIngredients.push(...meal.ingredients);
      }
    });
  });
  return Array.from(new Set(allIngredients));
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string,
  stroke?: string,
  lineWidth = 1.5
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string,
  maxLines = 4
): string[] {
  ctx.font = font;
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) {
        // Truncate remaining on last allowed line cleanly
        break;
      }
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    let last = lines[maxLines - 1];
    while (last.length > 3 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[maxLines - 1] = `${last}…`;
  }
  return lines;
}

class PdfPageBuilder {
  pages: HTMLCanvasElement[] = [];
  ctx!: CanvasRenderingContext2D;
  y = MARGIN_TOP;
  profileName: string;

  constructor(profileName: string) {
    this.profileName = profileName;
    this.newPage(false);
  }

  newPage(withRunningHeader = true) {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    this.pages.push(canvas);
    this.ctx = ctx;
    this.y = MARGIN_TOP;

    if (withRunningHeader) {
      ctx.font = `700 18px ${FONT_STACK}`;
      ctx.fillStyle = '#ea580c';
      ctx.fillText('நம்ம நலம் · 7-Day Therapeutic Plan', MARGIN_X, this.y);

      ctx.font = `600 17px ${FONT_STACK}`;
      ctx.fillStyle = '#78716c';
      const rightW = ctx.measureText(this.profileName).width;
      ctx.fillText(this.profileName, PAGE_W - MARGIN_X - rightW, this.y);

      this.y += 14;
      ctx.strokeStyle = '#e7e5e4';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(MARGIN_X, this.y);
      ctx.lineTo(PAGE_W - MARGIN_X, this.y);
      ctx.stroke();
      this.y += 28;
    }
  }

  ensureSpace(neededHeight: number) {
    if (this.y + neededHeight > PAGE_H - MARGIN_BOTTOM) {
      this.newPage(true);
    }
  }

  finalizeFooters() {
    const total = this.pages.length;
    const dateStr = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    this.pages.forEach((canvas, idx) => {
      const ctx = canvas.getContext('2d')!;
      const footerY = PAGE_H - 36;
      ctx.strokeStyle = '#e7e5e4';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(MARGIN_X, footerY - 22);
      ctx.lineTo(PAGE_W - MARGIN_X, footerY - 22);
      ctx.stroke();

      ctx.font = `500 16px ${FONT_STACK}`;
      ctx.fillStyle = '#78716c';
      ctx.fillText(
        `நம்ம நலம் · South Indian Family Meal Planner · Generated ${dateStr}`,
        MARGIN_X,
        footerY
      );

      const pageText = `Page ${idx + 1} of ${total}`;
      const tw = ctx.measureText(pageText).width;
      ctx.fillText(pageText, PAGE_W - MARGIN_X - tw, footerY);
    });
  }
}

function measureDayHeight(ctx: CanvasRenderingContext2D, dayPlan: DayPlan): number {
  const meals: Meal[] = [dayPlan.breakfast, dayPlan.lunch, dayPlan.dinner, dayPlan.snack];
  let height = 64; // Day card header
  const textColW = CONTENT_W - 220;
  for (const meal of meals) {
    const titleLines = wrapLines(ctx, meal.title, textColW, `700 20px ${FONT_STACK}`, 2);
    const benefitLines = wrapLines(ctx, meal.healthBenefit, textColW, `400 16px ${FONT_STACK}`, 2);
    const tamilExtra = meal.tamilName ? 24 : 0;
    height += 24 + titleLines.length * 26 + tamilExtra + benefitLines.length * 22 + 18;
  }
  return height + 16;
}

export async function generateMealPlanPdfBlob({
  profile,
  weekPlan,
  includeGroceryList,
  groceryItems,
}: ExportMealPlanPdfOptions): Promise<GeneratedPdfResult> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const builder = new PdfPageBuilder(profile.name);
  const { ctx } = builder;

  // 1. Top Brand & Profile Hero Banner
  const descLines = wrapLines(ctx, profile.description, CONTENT_W - 56, `400 19px ${FONT_STACK}`, 3);
  const bannerH = 140 + descLines.length * 26;
  drawRoundedRect(ctx, MARGIN_X, builder.y, CONTENT_W, bannerH, 20, '#fff7ed', '#fed7aa', 2);

  // Orange accent bar inside banner left
  drawRoundedRect(ctx, MARGIN_X + 20, builder.y + 22, 8, bannerH - 44, 4, '#f97316');

  ctx.font = `700 32px ${FONT_STACK}`;
  ctx.fillStyle = '#1c1917';
  ctx.fillText('நம்ம நலம்', MARGIN_X + 46, builder.y + 56);

  // Badge pill on top-right
  ctx.font = `700 16px ${FONT_STACK}`;
  const badgeText = profile.badge;
  const badgeW = ctx.measureText(badgeText).width + 32;
  drawRoundedRect(
    ctx,
    PAGE_W - MARGIN_X - badgeW - 24,
    builder.y + 28,
    badgeW,
    34,
    12,
    '#ffedd5',
    '#fdba74',
    1.2
  );
  ctx.fillStyle = '#c2410c';
  ctx.fillText(badgeText, PAGE_W - MARGIN_X - badgeW - 8, builder.y + 50);

  ctx.font = `700 24px ${FONT_STACK}`;
  ctx.fillStyle = '#ea580c';
  ctx.fillText(`${profile.name} — 7-Day Therapeutic Plan`, MARGIN_X + 46, builder.y + 96);

  ctx.font = `400 19px ${FONT_STACK}`;
  ctx.fillStyle = '#44403c';
  let textY = builder.y + 130;
  for (const line of descLines) {
    ctx.fillText(line, MARGIN_X + 46, textY);
    textY += 26;
  }

  builder.y += bannerH + 20;

  // 2. Nutrition Key Strip (Include / Avoid / Nutrients)
  const includeText = `Include: ${profile.foodsToInclude.join(', ')}`;
  const avoidText = `Avoid: ${profile.foodsToAvoid.join(', ')}`;
  const includeLines = wrapLines(ctx, includeText, CONTENT_W - 48, `500 17px ${FONT_STACK}`, 2);
  const avoidLines = wrapLines(ctx, avoidText, CONTENT_W - 48, `500 17px ${FONT_STACK}`, 2);
  const stripH = 26 + includeLines.length * 24 + avoidLines.length * 24 + 14;

  drawRoundedRect(ctx, MARGIN_X, builder.y, CONTENT_W, stripH, 16, '#fafaf9', '#e7e5e4', 1.5);
  let sy = builder.y + 34;
  ctx.font = `500 17px ${FONT_STACK}`;
  ctx.fillStyle = '#15803d';
  for (const line of includeLines) {
    ctx.fillText(line, MARGIN_X + 24, sy);
    sy += 24;
  }
  ctx.fillStyle = '#b91c1c';
  for (const line of avoidLines) {
    ctx.fillText(line, MARGIN_X + 24, sy);
    sy += 24;
  }

  builder.y += stripH + 26;

  // 3. 7-Day Schedule Cards (Monday - Sunday)
  for (const dayPlan of weekPlan) {
    const needed = measureDayHeight(builder.ctx, dayPlan);
    builder.ensureSpace(needed);
    const c = builder.ctx;
    const cardStartY = builder.y;

    const totalCalories =
      dayPlan.breakfast.calories +
      dayPlan.lunch.calories +
      dayPlan.dinner.calories +
      dayPlan.snack.calories;

    // Outer card shell
    drawRoundedRect(c, MARGIN_X, cardStartY, CONTENT_W, needed - 16, 18, '#ffffff', '#d6d3d1', 1.5);

    // Day Header strip
    c.save();
    c.beginPath();
    c.roundRect(MARGIN_X, cardStartY, CONTENT_W, 54, [18, 18, 0, 0]);
    c.fillStyle = '#1c1917';
    c.fill();
    c.restore();

    c.font = `700 22px ${FONT_STACK}`;
    c.fillStyle = '#ffffff';
    c.fillText(dayPlan.day, MARGIN_X + 24, cardStartY + 35);

    const kcalText = `Daily Total: ${totalCalories} kcal`;
    c.font = `600 18px ${FONT_STACK}`;
    c.fillStyle = '#fdba74';
    const kw = c.measureText(kcalText).width;
    c.fillText(kcalText, PAGE_W - MARGIN_X - kw - 24, cardStartY + 35);

    let rowY = cardStartY + 54;
    const meals: { label: string; meal: Meal; badgeBg: string; badgeFg: string }[] = [
      { label: 'BREAKFAST', meal: dayPlan.breakfast, badgeBg: '#ffedd5', badgeFg: '#c2410c' },
      { label: 'LUNCH', meal: dayPlan.lunch, badgeBg: '#dcfce7', badgeFg: '#15803d' },
      { label: 'DINNER', meal: dayPlan.dinner, badgeBg: '#e0e7ff', badgeFg: '#4338ca' },
      { label: 'SNACK', meal: dayPlan.snack, badgeBg: '#fef3c7', badgeFg: '#b45309' },
    ];

    const textColX = MARGIN_X + 178;
    const textColW = CONTENT_W - 220;

    meals.forEach(({ label, meal, badgeBg, badgeFg }, idx) => {
      if (idx > 0) {
        c.strokeStyle = '#f5f5f4';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(MARGIN_X + 20, rowY);
        c.lineTo(PAGE_W - MARGIN_X - 20, rowY);
        c.stroke();
      }

      // Slot badge
      drawRoundedRect(c, MARGIN_X + 22, rowY + 16, 134, 30, 8, badgeBg);
      c.font = `700 14px ${FONT_STACK}`;
      c.fillStyle = badgeFg;
      const lw = c.measureText(label).width;
      c.fillText(label, MARGIN_X + 22 + (134 - lw) / 2, rowY + 36);

      // Meta line under badge
      c.font = `500 14px ${FONT_STACK}`;
      c.fillStyle = '#78716c';
      c.fillText(`${meal.calories} kcal · ${meal.prepTime}`, MARGIN_X + 24, rowY + 68);

      let my = rowY + 34;
      const titleLines = wrapLines(c, meal.title, textColW, `700 20px ${FONT_STACK}`, 2);
      c.font = `700 20px ${FONT_STACK}`;
      c.fillStyle = '#1c1917';
      for (const tl of titleLines) {
        c.fillText(tl, textColX, my);
        my += 26;
      }

      if (meal.tamilName) {
        c.font = `500 17px ${FONT_STACK}`;
        c.fillStyle = '#ea580c';
        c.fillText(meal.tamilName, textColX, my - 2);
        my += 24;
      }

      const benefitLines = wrapLines(c, meal.healthBenefit, textColW, `400 16px ${FONT_STACK}`, 2);
      c.font = `400 16px ${FONT_STACK}`;
      c.fillStyle = '#57534e';
      for (const bl of benefitLines) {
        c.fillText(bl, textColX, my);
        my += 22;
      }

      rowY = my + 12;
    });

    builder.y = cardStartY + needed;
  }

  // 4. Optional Weekly Grocery List (only included if confirmed by user)
  if (includeGroceryList) {
    const items = groceryItems ?? extractUniqueGroceryItems(weekPlan);
    builder.newPage(true);

    const drawGroceryHeader = () => {
      const c = builder.ctx;
      drawRoundedRect(c, MARGIN_X, builder.y, CONTENT_W, 74, 16, '#fff7ed', '#fdba74', 1.5);
      c.font = `700 25px ${FONT_STACK}`;
      c.fillStyle = '#1c1917';
      c.fillText('Weekly Grocery Checklist (7 Days)', MARGIN_X + 24, builder.y + 36);
      c.font = `500 17px ${FONT_STACK}`;
      c.fillStyle = '#57534e';
      c.fillText(
        `${profile.name} · ${items.length} unique South Indian market & pantry items`,
        MARGIN_X + 24,
        builder.y + 60
      );
      builder.y += 96;
    };

    drawGroceryHeader();

    const colGap = 24;
    const colW = (CONTENT_W - colGap) / 2;

    for (let i = 0; i < items.length; i += 2) {
      const leftItem = items[i];
      const rightItem = items[i + 1];

      const leftLines = wrapLines(builder.ctx, leftItem, colW - 58, `500 17px ${FONT_STACK}`, 2);
      const rightLines = rightItem
        ? wrapLines(builder.ctx, rightItem, colW - 58, `500 17px ${FONT_STACK}`, 2)
        : [];
      const maxRowLines = Math.max(leftLines.length, rightLines.length, 1);
      const rowH = 22 + maxRowLines * 24 + 10;

      if (builder.y + rowH > PAGE_H - MARGIN_BOTTOM) {
        builder.newPage(true);
        drawGroceryHeader();
      }

      const c = builder.ctx;
      const drawChecklistCell = (x: number, lines: string[]) => {
        drawRoundedRect(c, x, builder.y, colW, rowH - 8, 12, '#fafaf9', '#e7e5e4', 1.2);
        // Empty square checkbox for printed pen check-off
        drawRoundedRect(c, x + 16, builder.y + 15, 20, 20, 5, '#ffffff', '#a8a29e', 2);
        c.font = `500 17px ${FONT_STACK}`;
        c.fillStyle = '#292524';
        let ty = builder.y + 31;
        for (const line of lines) {
          c.fillText(line, x + 48, ty);
          ty += 24;
        }
      };

      drawChecklistCell(MARGIN_X, leftLines);
      if (rightItem) {
        drawChecklistCell(MARGIN_X + colW + colGap, rightLines);
      }

      builder.y += rowH;
    }
  }

  builder.finalizeFooters();

  const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
  builder.pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = canvas.toDataURL('image/jpeg', 0.9);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  });

  const safeSlug = profile.id.replace(/[^a-z0-9_-]/gi, '-');
  const suffix = includeGroceryList ? 'with-grocery-list' : 'meal-plan';
  const fileName = `namma-nalam-${safeSlug}-${suffix}.pdf`;
  const blob = pdf.output('blob');

  return {
    blob,
    fileName,
    pageCount: builder.pages.length,
  };
}

export function triggerPdfDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
