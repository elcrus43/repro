import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Search, X, Building2, Users, Target, Sparkles, FileCheck, ArrowRight, Briefcase } from 'lucide-react';
import { PROPERTY_TYPES } from '../data/constants';
import { formatPhone } from '../utils/format';
import {
    searchCrmEntities,
    addRecentItem,
    formatPropertySubtitle,
    formatRequestSubtitle,
    formatCrossServiceMeta,
} from '../utils/unifiedSearch';

/**
 * Поле сквозного поиска по объектам, клиентам, запросам, сделкам и совпадениям.
 * Располагается в шапке каждой вкладки.
 */
export function GlobalSearch({ placeholder = 'Сквозной поиск...', style = {}, className = '' }) {
    const { state } = useApp();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    // Закрытие при клике снаружи
    useEffect(() => {
        function handleClickOutside(e) {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Закрытие по Escape (только когда открыт выпадающий список)
    useEffect(() => {
        if (!isOpen) return undefined;
        function handleKeyDown(e) {
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    const results = useMemo(() => searchCrmEntities(query, state), [query, state]);

    const totalCount = results.properties.length + results.clients.length + results.deals.length + results.requests.length + results.matches.length + results.crossServices.length;
    const hasResults = totalCount > 0;

    const handleSelect = (url, recentMeta = null) => {
        if (recentMeta) {
            addRecentItem({ ...recentMeta, path: url });
        }
        setIsOpen(false);
        navigate(url);
    };

    return (
        <div ref={containerRef} className={className} style={{ position: 'relative', flex: '1 1 auto', maxWidth: 360, minWidth: 0, ...style }}>
            {/* Поле ввода поиска */}
            <div style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                background: 'var(--bg-light, rgba(0,0,0,0.03))',
                borderRadius: 12,
                border: isOpen ? '1px solid var(--primary)' : '1px solid var(--border-light, rgba(0,0,0,0.08))',
                transition: 'border-color 0.2s var(--ease-spring), box-shadow 0.2s var(--ease-spring)',
                boxShadow: isOpen ? '0 0 0 3px rgba(0, 82, 255, 0.12)' : 'none'
            }}>
                <Search size={16} color={isOpen ? 'var(--primary)' : 'var(--text-muted)'} style={{ position: 'absolute', left: 12, pointerEvents: 'none', transition: 'color 0.2s', flexShrink: 0 }} />
                <input
                    type="text"
                    value={query}
                    onChange={e => {
                        setQuery(e.target.value);
                        if (!isOpen) setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    placeholder={placeholder}
                    style={{
                        width: '100%',
                        height: 38,
                        padding: '0 30px 0 36px',
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        fontSize: 13,
                        color: 'var(--text)',
                        borderRadius: 12
                    }}
                />
                {query && (
                    <button
                        type="button"
                        onClick={() => {
                            setQuery('');
                        }}
                        style={{
                            position: 'absolute',
                            right: 8,
                            width: 22,
                            height: 22,
                            borderRadius: '50%',
                            background: 'rgba(0,0,0,0.06)',
                            border: 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: 'var(--text-muted)'
                        }}
                    >
                        <X size={12} />
                    </button>
                )}
            </div>

            {/* Выпадающие результаты поиска */}
            {isOpen && query.trim().length > 0 && (
                <div style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    minWidth: 'min(320px, calc(100vw - 28px))',
                    width: '100%',
                    maxWidth: 'min(440px, calc(100vw - 28px))',
                    maxHeight: '440px',
                    background: 'var(--surface, #ffffff)',
                    border: '1px solid var(--border-light, #e2e8f0)',
                    borderRadius: 16,
                    boxShadow: '0 16px 40px rgba(0,0,0,0.14)',
                    zIndex: 2500,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    animation: 'springDropdown 0.25s var(--ease-spring)',
                    transformOrigin: 'top right'
                }}>
                    {!hasResults ? (
                        <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                            Ничего не найдено по запросу «{query}»
                        </div>
                    ) : (
                        <div style={{ padding: '6px 0' }}>
                            {/* Объекты */}
                            {results.properties.length > 0 && (
                                <div>
                                    <div style={{ padding: '6px 14px', fontSize: 11, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Building2 size={13} /> Объекты ({results.properties.length})
                                    </div>
                                    {results.properties.map(p => {
                                        const title = p.address || p.city || 'Объект';
                                        const subtitle = formatPropertySubtitle(p);
                                        return (
                                        <div
                                            key={p.id}
                                            onClick={() => handleSelect(`/properties/${p.id}`, { id: `prop-${p.id}`, type: 'property', title, subtitle, badge: p.deal_type === 'rent' ? 'Аренда' : 'Продажа' })}
                                            className="card-clickable search-result-row"
                                            style={{ padding: '8px 14px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                                        >
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {title}
                                                </div>
                                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                                    {subtitle}
                                                </div>
                                            </div>
                                            <ArrowRight size={13} color="var(--text-muted)" style={{ flexShrink: 0, marginLeft: 8 }} />
                                        </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Клиенты */}
                            {results.clients.length > 0 && (
                                <div style={{ marginTop: 4 }}>
                                    <div style={{ padding: '6px 14px', fontSize: 11, fontWeight: 700, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Users size={13} /> Клиенты ({results.clients.length})
                                    </div>
                                    {results.clients.map(c => {
                                        const subtitle = formatPhone(c.phone || (c.phones && c.phones[0])) || 'Телефон не указан';
                                        const badge = c.type === 'seller' ? 'Продавец' : (c.type === 'landlord' ? 'Арендодатель' : 'Покупатель');
                                        return (
                                        <div
                                            key={c.id}
                                            onClick={() => handleSelect(`/clients/${c.id}`, { id: `client-${c.id}`, type: 'client', title: c.full_name, subtitle, badge })}
                                            className="card-clickable search-result-row"
                                            style={{ padding: '8px 14px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                                        >
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {c.full_name}
                                                </div>
                                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                                    {subtitle}
                                                </div>
                                            </div>
                                            <ArrowRight size={13} color="var(--text-muted)" style={{ flexShrink: 0, marginLeft: 8 }} />
                                        </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Сделки */}
                            {results.deals.length > 0 && (
                                <div style={{ marginTop: 4 }}>
                                    <div style={{ padding: '6px 14px', fontSize: 11, fontWeight: 700, color: '#8b5cf6', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <FileCheck size={13} /> Сделки ({results.deals.length})
                                    </div>
                                    {results.deals.map(d => {
                                        const title = d.title || 'Сделка';
                                        const subtitle = d.stage ? `Этап: ${d.stage}` : 'В работе';
                                        return (
                                        <div
                                            key={d.id}
                                            onClick={() => handleSelect('/tasks', { id: `deal-${d.id}`, type: 'deal', title, subtitle })}
                                            className="card-clickable search-result-row"
                                            style={{ padding: '8px 14px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                                        >
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {title}
                                                </div>
                                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                                    {subtitle}
                                                </div>
                                            </div>
                                            <ArrowRight size={13} color="var(--text-muted)" style={{ flexShrink: 0, marginLeft: 8 }} />
                                        </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Запросы */}
                            {results.requests.length > 0 && (
                                <div style={{ marginTop: 4 }}>
                                    <div style={{ padding: '6px 14px', fontSize: 11, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Target size={13} /> Запросы ({results.requests.length})
                                    </div>
                                    {results.requests.map(r => {
                                        const title = r.property_types?.map(t => PROPERTY_TYPES[t] || t).join(', ') || 'Запрос';
                                        const subtitle = formatRequestSubtitle(r, state.clients);
                                        return (
                                        <div
                                            key={r.id}
                                            onClick={() => handleSelect(`/requests/${r.id}`, { id: `req-${r.id}`, type: 'request', title, subtitle, badge: r.status === 'active' ? 'Актуально' : null })}
                                            className="card-clickable search-result-row"
                                            style={{ padding: '8px 14px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                                        >
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {title}
                                                </div>
                                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                                    {subtitle}
                                                </div>
                                            </div>
                                            <ArrowRight size={13} color="var(--text-muted)" style={{ flexShrink: 0, marginLeft: 8 }} />
                                        </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Совпадения */}
                            {results.matches.length > 0 && (
                                <div style={{ marginTop: 4 }}>
                                    <div style={{ padding: '6px 14px', fontSize: 11, fontWeight: 700, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Sparkles size={13} /> Совпадения ({results.matches.length})
                                    </div>
                                    {results.matches.map(m => {
                                        const title = `Совпадение ${m.score}%`;
                                        const subtitle = m.status === 'deal' ? 'Сделка' : m.status || 'Активно';
                                        return (
                                        <div
                                            key={m.id}
                                            onClick={() => handleSelect(`/matches/${m.id}`, { id: `match-${m.id}`, type: 'match', title, subtitle })}
                                            className="card-clickable search-result-row"
                                            style={{ padding: '8px 14px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                                        >
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>
                                                    {title}
                                                </div>
                                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                                    {subtitle}
                                                </div>
                                            </div>
                                            <ArrowRight size={13} color="var(--text-muted)" style={{ flexShrink: 0, marginLeft: 8 }} />
                                        </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Кросс-услуги */}
                            {results.crossServices.length > 0 && (
                                <div style={{ marginTop: 4 }}>
                                    <div style={{ padding: '6px 14px', fontSize: 11, fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Briefcase size={13} /> Кросс-услуги ({results.crossServices.length})
                                    </div>
                                    {results.crossServices.map(cs => {
                                        const meta = formatCrossServiceMeta(cs);
                                        return (
                                            <div
                                                key={cs.id}
                                                onClick={() => handleSelect('/cross-services', { id: `cs-${cs.id}`, type: 'cross_service', title: meta.title, subtitle: meta.subtitle })}
                                                className="card-clickable search-result-row"
                                                style={{ padding: '8px 14px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                                            >
                                                <div style={{ minWidth: 0 }}>
                                                    <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {meta.title}
                                                    </div>
                                                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                                        {meta.subtitle}
                                                    </div>
                                                </div>
                                                <ArrowRight size={13} color="var(--text-muted)" style={{ flexShrink: 0, marginLeft: 8 }} />
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
