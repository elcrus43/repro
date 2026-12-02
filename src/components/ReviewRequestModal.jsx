import React, { useState, useEffect, useMemo } from 'react';
import { X, Star, Copy, Check, Send, MessageCircle } from 'lucide-react';
import { useToastContext } from './Toast';
import { stripPhone } from '../utils/format';
import { getClientSalutation } from '../utils/birthdayGreetingGenerator';
import {
  REVIEW_GREETINGS,
  REVIEW_SERVICES,
  buildReviewRequestText,
} from '../utils/reviewRequestGenerator';

export function ReviewRequestModal({ isOpen, onClose, client, deals = [], properties = [] }) {
  const { toast } = useToastContext();
  const [greetingId, setGreetingId] = useState('dobry_den');
  const [usePatronymic, setUsePatronymic] = useState(false);
  const [sourceMode, setSourceMode] = useState(deals.length > 0 ? 'deal' : 'service');
  const [selectedDealId, setSelectedDealId] = useState(deals[0]?.id || '');
  const [serviceId, setServiceId] = useState('purchase');
  const [customService, setCustomService] = useState('');
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);

  const salutation = useMemo(() => getClientSalutation(client?.full_name || ''), [client?.full_name]);

  const dealOptions = useMemo(() => {
    return (deals || []).map(d => {
      const prop = (properties || []).find(p => p.id === d.property_id);
      const label = d.title || prop?.address || prop?.city || 'Сделка';
      return { id: d.id, label };
    });
  }, [deals, properties]);

  useEffect(() => {
    if (!isOpen) return;
    if (deals.length > 0 && !selectedDealId) {
      setSelectedDealId(deals[0].id);
    }
  }, [isOpen, deals, selectedDealId]);

  useEffect(() => {
    if (!isOpen) return;
    const selectedDealTitle = sourceMode === 'deal'
      ? (dealOptions.find(d => d.id === selectedDealId)?.label || '')
      : '';

    const text = buildReviewRequestText({
      client,
      greetingId,
      usePatronymic,
      serviceId: sourceMode === 'service' ? serviceId : 'purchase',
      customService,
      selectedDealTitle,
    });
    setMessageText(text);
  }, [isOpen, client, greetingId, usePatronymic, sourceMode, selectedDealId, dealOptions, serviceId, customService]);

  if (!isOpen || !client) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      toast.success('Текст запроса отзыва скопирован');
      setTimeout(() => setCopied(false), 2000);
    } catch {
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

  const handleSendTelegram = () => {
    if (!client.phone) {
      toast.error('У клиента не указан номер телефона');
      return;
    }
    navigator.clipboard?.writeText(messageText);
    const clean = stripPhone(client.phone);
    window.open(`https://t.me/+${clean}`, '_blank', 'noopener,noreferrer');
    toast.info('Текст скопирован! Открываем Telegram');
  };

  const handleSendMax = () => {
    navigator.clipboard?.writeText(messageText);
    window.open('https://max.ru/', '_blank', 'noopener,noreferrer');
    toast.info('Текст скопирован! Открываем мессенджер MAX');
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
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {client.full_name || 'Клиент'}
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
              {salutation.greetingName && salutation.greetingName !== 'Уважаемый клиент' && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={usePatronymic}
                    onChange={e => setUsePatronymic(e.target.checked)}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  По имени-отчеству ({salutation.greetingName})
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

          {/* Выбор услуги или сделки */}
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <button
                type="button"
                onClick={() => setSourceMode('service')}
                style={{
                  padding: '6px 12px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  border: sourceMode === 'service' ? '1px solid var(--primary)' : '1px solid var(--border)',
                  background: sourceMode === 'service' ? 'rgba(0, 82, 255, 0.1)' : 'var(--bg-light)',
                  color: sourceMode === 'service' ? 'var(--primary)' : 'var(--text-secondary)',
                }}
              >
                Выбрать услугу
              </button>
              {dealOptions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSourceMode('deal')}
                  style={{
                    padding: '6px 12px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    border: sourceMode === 'deal' ? '1px solid var(--primary)' : '1px solid var(--border)',
                    background: sourceMode === 'deal' ? 'rgba(0, 82, 255, 0.1)' : 'var(--bg-light)',
                    color: sourceMode === 'deal' ? 'var(--primary)' : 'var(--text-secondary)',
                  }}
                >
                  Выбрать сделку ({dealOptions.length})
                </button>
              )}
            </div>

            {sourceMode === 'deal' && dealOptions.length > 0 ? (
              <select
                value={selectedDealId}
                onChange={e => setSelectedDealId(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: 12,
                  border: '1px solid var(--border)', background: 'var(--bg-light)',
                  color: 'var(--text)', fontSize: 13, fontWeight: 600,
                }}
              >
                {dealOptions.map(d => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <select
                  value={serviceId}
                  onChange={e => setServiceId(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 12,
                    border: '1px solid var(--border)', background: 'var(--bg-light)',
                    color: 'var(--text)', fontSize: 13, fontWeight: 600,
                  }}
                >
                  {REVIEW_SERVICES.map(s => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
                {serviceId === 'custom' && (
                  <input
                    type="text"
                    value={customService}
                    onChange={e => setCustomService(e.target.value)}
                    placeholder="Например: оформление страховки или продажа дома"
                    style={{
                      width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 12,
                      border: '1px solid var(--border)', background: 'var(--bg-light)',
                      color: 'var(--text)', fontSize: 13,
                    }}
                  />
                )}
              </div>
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
