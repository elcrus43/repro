import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DeveloperPromosCard } from './DeveloperPromosCard';
import { DEVELOPER_PROMOS_STORAGE_KEY } from '../data/developerPromos';

describe('DeveloperPromosCard', () => {
    beforeEach(() => {
        localStorage.removeItem(DEVELOPER_PROMOS_STORAGE_KEY);
        vi.restoreAllMocks();
    });

    it('renders all developer promos for current month and filters by developer', () => {
        const dispatch = vi.fn().mockResolvedValue(true);
        const toast = { success: vi.fn(), error: vi.fn() };
        const user = { id: 'user-1', full_name: 'Александр', passport_details: {} };

        render(
            <DeveloperPromosCard
                user={user}
                dispatch={dispatch}
                toast={toast}
                currentMonthKey="2026-11"
            />,
        );

        expect(screen.getByText('Акции и предложения застройщиков')).toBeInTheDocument();
        expect(screen.getByText('6 из 6')).toBeInTheDocument();
        expect(screen.getByText('Актуальные (6)')).toBeInTheDocument();
        expect(screen.getByText('Архив (0)')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'ПрофСтрой' }));

        expect(screen.getByText('Скидка до 6.5% или снижение ставки по семейной ипотеке')).toBeInTheDocument();
        expect(screen.queryByText('Квартиры недели (-15%) и условия на ноябрь')).not.toBeInTheDocument();
    });

    it('toggles promo active state and persists via UPDATE_PROFILE', async () => {
        const dispatch = vi.fn().mockResolvedValue(true);
        const toast = { success: vi.fn(), error: vi.fn() };
        const user = { id: 'user-1', full_name: 'Александр', passport_details: {} };

        render(
            <DeveloperPromosCard
                user={user}
                dispatch={dispatch}
                toast={toast}
                currentMonthKey="2026-11"
            />,
        );

        const toggle = screen.getByRole('switch', { name: 'Акция Квартиры недели (-15%) и условия на ноябрь' });
        fireEvent.click(toggle);

        await waitFor(() => {
            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: 'UPDATE_PROFILE',
                    profile: expect.objectContaining({
                        passport_details: expect.objectContaining({
                            developer_promos_state: expect.objectContaining({
                                disabledIds: ['kssk-week-apartments'],
                            }),
                        }),
                    }),
                }),
            );
        });
        expect(screen.getByText('5 из 6')).toBeInTheDocument();
    });

    it('moves promo to archive manually and restores it back', async () => {
        const dispatch = vi.fn().mockResolvedValue(true);
        const toast = { success: vi.fn(), error: vi.fn() };
        const user = { id: 'user-1', full_name: 'Александр', passport_details: {} };

        render(
            <DeveloperPromosCard
                user={user}
                dispatch={dispatch}
                toast={toast}
                currentMonthKey="2026-11"
            />,
        );

        fireEvent.click(
            screen.getByRole('button', { name: 'В архив Квартиры недели (-15%) и условия на ноябрь' }),
        );

        expect(screen.getByText('Актуальные (5)')).toBeInTheDocument();
        expect(screen.getByText('Архив (1)')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Архив (1)' }));
        expect(screen.getByText('Квартиры недели (-15%) и условия на ноябрь')).toBeInTheDocument();

        fireEvent.click(
            screen.getByRole('button', { name: 'Восстановить Квартиры недели (-15%) и условия на ноябрь' }),
        );

        expect(screen.getByText('Актуальные (6)')).toBeInTheDocument();
        expect(screen.getByText('Архив (0)')).toBeInTheDocument();
    });

    it('automatically archives past-month promos when a new month starts', () => {
        const dispatch = vi.fn().mockResolvedValue(true);
        const toast = { success: vi.fn(), error: vi.fn() };
        const user = { id: 'user-1', full_name: 'Александр', passport_details: {} };

        render(
            <DeveloperPromosCard
                user={user}
                dispatch={dispatch}
                toast={toast}
                currentMonthKey="2027-01"
            />,
        );

        expect(screen.getByText('Актуальные (0)')).toBeInTheDocument();
        expect(screen.getByText('Архив (14)')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Архив (14)' }));
        expect(screen.getByText('Акции на опционы 23-30.11 и старты продаж')).toBeInTheDocument();
    });

    it('adds a custom promo for a specific month and allows deleting it', async () => {
        const dispatch = vi.fn().mockResolvedValue(true);
        const toast = { success: vi.fn(), error: vi.fn() };
        const user = { id: 'user-1', full_name: 'Александр', passport_details: {} };

        render(
            <DeveloperPromosCard
                user={user}
                dispatch={dispatch}
                toast={toast}
                currentMonthKey="2026-11"
            />,
        );

        fireEvent.click(screen.getByRole('button', { name: /Добавить/i }));
        fireEvent.change(screen.getByPlaceholderText('Застройщик (например, СМУ-5)'), { target: { value: 'СМУ-5' } });
        fireEvent.change(screen.getByLabelText('Месяц акции'), { target: { value: '2026-11' } });
        fireEvent.change(screen.getByPlaceholderText('Заголовок акции'), { target: { value: 'Скидка 3% на евро-3' } });
        fireEvent.change(screen.getByPlaceholderText('Условия акции и список лотов...'), {
            target: { value: 'Действует при 100% оплате' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Сохранить акцию' }));

        await waitFor(() => {
            expect(screen.getByText('Скидка 3% на евро-3')).toBeInTheDocument();
        });
        expect(screen.getByText('7 из 7')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Удалить Скидка 3% на евро-3' }));
        await waitFor(() => {
            expect(screen.queryByText('Скидка 3% на евро-3')).not.toBeInTheDocument();
        });
    });
});
