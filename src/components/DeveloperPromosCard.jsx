import React from 'react';
import {
    Tag,
    Search,
    Copy,
    ExternalLink,
    Plus,
    RotateCcw,
    Trash2,
    Check,
    Archive,
    ArchiveRestore,
    Calendar,
} from 'lucide-react';
import {
    mergeDeveloperPromos,
    getStoredDeveloperPromosState,
    saveDeveloperPromosStateLocal,
    getCurrentMonthKey,
    formatMonthLabel,
} from '../data/developerPromos';

const DEVELOPER_FILTERS = [
    { id: 'all', label: 'Все' },
    { id: 'ksm', label: 'КСМ' },
    { id: 'profstroy', label: 'ПрофСтрой' },
    { id: 'stroysoyuz', label: 'Стройсоюз' },
    { id: 'kino', label: 'КИНО' },
    { id: 'kssk', label: 'КССК' },
];

export function DeveloperPromosCard({
    user,
    dispatch,
    toast,
    currentMonthKey: propMonthKey,
}) {
    const currentMonthKey = propMonthKey || getCurrentMonthKey();
    const [promosState, setPromosState] = React.useState(() => getStoredDeveloperPromosState(user));
    const [sectionTab, setSectionTab] = React.useState('current'); // 'current' | 'archive'
    const [selectedMonth, setSelectedMonth] = React.useState('all');
    const [activeFilter, setActiveFilter] = React.useState('all');
    const [searchQuery, setSearchQuery] = React.useState('');
    const [showOnlyActive, setShowOnlyActive] = React.useState(false);
    const [isAdding, setIsAdding] = React.useState(false);
    const [copiedId, setCopiedId] = React.useState(null);
    const [draft, setDraft] = React.useState({
        developerName: '',
        monthKey: currentMonthKey,
        title: '',
        validUntil: '',
        commission: '',
        description: '',
        contact: '',
    });

    React.useEffect(() => {
        const fromUser = user?.passport_details?.developer_promos_state;
        if (fromUser && typeof fromUser === 'object') {
            setPromosState({
                disabledIds: Array.isArray(fromUser.disabledIds) ? fromUser.disabledIds : [],
                archivedIds: Array.isArray(fromUser.archivedIds) ? fromUser.archivedIds : [],
                unarchivedIds: Array.isArray(fromUser.unarchivedIds) ? fromUser.unarchivedIds : [],
                customPromos: Array.isArray(fromUser.customPromos) ? fromUser.customPromos : [],
            });
        }
    }, [user]);

    const promos = React.useMemo(
        () => mergeDeveloperPromos(promosState, currentMonthKey),
        [promosState, currentMonthKey],
    );

    const currentPromos = React.useMemo(() => promos.filter((p) => !p.archived), [promos]);
    const archivedPromos = React.useMemo(() => promos.filter((p) => p.archived), [promos]);

    const tabPromos = sectionTab === 'archive' ? archivedPromos : currentPromos;

    const availableMonths = React.useMemo(() => {
        const keys = new Set();
        for (const p of tabPromos) {
            if (p.monthKey) keys.add(p.monthKey);
        }
        return Array.from(keys).sort((a, b) => b.localeCompare(a));
    }, [tabPromos]);

    React.useEffect(() => {
        if (selectedMonth !== 'all' && !availableMonths.includes(selectedMonth)) {
            setSelectedMonth('all');
        }
    }, [availableMonths, selectedMonth]);

    const filteredPromos = React.useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return tabPromos.filter((p) => {
            if (selectedMonth !== 'all' && p.monthKey !== selectedMonth) return false;
            if (showOnlyActive && !p.active) return false;
            if (activeFilter !== 'all' && p.developerId !== activeFilter) return false;
            if (!q) return true;
            const hay = `${p.developerName} ${p.title} ${p.description} ${p.commission} ${p.contact}`.toLowerCase();
            return hay.includes(q);
        });
    }, [tabPromos, selectedMonth, activeFilter, searchQuery, showOnlyActive]);

    const activeCount = currentPromos.filter((p) => p.active).length;

    const persistState = async (nextState, successMsg) => {
        setPromosState(nextState);
        saveDeveloperPromosStateLocal(nextState);
        if (dispatch && user?.id) {
            try {
                const updatedPassport = {
                    ...(user?.passport_details || {}),
                    tax_status: user?.tax_status || user?.passport_details?.tax_status || 'Самозанятый',
                    developer_promos_state: nextState,
                };
                await dispatch({
                    type: 'UPDATE_PROFILE',
                    profile: {
                        ...user,
                        id: user.id,
                        passport_details: updatedPassport,
                    },
                });
            } catch {
                toast?.error('Сохранено локально, но не удалось синхронизировать с профилем');
                return;
            }
        }
        if (successMsg) {
            toast?.success(successMsg);
        }
    };

    const handleTogglePromo = (promoId) => {
        const currentDisabled = new Set(promosState.disabledIds || []);
        if (currentDisabled.has(promoId)) {
            currentDisabled.delete(promoId);
        } else {
            currentDisabled.add(promoId);
        }
        persistState(
            {
                ...promosState,
                disabledIds: Array.from(currentDisabled),
            },
            'Статус акции обновлен',
        );
    };

    const handleArchivePromo = (promoId) => {
        const nextArchived = new Set(promosState.archivedIds || []);
        const nextUnarchived = new Set(promosState.unarchivedIds || []);
        nextArchived.add(promoId);
        nextUnarchived.delete(promoId);
        persistState(
            {
                ...promosState,
                archivedIds: Array.from(nextArchived),
                unarchivedIds: Array.from(nextUnarchived),
            },
            'Акция убрана в архив',
        );
    };

    const handleRestorePromo = (promoId) => {
        const nextArchived = new Set(promosState.archivedIds || []);
        const nextUnarchived = new Set(promosState.unarchivedIds || []);
        nextArchived.delete(promoId);
        nextUnarchived.add(promoId);
        persistState(
            {
                ...promosState,
                archivedIds: Array.from(nextArchived),
                unarchivedIds: Array.from(nextUnarchived),
            },
            'Акция восстановлена из архива',
        );
    };

    const handleAddCustomPromo = (e) => {
        e.preventDefault();
        if (!draft.developerName.trim() || !draft.title.trim()) {
            toast?.error('Укажите застройщика и название акции');
            return;
        }
        const monthKey = /^\d{4}-\d{2}$/.test(draft.monthKey) ? draft.monthKey : currentMonthKey;
        const newPromo = {
            id: `custom-${Date.now()}`,
            developerId: 'custom',
            developerName: draft.developerName.trim(),
            sourceChannel: 'Добавлено вручную',
            monthKey,
            title: draft.title.trim(),
            category: 'Своя акция',
            validUntil: draft.validUntil.trim() || 'Бессрочно',
            updatedAt: new Date().toLocaleDateString('ru-RU'),
            commission: draft.commission.trim() || 'По регламенту',
            description: draft.description.trim() || draft.title.trim(),
            contact: draft.contact.trim(),
            url: '',
            replyTemplate: '',
            active: true,
        };
        const nextState = {
            ...promosState,
            customPromos: [newPromo, ...(promosState.customPromos || [])],
        };
        persistState(nextState, `Акция сохранена на ${formatMonthLabel(monthKey)}`);
        setDraft({
            developerName: '',
            monthKey: currentMonthKey,
            title: '',
            validUntil: '',
            commission: '',
            description: '',
            contact: '',
        });
        setIsAdding(false);
        setSectionTab(monthKey < currentMonthKey ? 'archive' : 'current');
    };

    const handleDeleteCustomPromo = (promoId) => {
        const nextCustom = (promosState.customPromos || []).filter((p) => p.id !== promoId);
        const nextDisabled = (promosState.disabledIds || []).filter((id) => id !== promoId);
        const nextArchived = (promosState.archivedIds || []).filter((id) => id !== promoId);
        const nextUnarchived = (promosState.unarchivedIds || []).filter((id) => id !== promoId);
        persistState(
            {
                disabledIds: nextDisabled,
                archivedIds: nextArchived,
                unarchivedIds: nextUnarchived,
                customPromos: nextCustom,
            },
            'Пользовательская акция удалена',
        );
    };

    const handleResetDefaults = () => {
        persistState(
            { disabledIds: [], archivedIds: [], unarchivedIds: [], customPromos: [] },
            'Список акций сброшен к базовому',
        );
    };

    const handleCopy = async (promo) => {
        const text = [
            `${promo.developerName}: ${promo.title}`,
            promo.monthKey ? `Месяц: ${formatMonthLabel(promo.monthKey)}` : '',
            promo.description,
            promo.commission ? `КВ: ${promo.commission}` : '',
            promo.validUntil ? `Срок: до ${promo.validUntil}` : '',
            promo.contact ? `Контакт: ${promo.contact}` : '',
        ]
            .filter(Boolean)
            .join('\n');
        try {
            if (navigator?.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
            }
            setCopiedId(promo.id);
            toast?.success('Условия акции скопированы');
            setTimeout(() => setCopiedId((prev) => (prev === promo.id ? null : prev)), 1500);
        } catch {
            toast?.error('Не удалось скопировать текст');
        }
    };

    const hasCustomChanges =
        (promosState.disabledIds?.length || 0) > 0 ||
        (promosState.archivedIds?.length || 0) > 0 ||
        (promosState.unarchivedIds?.length || 0) > 0 ||
        (promosState.customPromos?.length || 0) > 0;

    return (
        <div
            className="card"
            style={{
                padding: '24px',
                borderRadius: 28,
                border: 'none',
                boxShadow: '0 8px 32px rgba(0,0,0,0.03)',
                background: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
            }}
        >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                    style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: 'rgba(0, 82, 255, 0.08)',
                        color: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Tag size={20} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="font-oswald" style={{ fontSize: 15, fontWeight: 400, color: 'var(--text)' }}>
                        Акции и предложения застройщиков
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', opacity: 0.75, fontWeight: 300 }}>
                        Помесячное хранение условий и КВ по Кирову (прошлые месяцы - в архиве)
                    </div>
                </div>
                <span
                    style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: 12,
                        background: 'var(--bg-light)',
                        color: 'var(--primary)',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {activeCount} из {currentPromos.length}
                </span>
            </div>

            {/* Section Tabs: Актуальные / Архив */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                    type="button"
                    onClick={() => setSectionTab('current')}
                    style={{
                        height: 36,
                        padding: '0 14px',
                        borderRadius: 12,
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 600,
                        background: sectionTab === 'current' ? 'var(--primary)' : 'var(--bg-light)',
                        color: sectionTab === 'current' ? '#fff' : 'var(--text)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                    }}
                >
                    <span>Актуальные ({currentPromos.length})</span>
                </button>
                <button
                    type="button"
                    onClick={() => setSectionTab('archive')}
                    style={{
                        height: 36,
                        padding: '0 14px',
                        borderRadius: 12,
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 600,
                        background: sectionTab === 'archive' ? 'var(--primary)' : 'var(--bg-light)',
                        color: sectionTab === 'archive' ? '#fff' : 'var(--text)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                    }}
                >
                    <Archive size={14} />
                    <span>Архив ({archivedPromos.length})</span>
                </button>

                {/* Month Filter */}
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} style={{ color: 'var(--text-secondary)', opacity: 0.7 }} />
                    <select
                        aria-label="Фильтр по месяцу"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        style={{
                            height: 36,
                            padding: '0 10px',
                            borderRadius: 12,
                            border: 'none',
                            background: 'var(--bg-light)',
                            color: 'var(--text)',
                            fontSize: 12,
                            cursor: 'pointer',
                        }}
                    >
                        <option value="all">Все месяцы</option>
                        {availableMonths.map((mk) => (
                            <option key={mk} value={mk}>
                                {formatMonthLabel(mk)}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Search & Actions */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: '1 1 200px' }}>
                    <Search
                        size={14}
                        style={{
                            position: 'absolute',
                            left: 12,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--text-secondary)',
                            opacity: 0.6,
                        }}
                    />
                    <input
                        className="form-input"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Поиск по ЖК, застройщику или скидке..."
                        style={{
                            width: '100%',
                            height: 38,
                            paddingLeft: 32,
                            borderRadius: 12,
                            background: 'var(--bg-light)',
                            border: 'none',
                            fontSize: 12,
                        }}
                    />
                </div>
                <button
                    type="button"
                    onClick={() => setShowOnlyActive((v) => !v)}
                    style={{
                        height: 38,
                        padding: '0 12px',
                        borderRadius: 12,
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 500,
                        background: showOnlyActive ? 'var(--primary)' : 'var(--bg-light)',
                        color: showOnlyActive ? '#fff' : 'var(--text)',
                    }}
                >
                    Только активные
                </button>
                <button
                    type="button"
                    onClick={() => setIsAdding((v) => !v)}
                    style={{
                        height: 38,
                        padding: '0 12px',
                        borderRadius: 12,
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 600,
                        background: 'rgba(0, 82, 255, 0.1)',
                        color: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                    }}
                >
                    <Plus size={14} />
                    <span>Добавить</span>
                </button>
            </div>

            {/* Developer Filter Pills */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {DEVELOPER_FILTERS.map((f) => {
                    const selected = activeFilter === f.id;
                    return (
                        <button
                            key={f.id}
                            type="button"
                            onClick={() => setActiveFilter(f.id)}
                            style={{
                                padding: '6px 12px',
                                borderRadius: 10,
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: 12,
                                fontWeight: selected ? 600 : 400,
                                background: selected ? 'var(--primary)' : 'var(--bg-light)',
                                color: selected ? '#fff' : 'var(--text-secondary)',
                            }}
                        >
                            {f.label}
                        </button>
                    );
                })}
            </div>

            {/* Add Custom Promo Form */}
            {isAdding && (
                <form
                    onSubmit={handleAddCustomPromo}
                    style={{
                        padding: 14,
                        borderRadius: 16,
                        background: 'var(--bg-light)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                    }}
                >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                        <input
                            className="form-input"
                            placeholder="Застройщик (например, СМУ-5)"
                            value={draft.developerName}
                            onChange={(e) => setDraft((p) => ({ ...p, developerName: e.target.value }))}
                            style={{ borderRadius: 10, height: 38, background: 'var(--surface)', border: 'none', fontSize: 12 }}
                        />
                        <input
                            className="form-input"
                            type="month"
                            aria-label="Месяц акции"
                            value={draft.monthKey}
                            onChange={(e) => setDraft((p) => ({ ...p, monthKey: e.target.value }))}
                            style={{ borderRadius: 10, height: 38, background: 'var(--surface)', border: 'none', fontSize: 12 }}
                        />
                        <input
                            className="form-input"
                            placeholder="Срок (например, 15.12.2026)"
                            value={draft.validUntil}
                            onChange={(e) => setDraft((p) => ({ ...p, validUntil: e.target.value }))}
                            style={{ borderRadius: 10, height: 38, background: 'var(--surface)', border: 'none', fontSize: 12 }}
                        />
                    </div>
                    <input
                        className="form-input"
                        placeholder="Заголовок акции"
                        value={draft.title}
                        onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                        style={{ borderRadius: 10, height: 38, background: 'var(--surface)', border: 'none', fontSize: 12 }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <input
                            className="form-input"
                            placeholder="КВ агента (например, 3%)"
                            value={draft.commission}
                            onChange={(e) => setDraft((p) => ({ ...p, commission: e.target.value }))}
                            style={{ borderRadius: 10, height: 38, background: 'var(--surface)', border: 'none', fontSize: 12 }}
                        />
                        <input
                            className="form-input"
                            placeholder="Контакт / ссылка"
                            value={draft.contact}
                            onChange={(e) => setDraft((p) => ({ ...p, contact: e.target.value }))}
                            style={{ borderRadius: 10, height: 38, background: 'var(--surface)', border: 'none', fontSize: 12 }}
                        />
                    </div>
                    <textarea
                        className="form-input"
                        rows={2}
                        placeholder="Условия акции и список лотов..."
                        value={draft.description}
                        onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
                        style={{ borderRadius: 10, padding: '8px 12px', background: 'var(--surface)', border: 'none', fontSize: 12, resize: 'vertical' }}
                    />
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ borderRadius: 10, height: 34, padding: '0 14px', fontSize: 12 }}
                            onClick={() => setIsAdding(false)}
                        >
                            Отмена
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ borderRadius: 10, height: 34, padding: '0 14px', fontSize: 12 }}
                        >
                            Сохранить акцию
                        </button>
                    </div>
                </form>
            )}

            {/* Promos List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredPromos.length === 0 ? (
                    <div
                        style={{
                            padding: '18px',
                            borderRadius: 16,
                            background: 'var(--bg-light)',
                            textAlign: 'center',
                            fontSize: 12,
                            color: 'var(--text-secondary)',
                        }}
                    >
                        {sectionTab === 'archive'
                            ? 'В архиве пока нет акций'
                            : 'По выбранному фильтру акций не найдено'}
                    </div>
                ) : (
                    filteredPromos.map((promo) => (
                        <div
                            key={promo.id}
                            style={{
                                padding: '14px 16px',
                                borderRadius: 18,
                                background: 'var(--bg-light)',
                                opacity: promo.active ? 1 : 0.58,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 8,
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                        <span
                                            style={{
                                                fontSize: 11,
                                                fontWeight: 700,
                                                padding: '2px 8px',
                                                borderRadius: 8,
                                                background: 'var(--surface)',
                                                color: 'var(--primary)',
                                            }}
                                        >
                                            {promo.developerName}
                                        </span>
                                        {promo.monthKey && (
                                            <span
                                                style={{
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                    padding: '2px 8px',
                                                    borderRadius: 8,
                                                    background: 'var(--surface)',
                                                    color: 'var(--text-secondary)',
                                                }}
                                            >
                                                {formatMonthLabel(promo.monthKey)}
                                            </span>
                                        )}
                                        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                                            до {promo.validUntil}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                                        {promo.title}
                                    </div>
                                </div>

                                <input
                                    type="checkbox"
                                    role="switch"
                                    aria-label={`Акция ${promo.title}`}
                                    checked={promo.active}
                                    onChange={() => handleTogglePromo(promo.id)}
                                    style={{ width: 18, height: 18, cursor: 'pointer', accentColor: 'var(--primary)' }}
                                />
                            </div>

                            <div style={{ fontSize: 12, lineHeight: 1.45, color: 'var(--text)', opacity: 0.9 }}>
                                {promo.description}
                            </div>

                            <div style={{ fontSize: 11, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {promo.commission && (
                                    <div>
                                        <strong>КВ:</strong> {promo.commission}
                                    </div>
                                )}
                                {promo.contact && (
                                    <div>
                                        <strong>Контакт:</strong> {promo.contact}
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 2 }}>
                                <button
                                    type="button"
                                    onClick={() => handleCopy(promo)}
                                    style={{
                                        border: 'none',
                                        background: 'var(--surface)',
                                        color: 'var(--text)',
                                        borderRadius: 10,
                                        padding: '6px 10px',
                                        fontSize: 11,
                                        fontWeight: 600,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 5,
                                        cursor: 'pointer',
                                    }}
                                >
                                    {copiedId === promo.id ? <Check size={12} /> : <Copy size={12} />}
                                    <span>{copiedId === promo.id ? 'Скопировано' : 'Скопировать'}</span>
                                </button>

                                {promo.url && (
                                    <a
                                        href={promo.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{
                                            background: 'var(--surface)',
                                            color: 'var(--primary)',
                                            borderRadius: 10,
                                            padding: '6px 10px',
                                            fontSize: 11,
                                            fontWeight: 600,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 5,
                                            textDecoration: 'none',
                                        }}
                                    >
                                        <ExternalLink size={12} />
                                        <span>Открыть</span>
                                    </a>
                                )}

                                {promo.archived ? (
                                    <button
                                        type="button"
                                        onClick={() => handleRestorePromo(promo.id)}
                                        aria-label={`Восстановить ${promo.title}`}
                                        style={{
                                            border: 'none',
                                            background: 'var(--surface)',
                                            color: 'var(--primary)',
                                            borderRadius: 10,
                                            padding: '6px 10px',
                                            fontSize: 11,
                                            fontWeight: 600,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 5,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <ArchiveRestore size={12} />
                                        <span>Восстановить</span>
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleArchivePromo(promo.id)}
                                        aria-label={`В архив ${promo.title}`}
                                        style={{
                                            border: 'none',
                                            background: 'var(--surface)',
                                            color: 'var(--text-secondary)',
                                            borderRadius: 10,
                                            padding: '6px 10px',
                                            fontSize: 11,
                                            fontWeight: 600,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 5,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <Archive size={12} />
                                        <span>В архив</span>
                                    </button>
                                )}

                                {promo.isCustom && (
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteCustomPromo(promo.id)}
                                        aria-label={`Удалить ${promo.title}`}
                                        style={{
                                            border: 'none',
                                            background: 'rgba(239, 68, 68, 0.1)',
                                            color: 'var(--danger)',
                                            borderRadius: 10,
                                            padding: '6px 10px',
                                            fontSize: 11,
                                            fontWeight: 600,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 4,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <Trash2 size={12} />
                                        <span>Удалить</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {hasCustomChanges && (
                <button
                    type="button"
                    onClick={handleResetDefaults}
                    style={{
                        alignSelf: 'flex-start',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-secondary)',
                        fontSize: 11,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        cursor: 'pointer',
                        padding: '2px 4px',
                    }}
                >
                    <RotateCcw size={12} />
                    <span>Сбросить изменения</span>
                </button>
            )}
        </div>
    );
}
