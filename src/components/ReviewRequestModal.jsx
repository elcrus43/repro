import React, { useState, useEffect, useMemo } from 'react';
import { X, Star, Copy, Check, Send, MessageCircle } from 'lucide-react';
import { useToastContext } from './Toast';
import { stripPhone } from '../utils/format';
import { getClientSalutation } from '../utils/birthdayGreetingGenerator';
import {
  REVIEW_GREETINGS,
  buildClientRenderedServices,
  buildReviewRequestText,
} from '../utils/reviewRequestGenerator';

export function ReviewRequestModal({
  isOpen,
  onClose,
  client,
  deals = [],
  properties = [],
  crossServices = [],
}) {
  const { toast } = useToastContext();
  const [greetingId, setGreetingId] = useState('dobry_den');
  const [usePatronymic, setUsePatronymic] = useState(false);

  const renderedServices = useMemo(() => {
    return buildClientRenderedServices({ client, deals, properties, crossServices });
  }, [client, deals, properties, crossServices]);

  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [customService, setCustomService] = useState('');
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);

  const salutation = useMemo(() => getClientSalutation(client?.full_name || ''), [client?.full_name]);

  // Автовыбор первой оказанной услуги при открытии
  useEffect(() => {
    if (!isOpen) return;
    if (renderedServices.length > 0) {
      setSelectedServiceId(prev =>
        renderedServices.some(item => item.id === prev) ? prev : renderedServices[0].id
      );
    } else {
      setSelectedServiceId('custom');
    }
  }, [isOpen, renderedServices]);

  useEffect(() => {
    if (!isOpen) return;
    const selectedItem = renderedServices.find(item => item.id === selectedServiceId) || null;
    const text = buildReviewRequestText({
      client,
      greetingId,
      usePatronymic,
      selectedItem,
      customService: selectedServiceId === 'custom' ? customService : '',
    });
    setMessageText(text);
  }, [isOpen, client, greetingId, usePatronymic, renderedServices, selectedServiceId, customService]);

  if (!isOpen || !client) return null;

  const cleanPatronymic = salutation.greetingName && salutation.greetingName !== 'Уважаемый клиент'
    ? salutation.greetingName.replace(/^Уважаем(ый|ая)\s+/i, '')
    : '';

  const copyTextSafely = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch {
        return false;
      }
    }
  };

  const handleCopy = async () => {
    const ok = await copyTextSafely(messageText);
    if (ok) {
      setCopied(true);
      toast.success('Текст запроса отзыва скопирован');
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Не удалось скопировать текст');
    }
  };

  const handleSendWhatsApp = () => {
    if (!client.phone) {
      toast.error('У клиента не указан номер телефона');
      return;
    }
    const clean = stripPhone(client.phone);
    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(messageText)}`, '_blank', 'noopener,noreferrer');
  };

  const handleSendTelegram = async () => {
    if (!client.phone) {
      toast.error('У клиента не указан номер телефона');
      return;
    }
    await copyTextSafely(messageText);
    const clean = stripPhone(client.phone);
    window.open(`https://t.me/+${clean}`, '_blank', 'noopener,noreferrer');
    toast.info('Текст скопирован! Открываем Telegram');
  };

  const handleSendMax = async () => {
    await copyTextSafely(messageText);
    window.open('https://web.max.ru/', '_blank', 'noopener,noreferrer');
    toast.info('Текст скопирован! Откройте чат с клиентом в web.max.ru и вставьте сообщение');
  };

  const handleSendSms = () => {
    if (!client.phone) {
      toast.error('У клиента не указан номер телефона');
      return;
    }
    const clean = stripPhone(client.phone);
    window.location.href = `sms:+${clean}?body=${encodeURIComponent(messageText)}`;
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        zIndex: 2100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 620,
          maxHeight: '92vh',
          background: 'var(--surface)',
          borderRadius: 24,
          boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 12,
              background: 'rgba(245, 158, 11, 0.12)', color: '#d97706',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Star size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>
                Запросить отзыв
              </h3>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span>{client.full_name || 'Клиент'}</span>
                {client.phone && (() => {
                  const d = stripPhone(client.phone);
                  const ten = d.length === 11 && d.startsWith('7') ? d.slice(1) : d;
                  return (
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyTextSafely(ten);
                        if (ok) toast.success(`Номер ${ten} скопирован (без +7)`);
                      }}
                      title="Скопировать 10 цифр номера (удобно для вставки в MAX)"
                      style={{
                        border: '1px solid var(--border)',
                        background: 'var(--bg-light)',
                        color: 'var(--primary)',
                        borderRadius: 6,
                        padding: '1px 6px',
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      +7 {ten} (копировать)
                    </button>
                  );
                })()}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              width: 34, height: 34, borderRadius: 10, border: '1px solid var(--border)',
              background: 'var(--bg-light)', color: 'var(--text)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Приветствие */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Приветствие
              </label>
              {cleanPatronymic && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={usePatronymic}
                    onChange={e => setUsePatronymic(e.target.checked)}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  По имени-отчеству ({cleanPatronymic})
                </label>
              )}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {REVIEW_GREETINGS.map(g => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGreetingId(g.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 10,
                    border: greetingId === g.id ? '1px solid var(--primary)' : '1px solid var(--border)',
                    background: greetingId === g.id ? 'var(--primary)' : 'var(--bg-light)',
                    color: greetingId === g.id ? '#fff' : 'var(--text)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Выбор из реально оказанных клиенту услуг / сделок / договоров */}
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
              Оказанные клиенту услуги и сделки ({renderedServices.length})
            </label>

            {renderedServices.length === 0 && (
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                У клиента пока нет зафиксированных сделок, договоров или кросс-услуг - укажите вручную или оставьте без уточнения.
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {renderedServices.map(item => {
                const isSelected = selectedServiceId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedServiceId(item.id)}
                    style={{
                      textAlign: 'left',
                      padding: '8px 12px',
                      borderRadius: 12,
                      border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border)',
                      background: isSelected ? 'rgba(0, 82, 255, 0.08)' : 'var(--bg-light)',
                      color: 'var(--text)',
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.label}
                    </span>
                    <span style={{
                      fontSize: 10.5,
                      padding: '2px 7px',
                      borderRadius: 6,
                      background: isSelected ? 'var(--primary)' : 'var(--surface)',
                      color: isSelected ? '#fff' : 'var(--text-secondary)',
                      flexShrink: 0,
                    }}>
                      {item.badge}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setSelectedServiceId('custom')}
                style={{
                  textAlign: 'left',
                  padding: '8px 12px',
                  borderRadius: 12,
                  border: selectedServiceId === 'custom' ? '1px solid var(--primary)' : '1px dashed var(--border)',
                  background: selectedServiceId === 'custom' ? 'rgba(0, 82, 255, 0.08)' : 'transparent',
                  color: selectedServiceId === 'custom' ? 'var(--primary)' : 'var(--text-secondary)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                + Свой вариант / без указания услуги
              </button>
            </div>

            {selectedServiceId === 'custom' && (
              <input
                type="text"
                value={customService}
                onChange={e => setCustomService(e.target.value)}
                placeholder="Например: подбор квартиры или оформление ипотеки (можно оставить пустым)"
                style={{
                  width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 12,
                  border: '1px solid var(--border)', background: 'var(--bg-light)',
                  color: 'var(--text)', fontSize: 13, marginTop: 8,
                }}
              />
            )}
          </div>

          {/* Итоговый текст */}
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
              Текст сообщения (можно отредактировать)
            </label>
            <textarea
              rows={11}
              value={messageText}
              onChange={e => setMessageText(e.target.value)}
              style={{
                width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: 14,
                border: '1px solid var(--border)', background: 'var(--bg-light)',
                color: 'var(--text)', fontSize: 12.5, lineHeight: 1.45, resize: 'vertical',
              }}
            />
          </div>

          {/* Кнопки отправки */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 6 }}>
            <button
              type="button"
              onClick={handleCopy}
              className="btn btn-primary"
              style={{ borderRadius: 12, height: 40, padding: '0 14px', fontSize: 12.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Скопировано' : 'Копировать'}
            </button>
            <button
              type="button"
              onClick={handleSendWhatsApp}
              style={{
                borderRadius: 12, height: 40, padding: '0 14px', fontSize: 12.5, fontWeight: 600,
                border: '1px solid rgba(34, 197, 94, 0.35)', background: 'rgba(34, 197, 94, 0.12)',
                color: '#15803d', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
              }}
            >
              <MessageCircle size={15} /> WhatsApp
            </button>
            <button
              type="button"
              onClick={handleSendTelegram}
              style={{
                borderRadius: 12, height: 40, padding: '0 14px', fontSize: 12.5, fontWeight: 600,
                border: '1px solid rgba(2, 132, 199, 0.35)', background: 'rgba(2, 132, 199, 0.12)',
                color: '#0284c7', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
              }}
            >
              <Send size={15} /> Telegram
            </button>
            <button
              type="button"
              onClick={handleSendMax}
              style={{
                borderRadius: 12, height: 40, padding: '0 14px', fontSize: 12.5, fontWeight: 600,
                border: '1px solid rgba(99, 102, 241, 0.35)', background: 'rgba(99, 102, 241, 0.12)',
                color: '#4f46e5', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
              }}
            >
              <MessageCircle size={15} /> MAX
            </button>
            <button
              type="button"
              onClick={handleSendSms}
              className="btn btn-secondary"
              style={{ borderRadius: 12, height: 40, padding: '0 14px', fontSize: 12.5, fontWeight: 600 }}
            >
              SMS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
