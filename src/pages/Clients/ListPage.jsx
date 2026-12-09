import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatPhone, stripPhone } from '../../utils/format';
import { usePagination } from '../../hooks/usePagination';
import { Pencil, Trash, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Search, Plus, Columns3, LayoutList, FileText, AlertTriangle, Clock, BookUser, Download, Smartphone, X } from 'lucide-react';
import { GlobalSearch } from '../../components/GlobalSearch';
import { useExport } from '../../hooks/useExport';
import { useToastContext } from '../../components/Toast';
import { syncClientsBatchToDevice, downloadBatchVCard, downloadGoogleContactsCsv, isNativeContactsSupported } from '../../lib/contactsSync';
import { PipelinePage } from './PipelinePage';
import { CLIENT_TYPE_LABELS } from '../../data/constants';
import { getClientContractAlerts } from '../../utils/contractTerms';

export function ListPage() {
    const { state, dispatch } = useApp();
    const navigate = useNavigate();
    const { exportToCSV } = useExport();
    const user = state.currentUser;
    const isAdmin = user?.role === 'admin';
    const { toast } = useToastContext();
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [scope, setScope] = useState(isAdmin ? 'all' : 'mine');
    const [viewMode, setViewMode] = useState('pipeline');
    const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
    const [isSyncingBatch, setIsSyncingBatch] = useState(false);

    // Auto-revert to list mode if filter is changed to counterparty types without deal pipeline
    useEffect(() => {
        if (['developer', 'agent', 'lawyer'].includes(filter)) {
            setViewMode('list');
        }
    }, [filter]);

    const [collapsedStatuses, setCollapsedStatuses] = useState({
        active: true,
        control: true,
        selection: true,
        new: true,
        completed: true,
        refused: true
    });

    const mapStatus = (status) => {
        switch (status) {
            case 'new':
                return 'new';
            case 'control':
                return 'control';
            case 'refused':
                return 'refused';
            case 'completed':
            case 'deal_closed':
                return 'completed';
            case 'search':
            case 'request':
            case 'selection':
                return 'selection';
            case 'active':
            case 'deposit':
            case 'deal':
            case 'agreement':
            case 'paused':
            default:
                return 'active';
        }
    };

    const statusColors = {
        active: 'success',
        control: 'warning',
        selection: 'blue',
        new: 'muted',
        completed: 'success',
        refused: 'danger'
    };

    const statusLabels = {
        active: 'В работе',
        control: 'На контроле',
        selection: 'Подбор',
        new: 'Не отработан',
        completed: 'Исполнено',
        cross_completed: 'Кросс выполнено',
        refused: 'Отказ'
    };

    const statusSolidColors = {
        active: '#10b981',
        control: '#f59e0b',
        selection: '#3b82f6',
        new: '#6b7280',
        completed: '#0f766e',
        refused: '#ef4444'
    };

    // Clients with contract alerts count
    const clientsNeedingContractAttentionCount = useMemo(() => {
        return (state.clients || [])
            .filter(c => scope === 'all' || c.realtor_id === user?.id)
            .filter(c => getClientContractAlerts(c, new Date(), { deals: state.deals }).needsAttention).length;
    }, [state.clients, state.deals, scope, user?.id]);

    // Memoized filtered clients
    const filteredClients = useMemo(() => {
        return state.clients
            .filter(c => scope === 'all' || c.realtor_id === user?.id)
            .filter(c => {
                if (filter === 'contract_alert') {
                    return getClientContractAlerts(c, new Date(), { deals: state.deals }).needsAttention;
                }
                const types = Array.isArray(c.client_types) ? c.client_types : (c.client_type ? [c.client_type] : []);
                const isAgent = types.includes('agent');
                const isLawyer = types.includes('lawyer');

                if (filter === 'agent') return isAgent;
                if (filter === 'lawyer') return isLawyer;
                if (filter !== 'all' && isAgent) return false;

                if (filter === 'buyer') return types.includes('buyer');
                if (filter === 'seller') return types.includes('seller');
                if (filter === 'legal_entity') return types.includes('legal_entity');
                if (filter === 'developer') return types.includes('developer');
                if (filter === 'landlord') return types.includes('landlord');
                if (filter === 'tenant') return types.includes('tenant');
                return true;
            })
            .filter(c => {
                const phones = c.phones || [c.phone];
                const inn = c.inn || c.company_details?.inn || '';
                const authName = c.authorized_person?.name || '';
                const cleanSearch = search.replace(/\D/g, '');
                return !search || 
                    c.full_name?.toLowerCase().includes(search.toLowerCase()) || 
                    phones.some(p => p && (p.includes(search) || formatPhone(p).includes(search) || (cleanSearch.length >= 3 && stripPhone(p).includes(cleanSearch)))) ||
                    inn.includes(search) ||
                    authName.toLowerCase().includes(search.toLowerCase());
            })
            .sort((a, b) => {
                if (filter === 'agent') {
                    return new Date(b.created_at || 0) - new Date(a.created_at || 0);
                }
                const order = { active: 1, control: 2, selection: 3, new: 4, completed: 5, refused: 6 };
                const orderA = order[mapStatus(a.status)] || 99;
                const orderB = order[mapStatus(b.status)] || 99;
                if (orderA !== orderB) return orderA - orderB;
                return new Date(b.created_at || 0) - new Date(a.created_at || 0);
            });
    }, [state.clients, scope, user?.id, filter, search]);

    const groupedClients = useMemo(() => {
        const groups = {
            active: [],
            control: [],
            selection: [],
            new: [],
            completed: [],
            refused: []
        };
        filteredClients.forEach(c => {
            const mapped = mapStatus(c.status);
            if (!groups[mapped]) {
                groups[mapped] = [];
            }
            groups[mapped].push(c);
        });
        return groups;
    }, [filteredClients]);

    const statusOrder = useMemo(() => {
        if (filter === 'active') return ['active', 'control', 'selection', 'new'];
        return ['active', 'control', 'selection', 'new', 'completed', 'refused'];
    }, [filter]);

    const toggleStatus = (status) => {
        setCollapsedStatuses(prev => ({
            ...prev,
            [status]: !prev[status]
        }));
    };

    const typeLabels = CLIENT_TYPE_LABELS;

    const handleExport = () => {
        const headers = [
            { key: 'full_name', label: 'ФИО' },
            { key: 'phone', label: 'Телефон' },
            { key: 'email', label: 'Email' },
            { 
                label: 'Тип клиента', 
                resolve: (c) => c.client_types?.map(t => typeLabels[t] || t).join(', ') || '' 
            }
        ];
        exportToCSV(filteredClients, 'clients_export', headers);
    };

    const handleNativeBatchSync = async () => {
        if (!filteredClients.length) {
            toast.info('Список клиентов пуст');
            return;
        }
        setIsSyncingBatch(true);
        try {
            const res = await syncClientsBatchToDevice(filteredClients);
            if (res.success) {
                if (res.mode === 'native') {
                    toast.success(`Синхронизировано: ${res.saved}, уже было в контактах: ${res.skipped}`);
                } else {
                    toast.success('Файл контактов (.vcf) скачан для импорта в телефон');
                }
                setIsSyncModalOpen(false);
            } else {
                toast.error(res.error || 'Ошибка синхронизации');
            }
        } catch (err) {
            console.error('handleNativeBatchSync error:', err);
            toast.error('Ошибка при синхронизации контактов');
        } finally {
            setIsSyncingBatch(false);
        }
    };

    const handleDownloadVCardBatch = () => {
        if (!filteredClients.length) {
            toast.info('Список клиентов пуст');
            return;
        }
        downloadBatchVCard(filteredClients, 'rea_crm_contacts');
        toast.success(`Скачан файл .vcf (${filteredClients.length} контактов)`);
        setIsSyncModalOpen(false);
    };

    const handleDownloadGoogleCsv = () => {
        if (!filteredClients.length) {
            toast.info('Список клиентов пуст');
            return;
        }
        downloadGoogleContactsCsv(filteredClients, 'google_contacts_rea');
        toast.success(`Скачан CSV для Google Контактов (${filteredClients.length} контактов)`);
        setIsSyncModalOpen(false);
    };

    return (
        <div className="page fade-in" style={{ paddingBottom: 100 }}>
            {/* Premium Sticky Topbar — Open Design */}
            <div className="topbar sticky list-topbar" style={{ 
                background: 'var(--topbar-bg)', 
                backdropFilter: 'blur(24px) saturate(180%)',
                padding: '20px',
                borderBottom: '1px solid var(--border-light)',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                height: 'auto'
            }}>
                <div className="list-topbar-row">
                    <div className="list-topbar-title-group">
                        <span className="topbar-title font-oswald" style={{ letterSpacing: '0.01em', fontSize: 22, fontWeight: 600 }}>Клиенты</span>
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 400, opacity: 0.75, letterSpacing: '0.02em' }}>База контактов</span>
                    </div>
                    <div className="list-topbar-actions">
                        <GlobalSearch className="list-topbar-search" />
                        {(() => {
                            const isPipelineAllowed = !['developer', 'agent', 'lawyer'].includes(filter);
                            return (
                                <button
                                    className="card-clickable"
                                    onClick={() => {
                                        if (isPipelineAllowed) {
                                            setViewMode(prev => prev === 'list' ? 'pipeline' : 'list');
                                        }
                                    }}
                                    disabled={!isPipelineAllowed}
                                    title={isPipelineAllowed ? (viewMode === 'list' ? 'Воронка клиентов' : 'Список контактов') : 'Воронка доступна для покупателей, продавцов и аренды'}
                                    style={{
                                        width: 40, height: 40, borderRadius: 12, border: '1px solid var(--border)',
                                        background: 'var(--surface)', color: 'var(--text)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        cursor: isPipelineAllowed ? 'pointer' : 'not-allowed',
                                        opacity: isPipelineAllowed ? 1 : 0.4,
                                        flexShrink: 0
                                    }}
                                >
                                    {viewMode === 'list' ? <Columns3 size={18} /> : <LayoutList size={18} />}
                                </button>
                            );
                        })()}
                        <button
                            className="card-clickable"
                            onClick={() => setIsSyncModalOpen(true)}
                            title="Синхронизация с телефоном и экспорт в Google Контакты"
                            style={{
                                width: 40, height: 40, borderRadius: 12, border: '1px solid var(--border)',
                                background: 'var(--surface)', color: 'var(--primary)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer',
                                flexShrink: 0
                            }}
                        >
                            <BookUser size={18} />
                        </button>
                        <button className="card-clickable mobile-hide-add-btn" onClick={() => navigate('/clients/new')} style={{ 
                            width: 40, height: 40, borderRadius: 12, border: 'none', 
                            background: 'var(--primary)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', boxShadow: '0 2px 8px rgba(0, 82, 255, 0.25)',
                            flexShrink: 0
                        }}>
                            <Plus size={20} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="page-content" style={{ padding: '20px 20px 120px', gap: 16 }}>
                {/* Modern Search & Filters */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="list-scope-switcher" style={{ display: 'flex', background: 'var(--bg-light)', padding: 4, borderRadius: 14, gap: 4 }}>
                        <button style={{ 
                            flex: 1, padding: '9px 12px', borderRadius: 10, border: 'none', fontSize: 13, fontWeight: 500,
                            background: scope === 'all' ? 'var(--surface)' : 'transparent', 
                            boxShadow: scope === 'all' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none', 
                            color: scope === 'all' ? 'var(--text)' : 'var(--text-secondary)',
                            transition: 'all 0.2s ease', cursor: 'pointer'
                        }} onClick={() => setScope('all')}>Общая база</button>
                        <button style={{ 
                            flex: 1, padding: '9px 12px', borderRadius: 10, border: 'none', fontSize: 13, fontWeight: 500,
                            background: scope === 'mine' ? 'var(--surface)' : 'transparent', 
                            boxShadow: scope === 'mine' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none', 
                            color: scope === 'mine' ? 'var(--text)' : 'var(--text-secondary)',
                            transition: 'all 0.2s ease', cursor: 'pointer'
                        }} onClick={() => setScope('mine')}>Мои клиенты</button>
                    </div>

                    {viewMode === 'list' && (
                        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
                            {[
                                ['all', 'Все'],
                                ['buyer', 'Покупатели'],
                                ['seller', 'Продавцы'],
                                ['contract_alert', clientsNeedingContractAttentionCount > 0 ? `⚠️ Контроль АД (${clientsNeedingContractAttentionCount})` : 'Контроль АД'],
                                ['legal_entity', 'Юрлица'],
                                ['developer', 'Застройщики'],
                                ['agent', 'Агенты'],
                                ['lawyer', 'Юристы']
                            ].map(([val, label]) => {
                                const isAlertTab = val === 'contract_alert';
                                const hasAlerts = isAlertTab && clientsNeedingContractAttentionCount > 0;
                                return (
                                    <button 
                                        key={val} 
                                        className={`tab-filter ${filter === val ? 'active' : ''}`} 
                                        onClick={() => setFilter(val)}
                                        style={{ 
                                            whiteSpace: 'nowrap', padding: '8px 16px', borderRadius: 10, border: '1px solid',
                                            borderColor: filter === val 
                                                ? (hasAlerts ? '#ef4444' : 'var(--primary)') 
                                                : (hasAlerts ? 'rgba(239, 68, 68, 0.4)' : 'var(--border)'),
                                            background: filter === val 
                                                ? (hasAlerts ? '#ef4444' : 'var(--primary)') 
                                                : (hasAlerts ? 'rgba(239, 68, 68, 0.08)' : 'var(--surface)'),
                                            color: filter === val 
                                                ? '#ffffff' 
                                                : (hasAlerts ? '#dc2626' : 'var(--text-secondary)'),
                                            fontSize: 13, fontWeight: hasAlerts ? 600 : 500,
                                            boxShadow: filter === val ? '0 2px 8px rgba(0, 82, 255, 0.25)' : 'none',
                                            cursor: 'pointer', transition: 'all 0.18s ease'
                                        }}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {viewMode === 'pipeline' && <PipelinePage initialSegment={filter} scope={scope} />}

                {viewMode === 'list' && filteredClients.length === 0 && (
                    <div className="empty-state" style={{ background: 'var(--surface)', borderRadius: 28, padding: '60px 40px', boxShadow: '0 8px 32px rgba(0,0,0,0.03)' }}>
                        <div className="empty-title font-oswald" style={{ fontSize: 20, fontWeight: 300 }}>Нет клиентов</div>
                        <div className="empty-desc" style={{ fontWeight: 200 }}>Самое время добавить новый контакт в базу</div>
                        <button className="card-clickable" style={{ 
                            padding: '12px 24px', borderRadius: 14, border: 'none', background: 'var(--primary)', color: 'white', fontWeight: 300, fontSize: 14, marginTop: 10
                        }} onClick={() => navigate('/clients/new')}>Добавить клиента</button>
                    </div>
                )}

                {viewMode === 'list' && filteredClients.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {filteredClients.map(client => {
                            const initial = client.full_name?.charAt(0).toUpperCase() || '?';
                            const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
                            const avatarBg = colors[initial.charCodeAt(0) % colors.length];

                            return (
                                <div 
                                    key={client.id} 
                                    className="card card-clickable fade-in" 
                                    style={{ 
                                        padding: '10px 16px', 
                                        border: '1px solid var(--border-light, rgba(0,0,0,0.06))', 
                                        background: 'var(--surface)', 
                                        borderRadius: 14, 
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.02)', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'space-between',
                                        gap: 12,
                                        cursor: 'pointer'
                                    }} 
                                    onClick={() => navigate(`/clients/${client.id}`)}
                                >
                                    {/* Left: Avatar + Contact (Name & Phone in 2 lines) */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
                                        <div style={{ 
                                            width: 38, 
                                            height: 38, 
                                            borderRadius: '50%', 
                                            background: avatarBg, 
                                            color: '#fff', 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            justifyContent: 'center', 
                                            fontWeight: 600, 
                                            fontSize: 14, 
                                            flexShrink: 0 
                                        }}>
                                            {initial}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 }}>
                                            <div style={{ 
                                                fontWeight: 600, 
                                                fontSize: 14, 
                                                color: 'var(--text)', 
                                                whiteSpace: 'nowrap', 
                                                overflow: 'hidden', 
                                                textOverflow: 'ellipsis',
                                                lineHeight: 1.3
                                            }}>
                                                {client.full_name}
                                            </div>
                                            <div style={{ 
                                                fontSize: 13, 
                                                color: 'var(--text-secondary)', 
                                                fontWeight: 400, 
                                                whiteSpace: 'nowrap', 
                                                overflow: 'hidden', 
                                                textOverflow: 'ellipsis',
                                                lineHeight: 1.3
                                            }}>
                                                {client.phone ? formatPhone(client.phone) : (client.phone_2 ? formatPhone(client.phone_2) : (client.email || 'Нет телефона'))}
                                                {client.phone && client.phone_2 ? ` · ${formatPhone(client.phone_2)}` : ''}
                                            </div>
                                            {Boolean(client.company_details?.inn || client.authorized_person?.name) && (
                                                <div style={{ 
                                                    fontSize: 11, 
                                                    color: 'var(--text-muted)', 
                                                    marginTop: 2,
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis'
                                                }}>
                                                    {client.company_details?.inn ? `ИНН: ${client.company_details.inn}` : ''}
                                                    {client.company_details?.inn && client.authorized_person?.name ? ' · ' : ''}
                                                    {client.authorized_person?.name ? `Предст.: ${client.authorized_person.name}` : ''}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right: Role Badges */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: '42%' }}>
                                        {(() => {
                                            const rawContracts = Array.isArray(client.agency_contracts) ? client.agency_contracts : [];
                                            const hasAnyContract = Boolean(client.has_agency_contract || client.agency_contract_date || rawContracts.length > 0);
                                            const clientDeals = (state.deals || []).filter(d => {
                                                const sIds = d.seller_ids || (d.seller_id ? [d.seller_id] : []);
                                                const bIds = d.buyer_ids || (d.buyer_id ? [d.buyer_id] : []);
                                                return sIds.includes(client.id) || bIds.includes(client.id);
                                            });
                                            const hasClosedDeal = clientDeals.some(d => ['closed', 'completed', 'deal_closed'].includes(d.status));
                                            const hasOpenDeal = clientDeals.some(d => !['closed', 'completed', 'deal_closed', 'cancelled', 'refused', 'failed'].includes(d.status));

                                            if (!hasAnyContract) {
                                                if ((hasClosedDeal || ['deal_closed', 'completed'].includes(client.status)) && !hasOpenDeal) {
                                                    return (
                                                        <span
                                                            title="Сделка по клиенту закрыта"
                                                            style={{
                                                                fontSize: 11,
                                                                color: '#0f766e',
                                                                fontWeight: 600,
                                                                background: 'rgba(15, 118, 110, 0.10)',
                                                                border: '1px solid rgba(15, 118, 110, 0.30)',
                                                                padding: '3px 7px',
                                                                borderRadius: 6,
                                                                whiteSpace: 'nowrap',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: 3
                                                            }}
                                                        >
                                                            <span>Исполнено</span>
                                                        </span>
                                                    );
                                                }
                                                return null;
                                            }
                                            const cAlerts = getClientContractAlerts(client, new Date(), { deals: state.deals });
                                            if (cAlerts.hasExpired) {
                                                return (
                                                    <span 
                                                        title="Внимание: срок агентского договора истёк! Требуется продление (если доступно) или перезаключение."
                                                        style={{ 
                                                            fontSize: 11, 
                                                            color: '#dc2626', 
                                                            fontWeight: 700, 
                                                            background: 'rgba(239, 68, 68, 0.12)', 
                                                            border: '1.5px solid #ef4444', 
                                                            padding: '3px 7px', 
                                                            borderRadius: 6, 
                                                            whiteSpace: 'nowrap',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: 3
                                                        }}
                                                    >
                                                        <AlertTriangle size={11} />
                                                        <span>АД истёк!</span>
                                                    </span>
                                                );
                                            }
                                            if (cAlerts.hasUrgentExpiring) {
                                                return (
                                                    <span 
                                                        title="Срочное напоминание: до окончания срока договора осталось менее 7 дней! Необходимо переподписать АД."
                                                        style={{ 
                                                            fontSize: 11, 
                                                            color: '#ea580c', 
                                                            fontWeight: 700, 
                                                            background: 'rgba(234, 88, 12, 0.14)', 
                                                            border: '1.5px solid #ea580c', 
                                                            padding: '3px 7px', 
                                                            borderRadius: 6, 
                                                            whiteSpace: 'nowrap',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: 3
                                                        }}
                                                    >
                                                        <Clock size={11} />
                                                        <span>Переподписать АД</span>
                                                    </span>
                                                );
                                            }
                                            if (cAlerts.hasExpiring) {
                                                return (
                                                    <span 
                                                        title="Внимание: срок агентского договора истекает в ближайшие 14 дней!"
                                                        style={{ 
                                                            fontSize: 11, 
                                                            color: '#d97706', 
                                                            fontWeight: 600, 
                                                            background: 'rgba(245, 158, 11, 0.12)', 
                                                            border: '1px solid #f59e0b', 
                                                            padding: '3px 7px', 
                                                            borderRadius: 6, 
                                                            whiteSpace: 'nowrap',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: 3
                                                        }}
                                                    >
                                                        <Clock size={11} />
                                                        <span>АД истекает</span>
                                                    </span>
                                                );
                                            }
                                            const allFulfilled = rawContracts.length > 0 && rawContracts.every(ct => ct.status === 'fulfilled');
                                            if (allFulfilled || client.status === 'deal_closed') {
                                                return (
                                                    <span 
                                                        title="Агентский договор исполнен (сделка успешно завершена)"
                                                        style={{ 
                                                            fontSize: 11, 
                                                            color: '#059669', 
                                                            fontWeight: 600, 
                                                            background: 'rgba(16, 185, 129, 0.12)', 
                                                            border: '1px solid rgba(16, 185, 129, 0.35)', 
                                                            padding: '3px 7px', 
                                                            borderRadius: 6, 
                                                            whiteSpace: 'nowrap',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: 3
                                                        }}
                                                    >
                                                        <FileText size={11} />
                                                        <span>АД исполнен</span>
                                                    </span>
                                                );
                                            }
                                            return (
                                                <span 
                                                    title={`Агентский договор заключен${client.agency_contract_date ? ` от ${new Date(client.agency_contract_date).toLocaleDateString('ru-RU')}` : ''}`}
                                                    style={{ 
                                                        fontSize: 11, 
                                                        color: '#059669', 
                                                        fontWeight: 600, 
                                                        background: '#ecfdf5', 
                                                        border: '1px solid #10b981', 
                                                        padding: '3px 7px', 
                                                        borderRadius: 6, 
                                                        whiteSpace: 'nowrap',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: 3
                                                    }}
                                                >
                                                    <FileText size={11} />
                                                    <span>АД</span>
                                                </span>
                                            );
                                        })()}
                                        {client.client_types?.map(t => {
                                            const isAgent = t === 'agent';
                                            const isLegal = t === 'legal_entity';
                                            return (
                                                <span key={t} style={{ 
                                                    fontSize: 11, 
                                                    color: isAgent ? '#059669' : (isLegal ? '#0284c7' : 'var(--text-secondary)'), 
                                                    fontWeight: (isAgent || isLegal) ? 600 : 400, 
                                                    background: isAgent ? '#ecfdf5' : (isLegal ? 'rgba(2, 132, 199, 0.10)' : 'var(--bg-light)'), 
                                                    border: isAgent ? '1px solid #10b981' : (isLegal ? '1px solid rgba(2, 132, 199, 0.3)' : '1px solid transparent'), 
                                                    padding: '3px 8px', 
                                                    borderRadius: 6, 
                                                    whiteSpace: 'nowrap' 
                                                }}>
                                                    {typeLabels[t] || t}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Модальное окно синхронизации и экспорта контактов */}
            {isSyncModalOpen && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 1200,
                    background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: 16
                }} onClick={() => setIsSyncModalOpen(false)}>
                    <div
                        className="card"
                        style={{
                            maxWidth: 480, width: '100%',
                            background: 'var(--surface)', borderRadius: 20,
                            padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.18)',
                            border: '1px solid var(--border-light)',
                            display: 'flex', flexDirection: 'column', gap: 16
                        }}
                        onClick={e => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{
                                    width: 38, height: 38, borderRadius: 12,
                                    background: 'rgba(0, 82, 255, 0.1)', color: 'var(--primary)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}>
                                    <BookUser size={20} />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Контакты и Google</h3>
                                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                                        Синхронизация ({filteredClients.length} контактов в выборке)
                                    </div>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsSyncModalOpen(false)}
                                style={{
                                    border: 'none', background: 'transparent',
                                    cursor: 'pointer', color: 'var(--text-muted)', padding: 4
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {/* Нативная синхронизация с телефоном */}
                            <button
                                type="button"
                                className="card-clickable"
                                onClick={handleNativeBatchSync}
                                disabled={isSyncingBatch}
                                style={{
                                    padding: '14px 16px', borderRadius: 14,
                                    border: '1.5px solid var(--primary)',
                                    background: 'rgba(0, 82, 255, 0.05)',
                                    display: 'flex', alignItems: 'flex-start', gap: 12,
                                    textAlign: 'left', cursor: isSyncingBatch ? 'wait' : 'pointer'
                                }}
                            >
                                <Smartphone size={22} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <span>В телефонную книгу Android</span>
                                        {isNativeContactsSupported() && (
                                            <span style={{ fontSize: 10, background: '#10b981', color: '#fff', padding: '1px 6px', borderRadius: 6 }}>
                                                Android активен
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                                        Записывает клиентов в контакты телефона с привязкой к Google-аккаунту (авто-облако Google Контакты).
                                    </div>
                                </div>
                            </button>

                            {/* Скачать мульти-vCard */}
                            <button
                                type="button"
                                className="card-clickable"
                                onClick={handleDownloadVCardBatch}
                                style={{
                                    padding: '12px 16px', borderRadius: 14,
                                    border: '1px solid var(--border-light)',
                                    background: 'var(--surface)',
                                    display: 'flex', alignItems: 'flex-start', gap: 12,
                                    textAlign: 'left', cursor: 'pointer'
                                }}
                            >
                                <Download size={20} color="var(--text)" style={{ flexShrink: 0, marginTop: 2 }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text)' }}>
                                        Скачать карточки контактов (.vcf)
                                    </div>
                                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                                        Универсальный файл vCard 3.0: открывается на смартфонах (Android, iOS) и ПК для импорта всех клиентов в 1 клик.
                                    </div>
                                </div>
                            </button>

                            {/* Скачать Google Contacts CSV */}
                            <button
                                type="button"
                                className="card-clickable"
                                onClick={handleDownloadGoogleCsv}
                                style={{
                                    padding: '12px 16px', borderRadius: 14,
                                    border: '1px solid var(--border-light)',
                                    background: 'var(--surface)',
                                    display: 'flex', alignItems: 'flex-start', gap: 12,
                                    textAlign: 'left', cursor: 'pointer'
                                }}
                            >
                                <Download size={20} color="var(--text)" style={{ flexShrink: 0, marginTop: 2 }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text)' }}>
                                        Экспорт для contacts.google.com (CSV)
                                    </div>
                                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                                        Файл формата Google Contacts: загружается на contacts.google.com с автоматическим ярлыком «REA CRM».
                                    </div>
                                </div>
                            </button>

                            {/* Стандартный CSV экспорт */}
                            <button
                                type="button"
                                className="card-clickable"
                                onClick={() => { handleExport(); setIsSyncModalOpen(false); }}
                                style={{
                                    padding: '10px 16px', borderRadius: 12,
                                    border: '1px solid var(--border-light)',
                                    background: 'var(--bg-light)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    fontSize: 12.5, color: 'var(--text-secondary)', cursor: 'pointer'
                                }}
                            >
                                <span>Экспорт таблицы в Excel / CSV</span>
                                <FileText size={15} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
