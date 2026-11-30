/**
 * src/pages/News/newsStoryRenderer.js
 *
 * Canvas-рендерер сторис (1080x1920, 9:16) для новостей, мемов и фактов о недвижимости.
 * Поддерживает одиночный слайд и 3-слайдовую карусель с акцентом на фото первоисточника.
 * Использует фирменный шрифт 'Medeo Sans' и дефис '-' вместо длинного тире.
 */

export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

export const STORY_THEMES = [
  { id: 'dark', label: 'Тёмная' },
  { id: 'brand', label: 'Бренд' },
  { id: 'light', label: 'Светлая' },
  { id: 'meme', label: 'Мем-стиль' },
];

export const STORY_ACCENT_COLORS = [
  '#0052FF',
  '#0ea5e9',
  '#10b981',
  '#f97316',
  '#ef4444',
  '#8b5cf6',
  '#eab308',
];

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

function safeRoundRect(ctx, x, y, w, h, r = 0) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function wrapCanvasText(ctx, text, maxWidth) {
  const clean = String(text || '').replace(/[—–]/g, '-').trim();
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

function drawCoverImage(ctx, img, x, y, w, h) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const ratio = Math.max(w / iw, h / ih);
  const shiftX = x + (w - iw * ratio) / 2;
  const shiftY = y + (h - ih * ratio) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, 0, 0, iw, ih, shiftX, shiftY, iw * ratio, ih * ratio);
  ctx.restore();
}

function getThemeColors(theme, accentColor) {
  const isLight = theme === 'light';
  const isBrand = theme === 'brand';
  const isMeme = theme === 'meme';

  return {
    isLight,
    isBrand,
    isMeme,
    bgTop: isLight ? '#f8fafc' : isBrand ? accentColor : isMeme ? '#18181b' : '#0b1120',
    bgBottom: isLight ? '#e2e8f0' : isBrand ? '#090d16' : isMeme ? '#09090b' : '#030712',
    solidFade: isLight ? '#f1f5f9' : isMeme ? '#121215' : '#080c18',
    textPrimary: isLight ? '#0f172a' : '#ffffff',
    textSecondary: isLight ? '#334155' : 'rgba(255, 255, 255, 0.88)',
    textMuted: isLight ? 'rgba(15, 23, 42, 0.62)' : 'rgba(255, 255, 255, 0.68)',
    cardBg: isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(255, 255, 255, 0.08)',
    cardBorder: isLight ? 'rgba(15, 23, 42, 0.1)' : 'rgba(255, 255, 255, 0.16)',
    pillBg: isMeme ? '#facc15' : accentColor,
    pillText: isMeme ? '#09090b' : '#ffffff',
    phoneColor: isLight ? accentColor : isMeme ? '#facc15' : '#93c5fd',
  };
}

function drawBaseBackground(ctx, W, H, colors, accentColor) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, colors.bgTop);
  grad.addColorStop(1, colors.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  const glow1 = ctx.createRadialGradient(W * 0.86, H * 0.14, 20, W * 0.86, H * 0.14, 540);
  glow1.addColorStop(0, hexToRgba(accentColor, colors.isLight ? 0.16 : 0.32));
  glow1.addColorStop(1, 'transparent');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W * 0.14, H * 0.84, 20, W * 0.14, H * 0.84, 480);
  glow2.addColorStop(0, hexToRgba(accentColor, colors.isLight ? 0.12 : 0.2));
  glow2.addColorStop(1, 'transparent');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawSlideProgress(ctx, W, padX, slideIndex, totalSlides, colors) {
  if (totalSlides <= 1) return;
  const gap = 14;
  const barW = (W - padX * 2 - gap * (totalSlides - 1)) / totalSlides;
  const y = 52;
  for (let i = 0; i < totalSlides; i++) {
    ctx.save();
    safeRoundRect(ctx, padX + i * (barW + gap), y, barW, 8, 4);
    ctx.fillStyle = i === slideIndex
      ? (colors.isMeme ? '#facc15' : '#ffffff')
      : 'rgba(255, 255, 255, 0.34)';
    ctx.fill();
    ctx.restore();
  }
}

function drawBadgeAndSource(ctx, W, padX, y, badge, sourceText, colors, font, overPhoto = false) {
  const contentW = W - padX * 2;
  const safeBadge = String(badge || 'НОВОСТИ').toUpperCase().replace(/[—–]/g, '-');
  ctx.font = `800 26px ${font}`;
  const badgeTextW = ctx.measureText(safeBadge).width;
  const badgeW = Math.min(contentW * 0.52, badgeTextW + 48);
  const badgeH = 54;

  ctx.save();
  safeRoundRect(ctx, padX, y, badgeW, badgeH, 27);
  ctx.fillStyle = colors.pillBg;
  ctx.fill();
  ctx.fillStyle = colors.pillText;
  ctx.textBaseline = 'middle';
  ctx.fillText(safeBadge, padX + 24, y + badgeH / 2 + 1, badgeW - 48);
  ctx.restore();

  if (sourceText) {
    ctx.save();
    ctx.font = `600 24px ${font}`;
    ctx.fillStyle = overPhoto ? 'rgba(255, 255, 255, 0.92)' : colors.textMuted;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillText(
      String(sourceText).replace(/[—–]/g, '-'),
      W - padX,
      y + badgeH / 2 + 1,
      contentW - badgeW - 20
    );
    ctx.restore();
  }

  return y + badgeH;
}

function drawHeroPhotoBlock(ctx, W, photoH, bgImage, colors) {
  drawCoverImage(ctx, bgImage, 0, 0, W, photoH);

  // Лёгкое затемнение сверху под индикаторы карусели
  const topScrim = ctx.createLinearGradient(0, 0, 0, 170);
  topScrim.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  topScrim.addColorStop(1, 'transparent');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, W, 170);

  // Мягкий градиентный переход в цвет фона снизу фото
  const bottomFade = ctx.createLinearGradient(0, photoH - 280, 0, photoH);
  bottomFade.addColorStop(0, 'transparent');
  bottomFade.addColorStop(0.65, hexToRgba(colors.solidFade, 0.72));
  bottomFade.addColorStop(1, colors.solidFade);
  ctx.fillStyle = bottomFade;
  ctx.fillRect(0, photoH - 280, W, 280);
}

function drawFooterContacts(ctx, W, padX, footerY, cta, agentName, agentPhone, colors, font, showSourceNote = '') {
  const contentW = W - padX * 2;
  if (cta) {
    ctx.save();
    safeRoundRect(ctx, padX, footerY, contentW, 88, 24);
    ctx.fillStyle = colors.pillBg;
    ctx.fill();

    ctx.font = `700 29px ${font}`;
    ctx.fillStyle = colors.pillText;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(String(cta).replace(/[—–]/g, '-'), W / 2, footerY + 44, contentW - 44);
    ctx.restore();
  }

  const contactY = cta ? footerY + 126 : footerY + 40;
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = `800 32px ${font}`;
  ctx.fillStyle = colors.textPrimary;
  ctx.fillText(String(agentName || 'Риелтор').replace(/[—–]/g, '-'), padX, contactY, contentW * 0.54);

  if (agentPhone) {
    ctx.font = `700 32px ${font}`;
    ctx.fillStyle = colors.phoneColor;
    ctx.textAlign = 'right';
    ctx.fillText(String(agentPhone).replace(/[—–]/g, '-'), W - padX, contactY, contentW * 0.44);
  }
  ctx.restore();

  if (showSourceNote) {
    ctx.save();
    ctx.font = `500 22px ${font}`;
    ctx.fillStyle = colors.textMuted;
    ctx.textAlign = 'center';
    ctx.fillText(String(showSourceNote).replace(/[—–]/g, '-'), W / 2, contactY + 56, contentW);
    ctx.restore();
  }
}

export function renderNewsStory(canvas, options = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const {
    theme = 'dark',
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

  const W = STORY_WIDTH;
  const H = STORY_HEIGHT;
  canvas.width = W;
  canvas.height = H;

  const font = "'Medeo Sans', 'Inter', system-ui, sans-serif";
  const padX = 72;
  const contentW = W - padX * 2;
  const colors = getThemeColors(theme, accentColor);
  const cleanBullets = Array.isArray(bullets)
    ? bullets.map(b => String(b || '').replace(/[—–]/g, '-').trim()).filter(Boolean).slice(0, 3)
    : [];

  drawBaseBackground(ctx, W, H, colors, accentColor);

  // ─── СЛАЙД 2 КАРУСЕЛИ: Суть и разбор тезисов ───
  if (totalSlides > 1 && slideIndex === 1) {
    if (bgImage) {
      drawCoverImage(ctx, bgImage, 0, 0, W, H);
      ctx.fillStyle = colors.isLight ? 'rgba(248, 250, 252, 0.9)' : 'rgba(8, 12, 24, 0.86)';
      ctx.fillRect(0, 0, W, H);
    }

    drawSlideProgress(ctx, W, padX, slideIndex, totalSlides, colors);
    let cursorY = drawBadgeAndSource(ctx, W, padX, 112, 'РАЗБОР НОВОСТИ', sourceText, colors, font, false);
    cursorY += 46;

    // Суть новости
    ctx.font = `700 42px ${font}`;
    const summaryLines = wrapCanvasText(ctx, summary, contentW).slice(0, 5);
    ctx.save();
    ctx.fillStyle = colors.textPrimary;
    ctx.textBaseline = 'top';
    for (const line of summaryLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += 54;
    }
    ctx.restore();

    cursorY += 40;

    // Нумерованные карточки тезисов
    const listBullets = cleanBullets.length > 0
      ? cleanBullets
      : ['Ключевые выводы для покупателей и продавцов', 'На что обратить внимание перед сделкой'];

    for (let i = 0; i < listBullets.length; i++) {
      ctx.font = `600 32px ${font}`;
      const bLines = wrapCanvasText(ctx, listBullets[i], contentW - 140).slice(0, 3);
      const boxH = Math.max(120, bLines.length * 44 + 56);

      ctx.save();
      safeRoundRect(ctx, padX, cursorY, contentW, boxH, 28);
      ctx.fillStyle = colors.cardBg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = colors.cardBorder;
      ctx.stroke();

      // Номер тезиса
      safeRoundRect(ctx, padX + 26, cursorY + 28, 64, 64, 18);
      ctx.fillStyle = colors.pillBg;
      ctx.fill();
      ctx.font = `800 28px ${font}`;
      ctx.fillStyle = colors.pillText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`0${i + 1}`, padX + 58, cursorY + 60);

      // Текст тезиса
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `600 32px ${font}`;
      ctx.fillStyle = colors.textPrimary;
      let ty = cursorY + 34;
      for (const bl of bLines) {
        ctx.fillText(bl, padX + 114, ty);
        ty += 44;
      }
      ctx.restore();

      cursorY += boxH + 24;
    }

    // Подсказка листания
    ctx.save();
    ctx.font = `700 28px ${font}`;
    ctx.fillStyle = colors.textMuted;
    ctx.textAlign = 'center';
    ctx.fillText('Вывод и контакты на следующем слайде ->', W / 2, H - 140);
    ctx.restore();
    return;
  }

  // ─── СЛАЙД 3 КАРУСЕЛИ: Вывод, CTA и Контакты ───
  if (totalSlides > 1 && slideIndex === 2) {
    if (bgImage) {
      drawCoverImage(ctx, bgImage, 0, 0, W, H);
      ctx.fillStyle = colors.isLight ? 'rgba(248, 250, 252, 0.92)' : 'rgba(8, 12, 24, 0.88)';
      ctx.fillRect(0, 0, W, H);
    }

    drawSlideProgress(ctx, W, padX, slideIndex, totalSlides, colors);
    let cursorY = drawBadgeAndSource(ctx, W, padX, 112, 'КОММЕНТАРИЙ ЭКСПЕРТА', sourceText, colors, font, false);
    cursorY += 70;

    // Короткое напоминание заголовка
    ctx.font = `800 44px ${font}`;
    const hLines = wrapCanvasText(ctx, headline, contentW).slice(0, 3);
    ctx.save();
    ctx.fillStyle = colors.textPrimary;
    ctx.textBaseline = 'top';
    for (const line of hLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += 56;
    }
    ctx.restore();

    cursorY += 48;

    // Карточка визитки риелтора
    const cardH = 420;
    ctx.save();
    safeRoundRect(ctx, padX, cursorY, contentW, cardH, 36);
    ctx.fillStyle = colors.cardBg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = colors.cardBorder;
    ctx.stroke();

    ctx.font = `600 32px ${font}`;
    ctx.fillStyle = colors.textSecondary;
    ctx.textBaseline = 'top';
    const ctaLines = wrapCanvasText(ctx, cta || 'Напишите в ЛС - подберём лучшее решение под вашу задачу', contentW - 88).slice(0, 3);
    let cy = cursorY + 56;
    for (const line of ctaLines) {
      ctx.fillText(line, padX + 44, cy);
      cy += 44;
    }

    ctx.font = `800 44px ${font}`;
    ctx.fillStyle = colors.textPrimary;
    ctx.fillText(String(agentName || 'Ваш риелтор').replace(/[—–]/g, '-'), padX + 44, cursorY + 236, contentW - 88);

    if (agentPhone) {
      ctx.font = `800 46px ${font}`;
      ctx.fillStyle = colors.phoneColor;
      ctx.fillText(String(agentPhone).replace(/[—–]/g, '-'), padX + 44, cursorY + 306, contentW - 88);
    }
    ctx.restore();

    drawFooterContacts(
      ctx,
      W,
      padX,
      H - 250,
      cta,
      agentName,
      agentPhone,
      colors,
      font,
      sourceText ? `Первоисточник: ${sourceText}` : ''
    );
    return;
  }

  // ─── СЛАЙД 1 (Обложка карусели ИЛИ одиночная сторис) ───
  if (bgImage) {
    // Editorial-макет с чётким фото первоисточника сверху
    const photoH = totalSlides > 1 ? 1020 : 780;
    drawHeroPhotoBlock(ctx, W, photoH, bgImage, colors);

    // Заливаем нижнюю часть цветом solidFade для чистого бесшовного перехода
    ctx.fillStyle = colors.solidFade;
    ctx.fillRect(0, photoH, W, H - photoH);

    drawSlideProgress(ctx, W, padX, slideIndex, totalSlides, colors);

    const badgeY = photoH - 96;
    drawBadgeAndSource(ctx, W, padX, badgeY, badge, sourceText, colors, font, true);

    let cursorY = photoH + 22;

    if (totalSlides > 1) {
      // Обложка карусели: крупный заголовок + приглашение листать
      const headlineSize = headline.length > 75 ? 58 : headline.length > 48 ? 66 : 74;
      ctx.font = `900 ${headlineSize}px ${font}`;
      const headlineLines = wrapCanvasText(ctx, headline, contentW).slice(0, 5);
      const lineH = Math.round(headlineSize * 1.15);

      ctx.save();
      ctx.fillStyle = colors.textPrimary;
      ctx.textBaseline = 'top';
      for (const line of headlineLines) {
        ctx.fillText(line, padX, cursorY);
        cursorY += lineH;
      }
      ctx.restore();

      drawFooterContacts(
        ctx,
        W,
        padX,
        H - 250,
        'Листайте карусель - разбор внутри ->',
        agentName,
        agentPhone,
        colors,
        font
      );
      return;
    }

    // Одиночный слайд с фото сверху: заголовок + карточка сути + футер
    const headlineSize = headline.length > 75 ? 50 : headline.length > 50 ? 56 : 62;
    ctx.font = `900 ${headlineSize}px ${font}`;
    const headlineLines = wrapCanvasText(ctx, headline, contentW).slice(0, 4);
    const headlineLineH = Math.round(headlineSize * 1.16);

    ctx.save();
    ctx.fillStyle = colors.textPrimary;
    ctx.textBaseline = 'top';
    for (const line of headlineLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += headlineLineH;
    }
    ctx.restore();

    cursorY += 26;

    // Суть + до 2 буллитов
    ctx.font = `500 32px ${font}`;
    const summaryLines = wrapCanvasText(ctx, summary, contentW - 76).slice(0, 4);
    const shortBullets = cleanBullets.slice(0, 2);
    ctx.font = `600 28px ${font}`;
    const wrappedBullets = shortBullets.map(b => wrapCanvasText(ctx, b, contentW - 116).slice(0, 2));
    const bulletsH = wrappedBullets.reduce((acc, lines) => acc + lines.length * 38 + 16, 0);
    const cardH = Math.min(H - 280 - cursorY, 32 * 2 + summaryLines.length * 44 + (shortBullets.length > 0 ? 22 + bulletsH : 0));

    if (cardH > 120) {
      ctx.save();
      safeRoundRect(ctx, padX, cursorY, contentW, cardH, 30);
      ctx.fillStyle = colors.cardBg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = colors.cardBorder;
      ctx.stroke();

      safeRoundRect(ctx, padX, cursorY + 24, 9, cardH - 48, 4);
      ctx.fillStyle = colors.pillBg;
      ctx.fill();
      ctx.restore();

      let innerY = cursorY + 32;
      ctx.save();
      ctx.font = `500 32px ${font}`;
      ctx.fillStyle = colors.textSecondary;
      ctx.textBaseline = 'top';
      for (const line of summaryLines) {
        if (innerY + 44 > cursorY + cardH - 16) break;
        ctx.fillText(line, padX + 42, innerY);
        innerY += 44;
      }

      if (wrappedBullets.length > 0 && innerY + 50 < cursorY + cardH) {
        innerY += 16;
        ctx.font = `600 28px ${font}`;
        for (const bLines of wrappedBullets) {
          if (innerY + 38 > cursorY + cardH - 12) break;
          ctx.beginPath();
          ctx.arc(padX + 52, innerY + 16, 6, 0, Math.PI * 2);
          ctx.fillStyle = colors.pillBg;
          ctx.fill();
          ctx.fillStyle = colors.textPrimary;
          for (const bl of bLines) {
            if (innerY + 38 > cursorY + cardH - 12) break;
            ctx.fillText(bl, padX + 74, innerY);
            innerY += 38;
          }
          innerY += 12;
        }
      }
      ctx.restore();
    }

    drawFooterContacts(ctx, W, padX, H - 250, cta, agentName, agentPhone, colors, font);
    return;
  }

  // ─── Макет без фото (типографика + карточка) ───
  drawSlideProgress(ctx, W, padX, slideIndex, totalSlides, colors);
  let cursorY = drawBadgeAndSource(ctx, W, padX, 130, badge, sourceText, colors, font, false);
  cursorY += 56;

  const headlineSize = headline.length > 75 ? 58 : headline.length > 50 ? 66 : 74;
  ctx.font = `900 ${headlineSize}px ${font}`;
  const headlineLines = wrapCanvasText(ctx, headline, contentW).slice(0, 5);
  const headlineLineH = Math.round(headlineSize * 1.16);

  ctx.save();
  ctx.fillStyle = colors.textPrimary;
  ctx.textBaseline = 'top';
  for (const line of headlineLines) {
    ctx.fillText(line, padX, cursorY);
    cursorY += headlineLineH;
  }
  ctx.restore();

  cursorY += 42;

  ctx.font = `500 36px ${font}`;
  const summaryLines = wrapCanvasText(ctx, summary, contentW - 88).slice(0, 5);
  ctx.font = `600 31px ${font}`;
  const wrappedBullets = cleanBullets.map(b => wrapCanvasText(ctx, b, contentW - 132).slice(0, 2));
  const bulletsHeight = wrappedBullets.reduce((acc, lines) => acc + lines.length * 42 + 22, 0);

  const cardPaddingY = 42;
  const cardInnerH = summaryLines.length * 50 + (cleanBullets.length > 0 ? 34 + bulletsHeight : 0);
  const cardH = Math.max(180, cardPaddingY * 2 + cardInnerH);

  ctx.save();
  safeRoundRect(ctx, padX, cursorY, contentW, cardH, 34);
  ctx.fillStyle = colors.cardBg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = colors.cardBorder;
  ctx.stroke();

  safeRoundRect(ctx, padX, cursorY + 28, 10, cardH - 56, 5);
  ctx.fillStyle = colors.pillBg;
  ctx.fill();
  ctx.restore();

  let innerY = cursorY + cardPaddingY;
  ctx.save();
  ctx.font = `500 36px ${font}`;
  ctx.fillStyle = colors.textSecondary;
  ctx.textBaseline = 'top';
  for (const line of summaryLines) {
    ctx.fillText(line, padX + 48, innerY);
    innerY += 50;
  }

  if (wrappedBullets.length > 0) {
    innerY += 26;
    ctx.font = `600 31px ${font}`;
    for (const bLines of wrappedBullets) {
      ctx.beginPath();
      ctx.arc(padX + 58, innerY + 18, 7, 0, Math.PI * 2);
      ctx.fillStyle = colors.pillBg;
      ctx.fill();

      ctx.fillStyle = colors.textPrimary;
      for (const bl of bLines) {
        ctx.fillText(bl, padX + 84, innerY);
        innerY += 42;
      }
      innerY += 18;
    }
  }
  ctx.restore();

  drawFooterContacts(
    ctx,
    W,
    padX,
    H - 270,
    totalSlides > 1 ? 'Листайте карусель - разбор внутри ->' : cta,
    agentName,
    agentPhone,
    colors,
    font
  );
}
