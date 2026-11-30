/**
 * src/pages/News/newsStoryRenderer.js
 *
 * Новая система рендеринга сторис (1080x1920, 9:16), спроектированная с нуля.
 * 4 самостоятельных визуальных макета:
 *   - editorial   (Журнал: кремовый/чистый журнальный разворот с фото в рамке)
 *   - poster      (Постер: полноэкранное фото + кинематографичная типографика)
 *   - post_card   (Пост-карточка: плавающая карточка первоисточника как в медиа)
 *   - meme_poster (Мем-постер: высококонтрастный формат для юмора и фактов)
 *
 * Поддерживает 1 слайд и 3-слайдовую карусель.
 * Шрифт: Medeo Sans, типографика: строго дефис '-'.
 */

export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

export const STORY_THEMES = [
  { id: 'editorial', label: 'Журнал' },
  { id: 'poster', label: 'Постер' },
  { id: 'post_card', label: 'Пост-карточка' },
  { id: 'meme_poster', label: 'Мем-постер' },
];

export const STORY_ACCENT_COLORS = [
  '#0052FF',
  '#0f172a',
  '#10b981',
  '#f97316',
  '#e11d48',
  '#7c3aed',
  '#eab308',
];

const FONT = "'Medeo Sans', 'Inter', system-ui, sans-serif";

function cleanText(str) {
  return String(str || '').replace(/[—–]/g, '-').trim();
}

function hexToRgba(hex, alpha = 1) {
  if (!hex || typeof hex !== 'string') return `rgba(0, 82, 255, ${alpha})`;
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(0, 82, 255, ${alpha})`;
}

function roundRectPath(ctx, x, y, w, h, r = 0) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function wrapCanvasText(ctx, text, maxWidth) {
  const clean = cleanText(text);
  if (!clean) return [];
  const paragraphs = clean.split('\n');
  const lines = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
  }
  return lines;
}

function drawImageCover(ctx, img, x, y, w, h, radius = 0) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const ratio = Math.max(w / iw, h / ih);
  const shiftX = x + (w - iw * ratio) / 2;
  const shiftY = y + (h - ih * ratio) / 2;

  ctx.save();
  if (radius > 0) {
    roundRectPath(ctx, x, y, w, h, radius);
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }
  ctx.clip();
  ctx.drawImage(img, 0, 0, iw, ih, shiftX, shiftY, iw * ratio, ih * ratio);
  ctx.restore();
}

function drawProgressBars(ctx, W, padX, slideIndex, totalSlides, activeColor, inactiveColor) {
  if (totalSlides <= 1) return;
  const gap = 12;
  const barW = (W - padX * 2 - gap * (totalSlides - 1)) / totalSlides;
  for (let i = 0; i < totalSlides; i++) {
    ctx.save();
    roundRectPath(ctx, padX + i * (barW + gap), 46, barW, 7, 4);
    ctx.fillStyle = i === slideIndex ? activeColor : inactiveColor;
    ctx.fill();
    ctx.restore();
  }
}

function drawAgentSignature(ctx, x, y, w, agentName, agentPhone, nameColor, phoneColor, align = 'space-between') {
  const name = cleanText(agentName || 'Ваш риелтор');
  const phone = cleanText(agentPhone);

  ctx.save();
  ctx.textBaseline = 'middle';
  if (align === 'center') {
    ctx.textAlign = 'center';
    ctx.font = `800 32px ${FONT}`;
    ctx.fillStyle = nameColor;
    ctx.fillText(name, x + w / 2, y, w);
    if (phone) {
      ctx.font = `800 36px ${FONT}`;
      ctx.fillStyle = phoneColor;
      ctx.fillText(phone, x + w / 2, y + 48, w);
    }
  } else {
    ctx.textAlign = 'left';
    ctx.font = `800 30px ${FONT}`;
    ctx.fillStyle = nameColor;
    ctx.fillText(name, x, y, w * 0.54);
    if (phone) {
      ctx.textAlign = 'right';
      ctx.font = `800 30px ${FONT}`;
      ctx.fillStyle = phoneColor;
      ctx.fillText(phone, x + w, y, w * 0.44);
    }
  }
  ctx.restore();
}

/* ═══════════════════════════════════════════════════════════════
   МАКЕТ 1: EDITORIAL (Журнал — чистый кремовый/бумажный разворот)
   ═══════════════════════════════════════════════════════════════ */
function renderEditorial(ctx, data) {
  const { W, H, accentColor, badge, sourceText, headline, summary, bullets, cta, agentName, agentPhone, bgImage, slideIndex, totalSlides } = data;
  const padX = 68;
  const contentW = W - padX * 2;
  const paper = '#F7F5F0';
  const ink = '#141413';
  const muted = '#6B6860';
  const lineCol = 'rgba(20, 20, 19, 0.14)';

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);

  drawProgressBars(ctx, W, padX, slideIndex, totalSlides, accentColor, 'rgba(20, 20, 19, 0.14)');

  // Верхняя журнальная линия (шапка)
  const headerY = totalSlides > 1 ? 92 : 76;
  ctx.save();
  ctx.font = `800 24px ${FONT}`;
  ctx.fillStyle = accentColor;
  ctx.textBaseline = 'middle';
  ctx.fillText(cleanText(badge || 'НОВОСТИ').toUpperCase(), padX, headerY, contentW * 0.48);

  if (sourceText) {
    ctx.font = `600 23px ${FONT}`;
    ctx.fillStyle = muted;
    ctx.textAlign = 'right';
    ctx.fillText(cleanText(sourceText), W - padX, headerY, contentW * 0.5);
  }

  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, headerY + 34);
  ctx.lineTo(W - padX, headerY + 34);
  ctx.stroke();
  ctx.restore();

  // Слайд 2: Суть и пронумерованные факты без тяжёлых рамок
  if (totalSlides > 1 && slideIndex === 1) {
    let y = headerY + 90;
    ctx.save();
    ctx.font = `800 22px ${FONT}`;
    ctx.fillStyle = accentColor;
    ctx.fillText('01 / ЧТО ПРОИЗОШЛО', padX, y);
    y += 46;

    ctx.font = `700 42px ${FONT}`;
    ctx.fillStyle = ink;
    ctx.textBaseline = 'top';
    const sumLines = wrapCanvasText(ctx, summary, contentW).slice(0, 5);
    for (const l of sumLines) {
      ctx.fillText(l, padX, y);
      y += 56;
    }

    y += 34;
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(W - padX, y);
    ctx.stroke();
    y += 52;

    ctx.font = `800 22px ${FONT}`;
    ctx.fillStyle = accentColor;
    ctx.fillText('02 / ГЛАВНЫЕ ТЕЗИСЫ', padX, y);
    y += 52;

    const list = bullets.length > 0 ? bullets : ['Ключевой вывод для покупателей и продавцов', 'На что обратить внимание перед сделкой'];
    for (let i = 0; i < list.length; i++) {
      ctx.font = `900 44px ${FONT}`;
      ctx.fillStyle = accentColor;
      ctx.fillText(`0${i + 1}`, padX, y - 4);

      ctx.font = `600 33px ${FONT}`;
      ctx.fillStyle = ink;
      const bLines = wrapCanvasText(ctx, list[i], contentW - 96).slice(0, 3);
      let by = y;
      for (const bl of bLines) {
        ctx.fillText(bl, padX + 92, by);
        by += 44;
      }
      y = Math.max(y + 84, by + 34);
    }
    ctx.restore();

    ctx.save();
    ctx.font = `700 25px ${FONT}`;
    ctx.fillStyle = muted;
    ctx.textAlign = 'center';
    ctx.fillText('Комментарий эксперта на следующем слайде ->', W / 2, H - 108);
    ctx.restore();
    return;
  }

  // Слайд 3: Вывод и визитка
  if (totalSlides > 1 && slideIndex === 2) {
    let y = headerY + 120;
    ctx.save();
    ctx.font = `800 24px ${FONT}`;
    ctx.fillStyle = accentColor;
    ctx.fillText('КОММЕНТАРИЙ И КОНТАКТ', padX, y);
    y += 52;

    ctx.font = `800 48px ${FONT}`;
    ctx.fillStyle = ink;
    ctx.textBaseline = 'top';
    const hLines = wrapCanvasText(ctx, headline, contentW).slice(0, 4);
    for (const l of hLines) {
      ctx.fillText(l, padX, y);
      y += 60;
    }

    y += 56;
    roundRectPath(ctx, padX, y, contentW, 440, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = lineCol;
    ctx.stroke();

    ctx.font = `600 34px ${FONT}`;
    ctx.fillStyle = ink;
    const ctaLines = wrapCanvasText(ctx, cta || 'Напишите - разберём, как это влияет на вашу сделку', contentW - 88).slice(0, 3);
    let cy = y + 54;
    for (const l of ctaLines) {
      ctx.fillText(l, padX + 44, cy);
      cy += 48;
    }

    ctx.strokeStyle = lineCol;
    ctx.beginPath();
    ctx.moveTo(padX + 44, y + 236);
    ctx.lineTo(W - padX - 44, y + 236);
    ctx.stroke();

    ctx.font = `900 44px ${FONT}`;
    ctx.fillStyle = ink;
    ctx.fillText(cleanText(agentName || 'Ваш риелтор'), padX + 44, y + 272, contentW - 88);

    if (agentPhone) {
      ctx.font = `800 46px ${FONT}`;
      ctx.fillStyle = accentColor;
      ctx.fillText(cleanText(agentPhone), padX + 44, y + 340, contentW - 88);
    }
    ctx.restore();

    if (sourceText) {
      ctx.save();
      ctx.font = `600 23px ${FONT}`;
      ctx.fillStyle = muted;
      ctx.textAlign = 'center';
      ctx.fillText(`Первоисточник: ${cleanText(sourceText)}`, W / 2, H - 96, contentW);
      ctx.restore();
    }
    return;
  }

  // Слайд 1 (или одиночный слайд)
  let y = headerY + 66;
  if (bgImage) {
    const imgH = totalSlides > 1 ? 760 : 600;
    drawImageCover(ctx, bgImage, padX, y, contentW, imgH, 28);
    y += imgH + 54;
  } else {
    y += 30;
  }

  const hSize = totalSlides > 1
    ? (headline.length > 75 ? 58 : headline.length > 48 ? 66 : 74)
    : (headline.length > 75 ? 48 : 56);
  ctx.font = `900 ${hSize}px ${FONT}`;
  ctx.fillStyle = ink;
  ctx.textBaseline = 'top';
  const hLines = wrapCanvasText(ctx, headline, contentW).slice(0, totalSlides > 1 ? 5 : 4);
  for (const l of hLines) {
    ctx.fillText(l, padX, y);
    y += Math.round(hSize * 1.13);
  }

  if (totalSlides === 1 && summary) {
    y += 28;
    ctx.font = `500 33px ${FONT}`;
    ctx.fillStyle = muted;
    const sLines = wrapCanvasText(ctx, summary, contentW).slice(0, 4);
    for (const l of sLines) {
      if (y + 46 > H - 230) break;
      ctx.fillText(l, padX, y);
      y += 45;
    }
  }

  // Нижний колонтитул
  const footY = H - 170;
  ctx.save();
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, footY - 46);
  ctx.lineTo(W - padX, footY - 46);
  ctx.stroke();

  if (totalSlides > 1) {
    ctx.font = `700 26px ${FONT}`;
    ctx.fillStyle = accentColor;
    ctx.textBaseline = 'middle';
    ctx.fillText('Листайте разбор ->', padX, footY, contentW * 0.45);
    ctx.font = `800 28px ${FONT}`;
    ctx.fillStyle = ink;
    ctx.textAlign = 'right';
    ctx.fillText(cleanText(agentName), W - padX, footY, contentW * 0.52);
  } else {
    drawAgentSignature(ctx, padX, footY - 12, contentW, agentName, agentPhone, ink, accentColor);
    if (cta) {
      ctx.font = `700 25px ${FONT}`;
      ctx.fillStyle = accentColor;
      ctx.textBaseline = 'middle';
      ctx.fillText(cleanText(cta), padX, footY + 46, contentW);
    }
  }
  ctx.restore();
}

/* ═══════════════════════════════════════════════════════════════
   МАКЕТ 2: POSTER (Полноэкранное фото + смелая типографика)
   ═══════════════════════════════════════════════════════════════ */
function renderPoster(ctx, data) {
  const { W, H, accentColor, badge, sourceText, headline, summary, bullets, cta, agentName, agentPhone, bgImage, slideIndex, totalSlides } = data;
  const padX = 68;
  const contentW = W - padX * 2;

  ctx.fillStyle = '#090D16';
  ctx.fillRect(0, 0, W, H);

  if (bgImage) {
    drawImageCover(ctx, bgImage, 0, 0, W, H, 0);
    if (slideIndex === 0) {
      // На обложке верхние 52% фото чистые, затемнение только под текст внизу
      const topScrim = ctx.createLinearGradient(0, 0, 0, 220);
      topScrim.addColorStop(0, 'rgba(9, 13, 22, 0.65)');
      topScrim.addColorStop(1, 'transparent');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, W, 220);

      const bottomScrim = ctx.createLinearGradient(0, H * 0.42, 0, H);
      bottomScrim.addColorStop(0, 'transparent');
      bottomScrim.addColorStop(0.35, 'rgba(9, 13, 22, 0.72)');
      bottomScrim.addColorStop(0.7, 'rgba(9, 13, 22, 0.94)');
      bottomScrim.addColorStop(1, '#090D16');
      ctx.fillStyle = bottomScrim;
      ctx.fillRect(0, H * 0.42, W, H * 0.58);
    } else {
      ctx.fillStyle = 'rgba(9, 13, 22, 0.88)';
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, hexToRgba(accentColor, 0.45));
    grad.addColorStop(0.5, '#090D16');
    grad.addColorStop(1, '#030712');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  drawProgressBars(ctx, W, padX, slideIndex, totalSlides, '#FFFFFF', 'rgba(255, 255, 255, 0.32)');

  // Верхняя строка: бейдж + источник
  const topY = totalSlides > 1 ? 104 : 84;
  ctx.save();
  const safeBadge = cleanText(badge || 'НОВОСТИ').toUpperCase();
  ctx.font = `800 25px ${FONT}`;
  const bw = Math.min(contentW * 0.5, ctx.measureText(safeBadge).width + 44);
  roundRectPath(ctx, padX, topY, bw, 50, 14);
  ctx.fillStyle = accentColor;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.fillText(safeBadge, padX + 22, topY + 25, bw - 44);

  if (sourceText) {
    ctx.font = `600 24px ${FONT}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.textAlign = 'right';
    ctx.fillText(cleanText(sourceText), W - padX, topY + 25, contentW - bw - 20);
  }
  ctx.restore();

  if (totalSlides > 1 && slideIndex === 1) {
    let y = 260;
    ctx.save();
    ctx.font = `700 40px ${FONT}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'top';
    for (const l of wrapCanvasText(ctx, summary, contentW).slice(0, 5)) {
      ctx.fillText(l, padX, y);
      y += 54;
    }
    y += 48;
    const list = bullets.length > 0 ? bullets : ['Что это значит для покупателей', 'На что обратить внимание'];
    for (let i = 0; i < list.length; i++) {
      roundRectPath(ctx, padX, y, 12, 76, 6);
      ctx.fillStyle = accentColor;
      ctx.fill();
      ctx.font = `600 34px ${FONT}`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      let by = y + 4;
      for (const bl of wrapCanvasText(ctx, list[i], contentW - 44).slice(0, 3)) {
        ctx.fillText(bl, padX + 34, by);
        by += 44;
      }
      y = Math.max(y + 108, by + 36);
    }
    ctx.restore();
    return;
  }

  if (totalSlides > 1 && slideIndex === 2) {
    let y = 420;
    ctx.save();
    ctx.font = `900 54px ${FONT}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'top';
    for (const l of wrapCanvasText(ctx, cta || 'Напишите - разберём вашу ситуацию', contentW).slice(0, 4)) {
      ctx.fillText(l, padX, y);
      y += 68;
    }
    y += 70;
    roundRectPath(ctx, padX, y, contentW, 190, 28);
    ctx.fillStyle = accentColor;
    ctx.fill();
    drawAgentSignature(ctx, padX + 40, y + 66, contentW - 80, agentName, agentPhone, '#FFFFFF', '#FFFFFF', 'center');
    ctx.restore();
    return;
  }

  // Слайд 1: текст прижат к нижней части поверх кинематографичного затемнения
  ctx.save();
  const hSize = headline.length > 75 ? 54 : headline.length > 48 ? 62 : 70;
  ctx.font = `900 ${hSize}px ${FONT}`;
  const hLines = wrapCanvasText(ctx, headline, contentW).slice(0, 5);
  const sLines = totalSlides === 1 ? wrapCanvasText(ctx, summary, contentW).slice(0, 3) : [];

  const textBlockH = hLines.length * Math.round(hSize * 1.14) + (sLines.length > 0 ? 24 + sLines.length * 44 : 0);
  let y = H - 230 - textBlockH;

  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'top';
  for (const l of hLines) {
    ctx.fillText(l, padX, y);
    y += Math.round(hSize * 1.14);
  }
  if (sLines.length > 0) {
    y += 22;
    ctx.font = `500 32px ${FONT}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const l of sLines) {
      ctx.fillText(l, padX, y);
      y += 44;
    }
  }
  ctx.restore();

  if (totalSlides > 1) {
    ctx.save();
    ctx.font = `700 28px ${FONT}`;
    ctx.fillStyle = accentColor;
    ctx.fillText('Листайте дальше ->', padX, H - 104);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.textAlign = 'right';
    ctx.fillText(cleanText(agentName), W - padX, H - 104, contentW * 0.5);
    ctx.restore();
  } else {
    drawAgentSignature(ctx, padX, H - 110, contentW, agentName, agentPhone, '#FFFFFF', '#93C5FD');
  }
}

/* ═══════════════════════════════════════════════════════════════
   МАКЕТ 3: POST_CARD (Плавающая карточка поста из медиа/Telegram)
   ═══════════════════════════════════════════════════════════════ */
function renderPostCard(ctx, data) {
  const { W, H, accentColor, badge, sourceText, headline, summary, bullets, cta, agentName, agentPhone, bgImage, slideIndex, totalSlides } = data;
  const padX = 68;
  const contentW = W - padX * 2;

  // Чистый мягкий градиентный фон
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, hexToRgba(accentColor, 0.14));
  bg.addColorStop(0.5, '#EEF2F8');
  bg.addColorStop(1, '#E2E8F0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  drawProgressBars(ctx, W, padX, slideIndex, totalSlides, accentColor, 'rgba(15, 23, 42, 0.14)');

  // Плавающая белая карточка по центру
  const cardX = 56;
  const cardW = W - cardX * 2;
  const cardY = totalSlides > 1 ? 120 : 100;
  const cardH = H - 360;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 20;
  roundRectPath(ctx, cardX, cardY, cardW, cardH, 38);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Шапка карточки (аватар-инициал + источник)
  const innerPad = 48;
  const ix = cardX + innerPad;
  const iw = cardW - innerPad * 2;
  let y = cardY + 46;

  const srcName = cleanText(sourceText || 'Источник').split(' • ')[0];
  const initial = srcName.slice(0, 1).toUpperCase() || 'Н';
  ctx.save();
  ctx.beginPath();
  ctx.arc(ix + 34, y + 34, 34, 0, Math.PI * 2);
  ctx.fillStyle = accentColor;
  ctx.fill();
  ctx.font = `900 30px ${FONT}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initial, ix + 34, y + 35);

  ctx.textAlign = 'left';
  ctx.font = `800 30px ${FONT}`;
  ctx.fillStyle = '#0F172A';
  ctx.fillText(srcName, ix + 86, y + 20, iw - 100);

  ctx.font = `600 22px ${FONT}`;
  ctx.fillStyle = '#64748B';
  ctx.fillText(cleanText(badge || 'НОВОСТЬ'), ix + 86, y + 54, iw - 100);
  ctx.restore();

  y += 98;

  if (totalSlides > 1 && slideIndex === 1) {
    ctx.save();
    ctx.font = `700 36px ${FONT}`;
    ctx.fillStyle = '#0F172A';
    ctx.textBaseline = 'top';
    for (const l of wrapCanvasText(ctx, summary, iw).slice(0, 6)) {
      ctx.fillText(l, ix, y);
      y += 48;
    }
    y += 44;
    const list = bullets.length > 0 ? bullets : ['Что это значит для вас', 'На что обратить внимание'];
    for (let i = 0; i < list.length; i++) {
      roundRectPath(ctx, ix, y, iw, 118, 22);
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.font = `800 28px ${FONT}`;
      ctx.fillStyle = accentColor;
      ctx.fillText(`0${i + 1}`, ix + 24, y + 40);
      ctx.font = `600 29px ${FONT}`;
      ctx.fillStyle = '#1E293B';
      let by = y + 26;
      for (const bl of wrapCanvasText(ctx, list[i], iw - 96).slice(0, 2)) {
        ctx.fillText(bl, ix + 82, by);
        by += 38;
      }
      y += 138;
    }
    ctx.restore();
  } else if (totalSlides > 1 && slideIndex === 2) {
    ctx.save();
    ctx.font = `900 48px ${FONT}`;
    ctx.fillStyle = '#0F172A';
    ctx.textBaseline = 'top';
    for (const l of wrapCanvasText(ctx, cta || 'Напишите в ЛС - разберём вашу задачу', iw).slice(0, 4)) {
      ctx.fillText(l, ix, y);
      y += 62;
    }
    y += 64;
    roundRectPath(ctx, ix, y, iw, 240, 28);
    ctx.fillStyle = hexToRgba(accentColor, 0.08);
    ctx.fill();
    drawAgentSignature(ctx, ix + 24, y + 84, iw - 48, agentName, agentPhone, '#0F172A', accentColor, 'center');
    ctx.restore();
  } else {
    if (bgImage) {
      const imgH = totalSlides > 1 ? 660 : 520;
      drawImageCover(ctx, bgImage, ix, y, iw, imgH, 24);
      y += imgH + 40;
    }
    const hSize = headline.length > 75 ? 44 : 52;
    ctx.save();
    ctx.font = `900 ${hSize}px ${FONT}`;
    ctx.fillStyle = '#0F172A';
    ctx.textBaseline = 'top';
    for (const l of wrapCanvasText(ctx, headline, iw).slice(0, 5)) {
      if (y + hSize > cardY + cardH - 120) break;
      ctx.fillText(l, ix, y);
      y += Math.round(hSize * 1.15);
    }
    if (totalSlides === 1 && summary) {
      y += 20;
      ctx.font = `500 30px ${FONT}`;
      ctx.fillStyle = '#475569';
      for (const l of wrapCanvasText(ctx, summary, iw).slice(0, 4)) {
        if (y + 42 > cardY + cardH - 40) break;
        ctx.fillText(l, ix, y);
        y += 42;
      }
    }
    ctx.restore();
  }

  // Под карточкой — подпись риелтора
  const footY = H - 150;
  drawAgentSignature(ctx, padX, footY, contentW, agentName, agentPhone, '#0F172A', accentColor);
  if (totalSlides > 1 && slideIndex < 2) {
    ctx.save();
    ctx.font = `700 25px ${FONT}`;
    ctx.fillStyle = accentColor;
    ctx.fillText('Листайте карусель ->', padX, footY + 54);
    ctx.restore();
  } else if (cta) {
    ctx.save();
    ctx.font = `700 25px ${FONT}`;
    ctx.fillStyle = '#475569';
    ctx.fillText(cleanText(cta), padX, footY + 54, contentW);
    ctx.restore();
  }
}

/* ═══════════════════════════════════════════════════════════════
   МАКЕТ 4: MEME_POSTER (Контрастный постер для мемов и фактов)
   ═══════════════════════════════════════════════════════════════ */
function renderMemePoster(ctx, data) {
  const { W, H, badge, sourceText, headline, summary, bullets, cta, agentName, agentPhone, bgImage, slideIndex, totalSlides } = data;
  const padX = 64;
  const contentW = W - padX * 2;
  const yellow = '#FACC15';
  const dark = '#111113';

  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, W, H);

  drawProgressBars(ctx, W, padX, slideIndex, totalSlides, yellow, 'rgba(255, 255, 255, 0.25)');

  // Верхний яркий стикер
  const topY = totalSlides > 1 ? 96 : 76;
  ctx.save();
  const safeBadge = cleanText(badge || 'МЕМ ДНЯ').toUpperCase();
  ctx.font = `900 28px ${FONT}`;
  const bw = Math.min(contentW * 0.6, ctx.measureText(safeBadge).width + 48);
  roundRectPath(ctx, padX, topY, bw, 56, 16);
  ctx.fillStyle = yellow;
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.textBaseline = 'middle';
  ctx.fillText(safeBadge, padX + 24, topY + 29, bw - 48);

  if (sourceText) {
    ctx.font = `600 23px ${FONT}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.textAlign = 'right';
    ctx.fillText(cleanText(sourceText), W - padX, topY + 29, contentW - bw - 20);
  }
  ctx.restore();

  if (totalSlides > 1 && slideIndex === 1) {
    let y = 240;
    ctx.save();
    ctx.font = `800 42px ${FONT}`;
    ctx.fillStyle = yellow;
    ctx.textBaseline = 'top';
    for (const l of wrapCanvasText(ctx, summary, contentW).slice(0, 5)) {
      ctx.fillText(l, padX, y);
      y += 56;
    }
    y += 48;
    const list = bullets.length > 0 ? bullets : ['Жиза для каждого, кто искал жильё', 'С риелтором спокойнее'];
    for (const item of list) {
      roundRectPath(ctx, padX, y, contentW, 124, 24);
      ctx.fillStyle = '#1E1E22';
      ctx.fill();
      ctx.font = `700 32px ${FONT}`;
      ctx.fillStyle = '#FFFFFF';
      let by = y + 32;
      for (const bl of wrapCanvasText(ctx, item, contentW - 64).slice(0, 2)) {
        ctx.fillText(bl, padX + 32, by);
        by += 42;
      }
      y += 146;
    }
    ctx.restore();
  } else if (totalSlides > 1 && slideIndex === 2) {
    let y = 420;
    ctx.save();
    ctx.font = `900 54px ${FONT}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'top';
    for (const l of wrapCanvasText(ctx, cta || 'Сохраняй и отправляй тому, кто ищет квартиру', contentW).slice(0, 4)) {
      ctx.fillText(l, padX, y);
      y += 68;
    }
    y += 72;
    roundRectPath(ctx, padX, y, contentW, 200, 28);
    ctx.fillStyle = yellow;
    ctx.fill();
    drawAgentSignature(ctx, padX + 32, y + 70, contentW - 64, agentName, agentPhone, dark, dark, 'center');
    ctx.restore();
  } else {
    let y = topY + 96;
    const hSize = headline.length > 75 ? 50 : 58;
    ctx.save();
    ctx.font = `900 ${hSize}px ${FONT}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'top';
    for (const l of wrapCanvasText(ctx, headline, contentW).slice(0, 4)) {
      ctx.fillText(l, padX, y);
      y += Math.round(hSize * 1.15);
    }
    ctx.restore();

    y += 34;
    if (bgImage) {
      const imgH = Math.min(760, H - 280 - y);
      if (imgH > 220) {
        drawImageCover(ctx, bgImage, padX, y, contentW, imgH, 26);
        y += imgH + 34;
      }
    } else if (summary) {
      ctx.save();
      ctx.font = `600 36px ${FONT}`;
      ctx.fillStyle = yellow;
      ctx.textBaseline = 'top';
      for (const l of wrapCanvasText(ctx, summary, contentW).slice(0, 5)) {
        ctx.fillText(l, padX, y);
        y += 48;
      }
      ctx.restore();
    }
  }

  drawAgentSignature(ctx, padX, H - 120, contentW, agentName, agentPhone, '#FFFFFF', yellow);
}

/* ═══════════════════════════════════════════════════════════════
   ТОЧКА ВХОДА
   ═══════════════════════════════════════════════════════════════ */
export function renderNewsStory(canvas, options = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const {
    theme = 'editorial',
    accentColor = '#0052FF',
    badge = 'НОВОСТИ РЫНКА',
    sourceText = 'Недвижимость',
    headline = 'Главное событие рынка недвижимости',
    summary = 'Краткий разбор для покупателей и продавцов.',
    bullets = [],
    cta = 'Напишите - разберём вашу ситуацию',
    agentName = 'Ваш риелтор',
    agentPhone = '',
    bgImage = null,
    slideIndex = 0,
    totalSlides = 1,
  } = options;

  canvas.width = STORY_WIDTH;
  canvas.height = STORY_HEIGHT;

  const cleanBullets = Array.isArray(bullets)
    ? bullets.map(b => cleanText(b)).filter(Boolean).slice(0, 3)
    : [];

  const data = {
    W: STORY_WIDTH,
    H: STORY_HEIGHT,
    accentColor,
    badge,
    sourceText,
    headline,
    summary,
    bullets: cleanBullets,
    cta,
    agentName,
    agentPhone,
    bgImage,
    slideIndex,
    totalSlides,
  };

  if (theme === 'poster') return renderPoster(ctx, data);
  if (theme === 'post_card') return renderPostCard(ctx, data);
  if (theme === 'meme_poster' || theme === 'meme') return renderMemePoster(ctx, data);
  return renderEditorial(ctx, data);
}
