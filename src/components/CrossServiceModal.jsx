import React, { useState, useMemo, useEffect } from 'react';
import { X, Upload, Trash2, UserPlus, Paperclip } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToastContext } from './Toast';
import { AddressAutocomplete } from './AddressAutocomplete';
import {
  CROSS_SERVICE_TEMPLATES,
  CROSS_SERVICE_STATUSES,
  getCrossServiceTemplate,
  getCrossServiceRequestDate,
} from '../data/crossServices';
import { formatPhone, stripPhone } from '../utils/format';
import { matchClientQuery } from '../utils/clientDuplicate';
import { nanoid } from '../utils/nanoid';

function getTodayLocalDateStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function buildInitialDetails(template, client, currentUser, existingDetails = {}, initialItem = null) {
  const details = { ...existingDetails };
  if (!details.request_date) {
    details.request_date = getCrossServiceRequestDate(initialItem) || getTodayLocalDateStr();
  }
  const clientName = client?.full_name || '';
  const clientPhone = client?.phone ? formatPhone(client.phone, true) : '';
  const clientEmail = client?.email || '';
  const agentEmail = currentUser?.email || '';

  for (const field of template.fields) {
    if (details[field.key]) continue;
    if (field.role === 'client_name' && clientName) details[field.key] = clientName;
    if (field.role === 'client_phone' && clientPhone) details[field.key] = clientPhone;
    if (field.role === 'client_email') {
      if (field.key === 'agent_email' && agentEmail) details[field.key] = agentEmail;
      else if (field.key !== 'agent_email' && clientEmail) details[field.key] = clientEmail;
    }
  }
  return details;
}

export function CrossServiceModal({
  isOpen,
  onClose,
  initialItem = null,
  initialClientId = null,
  initialServiceType = 'rentier_insurance',
}) {
  const { state, dispatch } = useApp();
  const { toast } = useToastContext();

  const isEdit = Boolean(initialItem?.id);
  const [serviceType, setServiceType] = useState(
    initialItem?.service_type || initialServiceType || CROSS_SERVICE_TEMPLATES[0].id
  );
  const [status, setStatus] = useState(initialItem?.status || 'new');
  const [clientId, setClientId] = useState(initialItem?.client_id || initialClientId || '');
  const [activeSuggestRole, setActiveSuggestRole] = useState(null);
  const [createCrmClient, setCreateCrmClient] = useState(() => !(initialItem?.id || initialClientId));
  const [price, setPrice] = useState(initialItem?.price ?? '');
  const [commission, setCommission] = useState(initialItem?.commission ?? '');
  const [notes, setNotes] = useState(initialItem?.notes || '');
  const [attachments, setAttachments] = useState(
    Array.isArray(initialItem?.attachments) ? initialItem.attachments : []
  );

  const selectedClient = useMemo(
    () => (state.clients || []).find(c => c.id === clientId) || null,
    [state.clients, clientId]
  );

  const template = useMemo(() => getCrossServiceTemplate(serviceType), [serviceType]);

  const [details, setDetails] = useState(() =>
    buildInitialDetails(
      getCrossServiceTemplate(initialItem?.service_type || initialServiceType),
      (state.clients || []).find(c => c.id === (initialItem?.client_id || initialClientId)) || null,
      state.currentUser,
      initialItem?.details || {},
      initialItem
    )
  );

  // При смене клиента или шаблона дозаполняем пустые поля контактов
  useEffect(() => {
    setDetails(prev => buildInitialDetails(template, selectedClient, state.currentUser, prev));
  }, [template, selectedClient, state.currentUser]);

  const inlineClientSuggestions = useMemo(() => {
    if (!activeSuggestRole || clientId) return [];
    const targetField = template.fields.find(f => f.role === activeSuggestRole);
    const rawVal = targetField ? String(details[targetField.key] || '').trim() : '';
    if (activeSuggestRole === 'client_name' && rawVal.length < 2) return [];
    if (activeSuggestRole === 'client_phone' && rawVal.replace(/\D/g, '').length < 4) return [];
    return (state.clients || []).filter(c => matchClientQuery(c, rawVal)).slice(0, 5);
  }, [activeSuggestRole, clientId, template.fields, details, state.clients]);

  if (!isOpen) return null;

  const setField = (key, val) => {
    setDetails(prev => ({ ...prev, [key]: val }));
  };

  const extractTopLevel = () => {
    const nameField = template.fields.find(f => f.role === 'client_name');
    const phoneField = template.fields.find(f => f.role === 'client_phone');
    const emailField = template.fields.find(f => f.role === 'client_email' && f.key !== 'agent_email');
    const addrField = template.fields.find(f => f.role === 'address');

    const rawName = (nameField && details[nameField.key]) || selectedClient?.full_name || '';
    const rawPhone = (phoneField && details[phoneField.key]) || selectedClient?.phone || '';
    const rawEmail = (emailField && details[emailField.key]) || selectedClient?.email || '';
    const rawAddr = (addrField && details[addrField.key]) || '';

    return {
      client_name: String(rawName).trim(),
      client_phone: stripPhone(rawPhone),
      client_email: String(rawEmail).trim(),
      address: String(rawAddr).trim(),
    };
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach(file => {
      if (file.size > 4 * 1024 * 1024) {
        toast.error(`Файл «${file.name}» больше 4 МБ`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setAttachments(prev => [
          ...prev,
          {
            id: nanoid(),
            name: file.name,
            type: file.type || 'application/octet-stream',
            size: file.size,
            url: reader.result,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const top = extractTopLevel();

    // Проверка обязательных полей шаблона
    for (const f of template.fields) {
      if (f.required && !String(details[f.key] || '').trim()) {
        toast.error(`Заполните поле: ${f.label}`);
        return;
      }
    }

    let finalClientId = clientId || null;

    // Если клиент не выбран, но включена галочка "Создать клиента в CRM"
    if (!finalClientId && createCrmClient && top.client_name) {
      const newClientId = nanoid();
      const clientOk = await dispatch({
        type: 'ADD_CLIENT',
        client: {
          id: newClientId,
          full_name: top.client_name,
          phone: top.client_phone,
          email: top.client_email || null,
          client_types: ['cross_service'],
          status: 'active',
          source: 'Кросс-услуги',
          notes: `Заявка: ${template.title}`,
          realtor_id: state.currentUser?.id || null,
        },
      });
      if (clientOk !== false) {
        finalClientId = newClientId;
      }
    }

    const payload = {
      ...(initialItem || {}),
      id: initialItem?.id || nanoid(),
      realtor_id: initialItem?.realtor_id || state.currentUser?.id || null,
      client_id: finalClientId,
      service_type: serviceType,
      status,
      client_name: top.client_name,
      client_phone: top.client_phone,
      client_email: top.client_email,
      address: top.address,
      price: price !== '' && price !== null ? Number(price) : null,
      commission: commission !== '' && commission !== null ? Number(commission) : null,
      details,
      attachments,
      notes: notes.trim(),
    };

    const ok = await dispatch({
      type: isEdit ? 'UPDATE_CROSS_SERVICE' : 'ADD_CROSS_SERVICE',
      item: payload,
    });

    if (ok !== false) {
      toast.success(isEdit ? 'Заявка обновлена' : 'Заявка на кросс-услугу создана');
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        zIndex: 2000,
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
          maxWidth: 660,
          maxHeight: '92vh',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-premium)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: 'var(--text)' }}>
              {isEdit ? 'Редактировать заявку' : 'Новая заявка на кросс-услугу'}
            </h3>
            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
              {template.title}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: 30, height: 30, borderRadius: 0, border: '1px solid var(--border)',
              background: 'var(--bg-light)', color: 'var(--text-secondary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} style={{ overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Тип услуги и Статус */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 3 }}>
                Услуга
              </label>
              <select
                value={serviceType}
                onChange={e => setServiceType(e.target.value)}
                disabled={isEdit}
                style={{
                  width: '100%', padding: '7px 10px', borderRadius: 0,
                  border: '1px solid var(--border)', background: 'var(--bg-light)',
                  color: 'var(--text)', fontSize: 12.5, fontWeight: 600,
                }}
              >
                {CROSS_SERVICE_TEMPLATES.map(t => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 3 }}>
                Статус заявки
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                style={{
                  width: '100%', padding: '7px 10px', borderRadius: 0,
                  border: '1px solid var(--border)', background: 'var(--bg-light)',
                  color: 'var(--text)', fontSize: 12.5, fontWeight: 600,
                }}
              >
                {CROSS_SERVICE_STATUSES.map(s => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Привязка к клиенту CRM (только если клиент привязан или создаётся новый) */}
          {(selectedClient || !isEdit) && (
            <div style={{
              padding: '8px 10px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-light)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              flexWrap: 'wrap',
            }}>
              {selectedClient ? (
                <>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                    Клиент в CRM:{' '}
                    <span style={{ color: 'var(--text)' }}>
                      {selectedClient.full_name} {selectedClient.phone ? `(${formatPhone(selectedClient.phone)})` : ''}
                    </span>
                  </div>
                  {!initialClientId && (
                    <button
                      type="button"
                      onClick={() => setClientId('')}
                      style={{
                        padding: '3px 9px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                        background: 'var(--surface)', color: 'var(--text-secondary)', fontSize: 11, cursor: 'pointer',
                      }}
                    >
                      Отвязать
                    </button>
                  )}
                </>
              ) : (
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={createCrmClient}
                    onChange={e => setCreateCrmClient(e.target.checked)}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  <UserPlus size={13} color="var(--text-secondary)" />
                  <span>Автоматически создать карточку клиента в CRM (тип «Кросс-услуги»)</span>
                </label>
              )}
            </div>
          )}

          {/* Динамические поля формы по шаблону */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 10 }}>
            {template.fields.map(field => {
              const val = details[field.key] ?? '';
              const isFullWidth = field.type === 'textarea';
              return (
                <div key={field.key} style={{ gridColumn: isFullWidth ? '1 / -1' : undefined }}>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 3 }}>
                    {field.label} {field.required ? <span style={{ color: '#b91c1c' }}>*</span> : null}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      value={val}
                      onChange={e => setField(field.key, e.target.value)}
                      style={{
                        width: '100%', padding: '7px 10px', borderRadius: 0,
                        border: '1px solid var(--border)', background: 'var(--bg-light)',
                        color: 'var(--text)', fontSize: 12.5,
                      }}
                    >
                      <option value="">Выберите...</option>
                      {(field.options || []).map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      rows={2}
                      value={val}
                      placeholder={field.placeholder || ''}
                      onChange={e => setField(field.key, e.target.value)}
                      style={{
                        width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 0,
                        border: '1px solid var(--border)', background: 'var(--bg-light)',
                        color: 'var(--text)', fontSize: 12.5, resize: 'vertical',
                      }}
                    />
                  ) : field.role === 'address' ? (
                    <AddressAutocomplete
                      value={val}
                      onChange={addressVal => setField(field.key, addressVal)}
                      placeholder={field.placeholder || 'Начните вводить адрес...'}
                      inputStyle={{
                        width: '100%', boxSizing: 'border-box', padding: '7px 30px 7px 32px',
                        borderRadius: 0, border: '1px solid var(--border)',
                        background: 'var(--bg-light)', color: 'var(--text)', fontSize: 12.5,
                      }}
                    />
                  ) : (
                    <div style={{ position: 'relative' }}>
                      <input
                        type={field.type || 'text'}
                        value={val}
                        required={Boolean(field.required)}
                        placeholder={field.placeholder || (field.type === 'tel' ? '+7 (___) ___-__-__' : '')}
                        onFocus={() => {
                          if (field.role === 'client_name' || field.role === 'client_phone') {
                            setActiveSuggestRole(field.role);
                          }
                        }}
                        onBlur={() => {
                          setTimeout(() => setActiveSuggestRole(prev => (prev === field.role ? null : prev)), 150);
                        }}
                        onChange={e => {
                          const raw = e.target.value;
                          setField(field.key, field.type === 'tel' ? formatPhone(raw, true) : raw);
                          if (field.role === 'client_name' || field.role === 'client_phone') {
                            setActiveSuggestRole(field.role);
                          }
                        }}
                        style={{
                          width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 0,
                          border: '1px solid var(--border)', background: 'var(--bg-light)',
                          color: 'var(--text)', fontSize: 12.5,
                        }}
                      />
                      {activeSuggestRole === field.role && inlineClientSuggestions.length > 0 && (
                        <div style={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          right: 0,
                          zIndex: 50,
                          background: 'var(--surface)',
                          border: '1px solid var(--border)',
                          borderTop: 'none',
                          boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
                          maxHeight: 170,
                          overflowY: 'auto',
                        }}>
                          {inlineClientSuggestions.map(c => (
                            <button
                              key={c.id}
                              type="button"
                              onMouseDown={e => {
                                e.preventDefault();
                                setClientId(c.id);
                                setActiveSuggestRole(null);
                                setCreateCrmClient(false);
                              }}
                              style={{
                                width: '100%',
                                textAlign: 'left',
                                padding: '6px 9px',
                                border: 'none',
                                borderBottom: '1px solid var(--border)',
                                background: 'var(--surface)',
                                color: 'var(--text)',
                                fontSize: 12,
                                cursor: 'pointer',
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: 8,
                              }}
                            >
                              <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {c.full_name}
                              </span>
                              <span style={{ color: 'var(--text-secondary)', flexShrink: 0 }}>
                                {c.phone ? formatPhone(c.phone) : ''}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Финансы и даты */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 3 }}>
                Дата заявки
              </label>
              <input
                type="date"
                value={details.request_date || ''}
                onChange={e => setField('request_date', e.target.value)}
                style={{
                  width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 0,
                  border: '1px solid var(--border)', background: 'var(--bg-light)',
                  color: 'var(--text)', fontSize: 12.5,
                }}
              />
            </div>
            {!template.fields.some(f => f.key === 'acceptance_date' || f.key === 'rent_start_date') && (
              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 3 }}>
                  Дата оказания услуги
                </label>
                <input
                  type="date"
                  value={details.service_date || ''}
                  onChange={e => setField('service_date', e.target.value)}
                  style={{
                    width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 0,
                    border: '1px solid var(--border)', background: 'var(--bg-light)',
                    color: 'var(--text)', fontSize: 12.5,
                  }}
                />
              </div>
            )}
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 3 }}>
                Стоимость услуги (₽)
              </label>
              <input
                type="number"
                value={price}
                placeholder="0"
                onChange={e => setPrice(e.target.value)}
                style={{
                  width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 0,
                  border: '1px solid var(--border)', background: 'var(--bg-light)',
                  color: 'var(--text)', fontSize: 12.5,
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 3 }}>
                Комиссия агента (₽)
              </label>
              <input
                type="number"
                value={commission}
                placeholder="0"
                onChange={e => setCommission(e.target.value)}
                style={{
                  width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 0,
                  border: '1px solid var(--border)', background: 'var(--bg-light)',
                  color: 'var(--text)', fontSize: 12.5,
                }}
              />
            </div>
          </div>

          {/* Вложения (фото/документы) */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Фото и документы ({attachments.length})
              </label>
              <label style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '5px 10px', borderRadius: 0, border: '1px dashed var(--border)',
                background: 'var(--bg-light)', color: 'var(--text-secondary)',
                fontSize: 11.5, fontWeight: 600, cursor: 'pointer',
              }}>
                <Upload size={13} /> Прикрепить файлы
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            {attachments.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {attachments.map(att => (
                  <div key={att.id || att.name} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '4px 8px', borderRadius: 0, background: 'var(--bg-light)',
                    border: '1px solid var(--border)', fontSize: 11.5,
                  }}>
                    <Paperclip size={12} />
                    <a href={att.url} target="_blank" rel="noreferrer" style={{ color: 'var(--text)', textDecoration: 'none', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {att.name}
                    </a>
                    <button
                      type="button"
                      onClick={() => setAttachments(prev => prev.filter(a => (a.id || a.name) !== (att.id || att.name)))}
                      style={{ border: 'none', background: 'transparent', color: '#b91c1c', cursor: 'pointer', padding: 2 }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 3 }}>
              Комментарий
            </label>
            <textarea
              rows={2}
              value={notes}
              placeholder="Дополнительные заметки по заявке..."
              onChange={e => setNotes(e.target.value)}
              style={{
                width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 0,
                border: '1px solid var(--border)', background: 'var(--bg-light)',
                color: 'var(--text)', fontSize: 12.5,
              }}
            />
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
            gap: 8, paddingTop: 10, borderTop: '1px solid var(--border)', flexWrap: 'wrap',
          }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary"
                style={{ borderRadius: 0, height: 36, padding: '0 14px', fontSize: 12.5 }}
              >
                Отмена
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  borderRadius: 'var(--radius)', height: 38, padding: '0 18px', fontSize: 13, fontWeight: 600,
                }}
              >
                {isEdit ? 'Сохранить' : 'Создать заявку'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
