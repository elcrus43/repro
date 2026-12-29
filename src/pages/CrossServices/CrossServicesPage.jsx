import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Pencil, Trash2, Phone, User, Paperclip, Briefcase, Filter
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToastContext } from '../../components/Toast';
import { GlobalSearch } from '../../components/GlobalSearch';
import { CrossServiceModal } from '../../components/CrossServiceModal';
import {
  CROSS_SERVICE_TEMPLATES,
  CROSS_SERVICE_CATEGORIES,
  CROSS_SERVICE_STATUSES,
  getCrossServiceTemplate,
  getCrossServiceDate,
  getCrossServiceRequestDate,
  buildCrossServiceSearchText,
} from '../../data/crossServices';
import { formatPhone, formatNumber, stripPhone } from '../../utils/format';
import './CrossServicesPage.css';

const CALM_STATUS_STYLES = {
  new: { color: '#475569', bg: '#f1f5f9' },
  in_progress: { color: '#854d0e', bg: '#fef9c3' },
  awaiting_payment: { color: '#5b4b7a', bg: '#f3f0f8' },
  completed: { color: '#36684f', bg: '#ecf4ef' },
  executed: { color: '#1e6b52', bg: '#e6f4ee' },
  cancelled: { color: '#64748b', bg: '#f1f5f9' },
};

export function CrossServicesPage() {
  const { state, dispatch } = useApp();
  const { toast } = useToastContext();
  const navigate = useNavigate();

  const [category, setCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('request_desc');
  const [search, setSearch] = useState('');
  const [modalState, setModalState] = useState({ open: false, item: null, serviceType: 'rentier_insurance' });

  const clientsById = useMemo(() => {
    const map = new Map();
    (state.clients || []).forEach(c => map.set(c.id, c));
    return map;
  }, [state.clients]);

  const items = useMemo(() => {
    const list = Array.isArray(state.crossServices) ? state.crossServices : [];
    const q = search.trim().toLowerCase();

    const filtered = list.filter(item => {
      const tpl = getCrossServiceTemplate(item.service_type);
      if (category !== 'all' && tpl.category !== category) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && item.service_type !== serviceFilter) return false;
      if (q) {
        const client = item.client_id ? clientsById.get(item.client_id) : null;
        const haystack = buildCrossServiceSearchText(item, client);
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'service_asc' || sortBy === 'service_desc') {
        const da = getCrossServiceDate(a)?.dateStr || '';
        const db = getCrossServiceDate(b)?.dateStr || '';
        if (!da && !db) return 0;
        if (!da) return 1;
        if (!db) return -1;
        return sortBy === 'service_asc' ? da.localeCompare(db) : db.localeCompare(da);
      }
      const ra = getCrossServiceRequestDate(a) || '';
      const rb = getCrossServiceRequestDate(b) || '';
      if (ra !== rb) {
        return sortBy === 'request_asc' ? ra.localeCompare(rb) : rb.localeCompare(ra);
      }
      const ca = a.created_at || '';
      const cb = b.created_at || '';
      return sortBy === 'request_asc' ? ca.localeCompare(cb) : cb.localeCompare(ca);
    });
  }, [state.crossServices, category, statusFilter, serviceFilter, search, sortBy, clientsById]);

  const stats = useMemo(() => {
    const all = Array.isArray(state.crossServices) ? state.crossServices : [];
    const active = all.filter(i => ['new', 'in_progress', 'awaiting_payment'].includes(i.status)).length;
    const completed = all.filter(i => i.status === 'completed' || i.status === 'executed').length;
    const totalCommission = all.reduce((sum, i) => sum + (Number(i.commission) || 0), 0);
    return { total: all.length, active, completed, totalCommission };
  }, [state.crossServices]);

  const handleDelete = async (item) => {
    const tpl = getCrossServiceTemplate(item.service_type);
    if (!window.confirm(`Удалить заявку «${tpl.shortTitle}» (${item.client_name || 'без имени'})?`)) return;
    await dispatch({ type: 'DELETE_CROSS_SERVICE', id: item.id });
    toast.success('Заявка удалена');
  };

  const handleStatusChange = async (item, newStatus) => {
    await dispatch({
      type: 'UPDATE_CROSS_SERVICE',
      item: { ...item, status: newStatus },
    });
    toast.success('Статус обновлён');
  };

  return (
    <div className="page fade-in cs-page">
      {/* Topbar */}
      <div className="topbar cs-topbar">
        <div className="cs-topbar-title">
          <Briefcase size={18} color="var(--primary)" />
          <span className="topbar-title font-oswald" style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Кросс-услуги
          </span>
        </div>
        <GlobalSearch className="list-topbar-search" />
        <button
          type="button"
          className="btn btn-primary cs-btn-new"
          onClick={() => setModalState({ open: true, item: null, serviceType: 'rentier_insurance' })}
        >
          <Plus size={15} /> Новая заявка
        </button>
      </div>

      <div className="page-content cs-content">
        {/* Сводка и фильтры */}
        <div className="card cs-panel">
          <div className="cs-kpi-strip">
            <span className="cs-kpi-item">
              Всего: <span className="cs-kpi-value">{stats.total}</span>
            </span>
            <span className="cs-kpi-item">
              В работе: <span className="cs-kpi-value">{stats.active}</span>
            </span>
            <span className="cs-kpi-item">
              Оформлено: <span className="cs-kpi-value">{stats.completed}</span>
            </span>
            <span className="cs-kpi-item">
              Комиссия: <span className="cs-kpi-value cs-kpi-value--primary">{formatNumber(stats.totalCommission)} ₽</span>
            </span>
          </div>

          <div className="cs-filters-bar">
            <div className="cs-cat-tabs">
              {CROSS_SERVICE_CATEGORIES.map(c => (
                <button
                  key={c.id}
                  type="button"
                  className={`cs-cat-tab ${category === c.id ? 'is-active' : ''}`}
                  onClick={() => setCategory(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <select
              className="cs-select"
              value={serviceFilter}
              onChange={e => setServiceFilter(e.target.value)}
            >
              <option value="all">Все типы услуг</option>
              {CROSS_SERVICE_TEMPLATES.map(t => (
                <option key={t.id} value={t.id}>{t.shortTitle}</option>
              ))}
            </select>

            <select
              className="cs-select"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="all">Все статусы</option>
              {CROSS_SERVICE_STATUSES.map(s => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>

            <select
              className="cs-select"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              title="Сортировка"
            >
              <option value="request_desc">По дате заявки (новые)</option>
              <option value="request_asc">По дате заявки (старые)</option>
              <option value="service_asc">По дате приемки / услуги (ближайшие)</option>
              <option value="service_desc">По дате приемки / услуги (поздние)</option>
            </select>

            <div className="cs-search-wrap">
              <Search size={14} className="cs-search-icon" />
              <input
                type="text"
                className="cs-search-input"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Поиск по ФИО, телефону, ГРЗ, адресу..."
              />
            </div>
          </div>
        </div>

        {/* Компактный список заявок */}
        <div className="card cs-list">
          {items.length === 0 ? (
            <div className="cs-empty">
              <Filter size={22} style={{ opacity: 0.35, marginBottom: 6 }} />
              <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>Заявок пока нет</div>
              <div style={{ fontSize: 12.5, marginTop: 3 }}>Нажмите «Новая заявка» или выберите шаблон услуги выше</div>
            </div>
          ) : (
            items.map(item => {
              const tpl = getCrossServiceTemplate(item.service_type);
              const statusStyle = CALM_STATUS_STYLES[item.status] || CALM_STATUS_STYLES.new;
              const linkedClient = item.client_id ? clientsById.get(item.client_id) : null;
              const displayName = item.client_name || linkedClient?.full_name || 'Клиент не указан';
              const displayPhone = item.client_phone || linkedClient?.phone || '';
              const attCount = Array.isArray(item.attachments) ? item.attachments.length : 0;
              const serviceDateInfo = getCrossServiceDate(item);
              const requestDateStr = getCrossServiceRequestDate(item);
              const serviceDateFormatted = serviceDateInfo
                ? new Date(`${serviceDateInfo.dateStr}T00:00:00`).toLocaleDateString('ru-RU')
                : '';
              const requestDateFormatted = requestDateStr
                ? new Date(`${requestDateStr}T00:00:00`).toLocaleDateString('ru-RU')
                : '';

              const detailParts = [];
              tpl.fields.slice(0, 4).forEach(f => {
                if (['client_name', 'owner_name', 'client_phone', 'owner_phone', 'acceptance_date'].includes(f.key)) return;
                const v = item.details?.[f.key];
                if (!v) return;
                if (f.key === 'property_type' || f.key === 'address') {
                  detailParts.push(String(v));
                } else {
                  detailParts.push(`${f.label}: ${v}`);
                }
              });
              if (item.notes) detailParts.push(item.notes);

              return (
                <div key={item.id} className="cs-row">
                  <div className="cs-row-service">
                    <span className="cs-service-tag" title={tpl.title}>{tpl.shortTitle}</span>
                    {serviceDateFormatted ? (
                      <span className="cs-date">{serviceDateFormatted}</span>
                    ) : (
                      <span className="cs-date cs-date--empty">Дата не указана</span>
                    )}
                    {requestDateFormatted && (
                      <span className="cs-request-date-badge" title="Дата заявки">
                        Заявка: {requestDateFormatted}
                      </span>
                    )}
                  </div>

                  <div className="cs-row-client">
                    <div className="cs-client-name">
                      <User size={12} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                      {linkedClient ? (
                        <span
                          className="cs-client-link"
                          onClick={() => navigate(`/clients/${linkedClient.id}`)}
                        >
                          {displayName}
                        </span>
                      ) : (
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayName}</span>
                      )}
                    </div>
                    {displayPhone && (
                      <a href={`tel:+${stripPhone(displayPhone)}`} className="cs-client-phone">
                        <Phone size={11} /> {formatPhone(displayPhone)}
                      </a>
                    )}
                  </div>

                  <div className="cs-row-details" title={detailParts.join(' · ')}>
                    {detailParts.length > 0 ? (
                      detailParts.map((part, idx) => (
                        <React.Fragment key={idx}>
                          {idx > 0 && <span className="cs-detail-sep">·</span>}
                          <span>{part}</span>
                        </React.Fragment>
                      ))
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>-</span>
                    )}
                  </div>

                  <select
                    className="cs-status-select"
                    value={item.status || 'new'}
                    onChange={e => handleStatusChange(item, e.target.value)}
                    style={{
                      background: statusStyle.bg,
                      color: statusStyle.color,
                    }}
                  >
                    {CROSS_SERVICE_STATUSES.map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>

                  <div className="cs-row-meta">
                    {item.commission ? (
                      <span className="cs-commission">+{formatNumber(item.commission)} ₽</span>
                    ) : null}
                    {attCount > 0 && (
                      <span className="cs-att-count" title={`Вложений: ${attCount}`}>
                        <Paperclip size={11} /> {attCount}
                      </span>
                    )}
                  </div>

                  <div className="cs-row-actions">
                    <button
                      type="button"
                      className="cs-icon-btn"
                      onClick={() => setModalState({ open: true, item, serviceType: item.service_type })}
                      title="Редактировать"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="cs-icon-btn cs-icon-btn--danger"
                      onClick={() => handleDelete(item)}
                      title="Удалить"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {modalState.open && (
        <CrossServiceModal
          isOpen={modalState.open}
          initialItem={modalState.item}
          initialServiceType={modalState.serviceType}
          onClose={() => setModalState({ open: false, item: null, serviceType: 'rentier_insurance' })}
        />
      )}
    </div>
  );
}
