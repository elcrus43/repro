import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { neonDb } from '../../lib/neon';
import { MapPin, Home, Maximize, Layers, Phone, MessageCircle } from 'lucide-react';
import { formatNumber, stripPhone } from '../../utils/format';
import { PROPERTY_TYPES } from '../../data/constants';
import { usePageMeta } from '../../hooks/usePageMeta';

export function PublicPropertyPage() {
    const { slug } = useParams();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [property, setProperty] = useState(null);
    const [agent, setAgent] = useState(null);

    usePageMeta({
        title: property?.title ? `${property.title} - REA CRM` : 'Объект недвижимости - REA CRM',
        noindex: true,
    });

    const fetchData = useCallback(async () => {
        try {
            if (!slug) throw new Error('Идентификатор объекта не указан');

            // Get property details from Neon (только безопасные публичные поля)
            const { data: props, error: propErr } = await neonDb.query(
                `SELECT p.id, p.title, p.price, p.address, p.city, p.rooms, p.area_total, p.floor, p.floors_total, p.property_type, p.building_type, p.description, p.images, p.cover_image, json_build_object('full_name', prof.full_name, 'phone', prof.phone, 'agency_name', prof.agency_name) as profiles FROM properties p LEFT JOIN profiles prof ON p.realtor_id = prof.id WHERE p.id = $1`,
                [slug]
            );

            if (propErr) throw propErr;
            if (!props || props.length === 0) throw new Error('Объект недвижимости не найден');
            
            const prop = props[0];
            setProperty(prop);
            setAgent(prop.profiles);
        } catch (e) {
            console.error(e);
            setError(e.message || 'Ошибка загрузки объекта');
        } finally {
            setLoading(false);
        }
    }, [slug]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) return <div className="loading-screen">Загрузка...</div>;
    if (error) return (
        <div style={{ padding: 40, textAlign: 'center' }}>
            <h2>Ошибка</h2>
            <p>{error}</p>
        </div>
    );

    const price = property.price;
    const address = property.address || property.city;
    const coverImg = property.cover_image || (Array.isArray(property.images) && property.images[0]);

    return (
        <div className="public-property-page" style={{ background: '#F9FAFB', minHeight: '100vh', paddingBottom: 80 }}>
            {/* Gallery Placeholder */}
            {coverImg ? (
                <div style={{ width: '100%', maxHeight: 360, overflow: 'hidden', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src={coverImg} alt={property.title || 'Объект'} style={{ width: '100%', maxHeight: 360, objectFit: 'cover' }} />
                </div>
            ) : (
                <div style={{ width: '100%', aspectRatio: '16/9', background: '#E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Home size={64} color="#9CA3AF" />
                </div>
            )}

            <div style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, color: '#111827' }}>
                            {price ? `${formatNumber(price)} ₽` : 'Цена по запросу'}
                        </h1>
                        <p style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#6B7280', fontSize: 15, marginTop: 4 }}>
                            <MapPin size={16} /> {address}
                        </p>
                    </div>
                    <div style={{ background: '#EEF2FF', color: '#4F46E5', padding: '6px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600 }}>
                        {PROPERTY_TYPES[property.property_type]}
                    </div>
                </div>

                {/* Specs Grid */}
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: (['apartment', 'room', 'commercial'].includes(property.property_type) && property.floor) || (property.property_type === 'house' && property.floors_total) ? 'repeat(2, 1fr)' : '1fr', 
                    gap: 12, 
                    marginBottom: 24 
                }}>
                    <div style={{ background: 'var(--surface)', padding: 12, borderRadius: 12, border: '1px solid #F3F4F6' }}>
                        <div style={{ color: '#9CA3AF', fontSize: 12, marginBottom: 4 }}>Площадь</div>
                        <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Maximize size={16} color="#4F46E5" /> {property.area_total} м²
                        </div>
                    </div>
                    {['apartment', 'room', 'commercial'].includes(property.property_type) && property.floor && (
                        <div style={{ background: 'var(--surface)', padding: 12, borderRadius: 12, border: '1px solid #F3F4F6' }}>
                            <div style={{ color: '#9CA3AF', fontSize: 12, marginBottom: 4 }}>Этаж</div>
                            <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Layers size={16} color="#4F46E5" /> {property.floor} {property.floors_total ? `/ ${property.floors_total}` : ''}
                            </div>
                        </div>
                    )}
                    {property.property_type === 'house' && property.floors_total && (
                        <div style={{ background: 'var(--surface)', padding: 12, borderRadius: 12, border: '1px solid #F3F4F6' }}>
                            <div style={{ color: '#9CA3AF', fontSize: 12, marginBottom: 4 }}>Этажность</div>
                            <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Layers size={16} color="#4F46E5" /> {property.floors_total} эт.
                            </div>
                        </div>
                    )}
                </div>

                {/* Description */}
                <div style={{ marginBottom: 24 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Описание</h3>
                    <p style={{ color: '#4B5563', lineHeight: 1.6, fontSize: 15 }}>
                        {property.description || 'Описание уточняйте у агента.'}
                    </p>
                </div>

                {/* Agent Card */}
                {agent && (
                    <div style={{ background: 'var(--surface)', padding: 16, borderRadius: 16, border: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 24, background: '#4F46E5', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700 }}>
                            {agent.full_name[0]}
                        </div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: 16 }}>{agent.full_name}</div>
                            <div style={{ color: '#6B7280', fontSize: 13 }}>{agent.agency_name || 'Ваш риелтор'}</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Sticky Actions */}
            <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--surface)', padding: '12px 20px', borderTop: '1px solid #F3F4F6', display: 'flex', gap: 12, zIndex: 100 }}>
                <a href={agent?.phone ? `tel:+${stripPhone(agent.phone)}` : '#'} style={{ flex: 1, height: 48, background: '#4F46E5', color: 'white', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, textDecoration: 'none', fontWeight: 600 }}>
                    <Phone size={20} /> Позвонить
                </a>
                <a href={agent?.phone ? `https://wa.me/${stripPhone(agent.phone)}` : '#'} style={{ width: 48, height: 48, background: '#DCFCE7', color: '#166534', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MessageCircle size={24} />
                </a>
            </div>
        </div>
    );
}
