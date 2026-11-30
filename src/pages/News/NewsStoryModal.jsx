import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Download,
  Copy,
  Share2,
  Sparkles,
  Image as ImageIcon,
  RotateCcw,
  Check,
  Palette,
  Loader2,
  Layers,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToastContext } from '../../components/Toast';
import { formatPhone } from '../../utils/format';
import { apiFetch } from '../../lib/apiConfig';
import { getToken } from '../../lib/neon';
import {
  getConnectedSocialNetworks,
  shareBannerToSocial,
} from '../../lib/socialShare';
import {
  renderNewsStory,
  STORY_THEMES,
  STORY_ACCENT_COLORS,
} from './newsStoryRenderer';

const SLIDE_LABELS = ['1. Обложка', '2. Разбор', '3. Контакт'];

function localEditorialRefine(title, summary) {
  const cleanTitle = String(title || '').replace(/[—–]/g, '-').trim();
  const cleanSummary = String(summary || '').replace(/[—–]/g, '-').trim();
  const sentences = cleanSummary
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 14);

  const shortHeadline = cleanTitle.length > 72 ? `${cleanTitle.slice(0, 69).trim()}...` : cleanTitle;
  const shortSummary = sentences[0]
    ? (sentences[0].length > 145 ? `${sentences[0].slice(0, 142).trim()}...` : sentences[0])
    : cleanSummary;
  const bullets = sentences
    .slice(1, 4)
    .map(s => (s.length > 56 ? `${s.slice(0, 53).trim()}...` : s));

  return { shortHeadline, shortSummary, bullets };
}

export function NewsStoryModal({ item, onClose }) {
  const { state } = useApp();
  const { showToast } = useToastContext();
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const user = state.currentUser;
  const preset = item?.storyPreset || {};

  const [isCarousel, setIsCarousel] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [theme, setTheme] = useState(item?.category === 'memes' ? 'meme_poster' : 'editorial');
  const [accentColor, setAccentColor] = useState('#0052FF');
  const [badge, setBadge] = useState(preset.badge || 'НОВОСТИ РЫНКА');
  const [headline, setHeadline] = useState(preset.headline || item?.title || '');
  const [summary, setSummary] = useState(preset.summary || item?.summary || '');
  const [bulletsText, setBulletsText] = useState(
    Array.isArray(preset.bullets) ? preset.bullets.join('\n') : ''
  );
  const [cta, setCta] = useState(preset.cta || 'Напишите - разберём вашу ситуацию');
  const [agentName, setAgentName] = useState(user?.full_name || 'Ваш риелтор');
  const [agentPhone, setAgentPhone] = useState(
    user?.phone ? formatPhone(user.phone) : ''
  );
  const [bgImage, setBgImage] = useState(null);
  const [bgLoading, setBgLoading] = useState(false);
  const [isAiAdapting, setIsAiAdapting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharingNet, setSharingNet] = useState('');

  const totalSlides = isCarousel ? 3 : 1;
  const activeSlide = isCarousel ? slideIndex : 0;

  const connectedNetworks = useMemo(() => getConnectedSocialNetworks(user), [user]);

  const bullets = useMemo(
    () => bulletsText.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 3),
    [bulletsText]
  );

  const sourceText = useMemo(() => {
    const src = item?.source || 'Недвижимость';
    if (!item?.publishedAt) return src;
    try {
      const d = new Date(item.publishedAt);
      const dateStr = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
      return `${src} • ${dateStr}`;
    } catch {
      return src;
    }
  }, [item]);

  // Загружаем фото первоисточника через серверный прокси (обход CORS для Canvas)
  useEffect(() => {
    const imageUrl = item?.imageUrl;
    if (!imageUrl) {
      setBgImage(null);
      return;
    }

    let cancelled = false;
    const loadImage = (src) => {
      const img = new Image();
      img.onload = () => {
        if (!cancelled) {
          setBgImage(img);
          setBgLoading(false);
        }
      };
      img.onerror = () => {
        if (!cancelled) setBgLoading(false);
      };
      img.src = src;
    };

    if (imageUrl.startsWith('data:')) {
      loadImage(imageUrl);
      return () => { cancelled = true; };
    }

    setBgLoading(true);
    const token = getToken();
    apiFetch('/api/ai-proxy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        action: 'proxyImage',
        url: imageUrl,
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('proxy failed');
        const data = await res.json();
        if (data?.dataUrl && !cancelled) {
          loadImage(data.dataUrl);
        } else {
          throw new Error('empty dataUrl');
        }
      })
      .catch(() => {
        if (cancelled) return;
        const directImg = new Image();
        directImg.crossOrigin = 'anonymous';
        directImg.onload = () => {
          if (!cancelled) {
            setBgImage(directImg);
            setBgLoading(false);
          }
        };
        directImg.onerror = () => {
          if (!cancelled) setBgLoading(false);
        };
        directImg.src = imageUrl;
      });

    return () => { cancelled = true; };
  }, [item?.imageUrl]);

  useEffect(() => {
    let cancelled = false;
    const draw = () => {
      if (cancelled || !canvasRef.current) return;
      renderNewsStory(canvasRef.current, {
        theme,
        accentColor,
        badge,
        sourceText,
        headline,
        summary,
        bullets,
        cta,
        agentName,
        agentPhone,
        bgImage,
        slideIndex: activeSlide,
        totalSlides,
      });
    };

    draw();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(draw);
    }
    return () => { cancelled = true; };
  }, [
    theme,
    accentColor,
    badge,
    sourceText,
    headline,
    summary,
    bullets,
    cta,
    agentName,
    agentPhone,
    bgImage,
    activeSlide,
    totalSlides,
  ]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setBgImage(img);
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleAiAdapt = async () => {
    setIsAiAdapting(true);
    try {
      const token = getToken();
      const res = await apiFetch('/api/ai-proxy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          action: 'adaptNewsForStory',
          item: {
            title: headline || item?.title,
            summary: summary || item?.summary,
            category: item?.category || 'official',
            source: item?.source || '',
          },
        }),
      });
      if (!res.ok) throw new Error('Сервер вернул ошибку');
      const data = await res.json();
      if (data.badge) setBadge(data.badge);
      if (data.headline) setHeadline(data.headline);
      if (data.summary) setSummary(data.summary);
      if (Array.isArray(data.bullets)) setBulletsText(data.bullets.join('\n'));
      if (data.cta) setCta(data.cta);
      showToast(
        data.usedAi ? 'Текст улучшен через AI' : 'Применена быстрая редактура под сторис',
        'success'
      );
    } catch {
      const refined = localEditorialRefine(headline || item?.title, summary || item?.summary);
      if (refined.shortHeadline) setHeadline(refined.shortHeadline);
      if (refined.shortSummary) setSummary(refined.shortSummary);
      if (refined.bullets.length > 0) setBulletsText(refined.bullets.join('\n'));
      showToast('Применена локальная редактура под сторис', 'info');
    } finally {
      setIsAiAdapting(false);
    }
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = isCarousel
      ? `story-slide-${activeSlide + 1}-${Date.now()}.png`
      : `story-news-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    showToast(
      isCarousel ? `Слайд ${activeSlide + 1} сохранён в PNG` : 'Сторис сохранена в PNG',
      'success'
    );
  };

  const handleDownloadAllSlides = () => {
    if (!canvasRef.current) return;
    const offscreen = document.createElement('canvas');
    const ts = Date.now();
    for (let idx = 0; idx < 3; idx++) {
      renderNewsStory(offscreen, {
        theme,
        accentColor,
        badge,
        sourceText,
        headline,
        summary,
        bullets,
        cta,
        agentName,
        agentPhone,
        bgImage,
        slideIndex: idx,
        totalSlides: 3,
      });
      const link = document.createElement('a');
      link.download = `story-carousel-${idx + 1}-${ts}.png`;
      link.href = offscreen.toDataURL('image/png');
      link.click();
    }
    showToast('Все 3 слайда карусели сохранены в PNG', 'success');
  };

  const buildPostCaption = () => {
    const parts = [headline, summary];
    if (bullets.length > 0) {
      parts.push(bullets.map(b => `- ${b}`).join('\n'));
    }
    if (cta) parts.push(cta);
    if (agentPhone) parts.push(`Телефон: ${agentPhone}`);
    if (item?.source || item?.url) {
      const srcLabel = item.source || 'Первоисточник';
      parts.push(item.url ? `Источник: ${srcLabel} (${item.url})` : `Источник: ${srcLabel}`);
    }
    parts.push('#недвижимость #новостинедвижимости #риелтор');
    return parts.filter(Boolean).join('\n\n');
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(buildPostCaption());
      setCopied(true);
      showToast('Текст для поста скопирован', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Не удалось скопировать текст', 'error');
    }
  };

  const handleShareSocial = async (netId) => {
    if (!canvasRef.current) return;
    setSharingNet(netId);
    try {
      const dataUrl = canvasRef.current.toDataURL('image/png');
      const res = await shareBannerToSocial({
        networkId: netId,
        dataUrl,
        caption: buildPostCaption(),
        user,
      });
      showToast(res?.message || 'Готово к публикации в сторис', 'success');
    } catch (err) {
      showToast(err.message || 'Ошибка отправки в сторис', 'error');
    } finally {
      setSharingNet('');
    }
  };

  return (
    <div
      className="modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
        background: 'rgba(2, 6, 23, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Оформление новости в сторис"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          width: '100%',
          maxWidth: 1020,
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border)',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>
              Оформление в Сторис (9:16)
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
              Фото первоисточника подставляется автоматически - выберите 1 слайд или карусель из 3
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Переключатель 1 слайд / Карусель */}
            <div
              style={{
                display: 'inline-flex',
                padding: 3,
                borderRadius: 10,
                background: 'var(--bg)',
                border: '1px solid var(--border)',
              }}
            >
              <button
                type="button"
                onClick={() => { setIsCarousel(true); setSlideIndex(0); }}
                style={{
                  padding: '6px 11px',
                  borderRadius: 8,
                  border: 'none',
                  background: isCarousel ? 'var(--primary)' : 'transparent',
                  color: isCarousel ? '#fff' : 'var(--text-secondary)',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Layers size={13} /> Карусель (3)
              </button>
              <button
                type="button"
                onClick={() => { setIsCarousel(false); setSlideIndex(0); }}
                style={{
                  padding: '6px 11px',
                  borderRadius: 8,
                  border: 'none',
                  background: !isCarousel ? 'var(--primary)' : 'transparent',
                  color: !isCarousel ? '#fff' : 'var(--text-secondary)',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                1 слайд
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть конструктор сторис"
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 20,
            padding: 20,
            overflowY: 'auto',
          }}
        >
          {/* Preview */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            {isCarousel && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={() => setSlideIndex(i => (i + 2) % 3)}
                  aria-label="Предыдущий слайд"
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    color: 'var(--text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <ChevronLeft size={15} />
                </button>
                {SLIDE_LABELS.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 8,
                      border: `1px solid ${activeSlide === idx ? 'var(--primary)' : 'var(--border)'}`,
                      background: activeSlide === idx ? 'rgba(0, 82, 255, 0.1)' : 'var(--bg)',
                      color: activeSlide === idx ? 'var(--primary)' : 'var(--text-secondary)',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSlideIndex(i => (i + 1) % 3)}
                  aria-label="Следующий слайд"
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    color: 'var(--text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            )}

            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: 310,
                aspectRatio: '9 / 16',
                borderRadius: 18,
                overflow: 'hidden',
                border: '1px solid var(--border)',
                background: '#090d16',
                boxShadow: '0 12px 32px rgba(0,0,0,0.2)',
              }}
            >
              <canvas
                ref={canvasRef}
                style={{ width: '100%', height: '100%', display: 'block' }}
              />
              {bgLoading && (
                <div
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    padding: '4px 9px',
                    borderRadius: 999,
                    background: 'rgba(9, 13, 22, 0.78)',
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <Loader2 size={12} className="spin" /> Фото источника...
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleDownload}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Download size={16} /> Скачать PNG
              </button>
              {isCarousel && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleDownloadAllSlides}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Layers size={15} /> Все 3 слайда
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCopyCaption}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Скопировано' : 'Текст поста'}
              </button>
            </div>

            {connectedNetworks.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                {connectedNetworks.map(net => (
                  <button
                    key={net.id}
                    type="button"
                    disabled={Boolean(sharingNet)}
                    onClick={() => handleShareSocial(net.id)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 10,
                      border: `1px solid ${net.color}`,
                      background: net.bgLight,
                      color: net.color,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <Share2 size={13} />
                    {sharingNet === net.id ? 'Отправка...' : net.storyLabel}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
              <button
                type="button"
                onClick={handleAiAdapt}
                disabled={isAiAdapting}
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  border: '1px solid var(--primary)',
                  background: 'rgba(0, 82, 255, 0.08)',
                  color: 'var(--primary)',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {isAiAdapting ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
                {isAiAdapting ? 'Улучшаем...' : 'Улучшить текст'}
              </button>

              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => fileInputRef.current?.click()}
                  style={{ fontSize: 12, padding: '7px 12px', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  <ImageIcon size={14} /> Заменить фото
                </button>
                {bgImage && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setBgImage(null)}
                    title="Убрать фото"
                    style={{ fontSize: 12, padding: '7px 10px' }}
                  >
                    <RotateCcw size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Theme & Color */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {STORY_THEMES.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: `1px solid ${theme === t.id ? 'var(--primary)' : 'var(--border)'}`,
                      background: theme === t.id ? 'var(--primary)' : 'var(--bg)',
                      color: theme === t.id ? '#fff' : 'var(--text-secondary)',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Palette size={14} color="var(--text-muted)" />
                {STORY_ACCENT_COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Цвет акцента ${color}`}
                    onClick={() => setAccentColor(color)}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: color,
                      border: accentColor === color ? '2.5px solid var(--text)' : '1px solid rgba(148,163,184,0.4)',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Бейдж рубрики
              </label>
              <input
                type="text"
                className="form-input"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                maxLength={28}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Заголовок сторис
              </label>
              <textarea
                className="form-input"
                rows={2}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Суть новости / панчлайн
              </label>
              <textarea
                className="form-input"
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Ключевые тезисы (по одному в строке, до 3)
              </label>
              <textarea
                className="form-input"
                rows={3}
                value={bulletsText}
                onChange={(e) => setBulletsText(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Призыв к действию (CTA)
              </label>
              <input
                type="text"
                className="form-input"
                value={cta}
                onChange={(e) => setCta(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  Имя риелтора
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  Телефон
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={agentPhone}
                  onChange={(e) => setAgentPhone(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
