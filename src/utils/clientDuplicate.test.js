import { describe, it, expect } from 'vitest';
import { findDuplicateClients, matchClientQuery } from './clientDuplicate';

describe('findDuplicateClients', () => {
    const clients = [
        { id: '1', full_name: 'Иванов Иван', phone: '+7 999 123 45 67', client_types: ['seller'] },
        { id: '2', full_name: 'Петров Петр', phone: '8 (999) 765-43-21', client_types: ['buyer'] },
        { id: '3', full_name: 'Сидоров Сергей', phone: '79001112233', phones: ['+7 999 123 45 67'] }
    ];

    it('finds exact phone matches', () => {
        const result = findDuplicateClients(clients, { phone: '89991234567' });
        expect(result.phoneMatches).toHaveLength(2);
        expect(result.phoneMatches.map(c => c.id)).toContain('1');
        expect(result.phoneMatches.map(c => c.id)).toContain('3');
    });

    it('finds name matches', () => {
        const result = findDuplicateClients(clients, { full_name: 'Иванов' });
        expect(result.nameMatches).toHaveLength(1);
        expect(result.nameMatches[0].id).toBe('1');
    });

    it('returns empty when input is too short', () => {
        const result = findDuplicateClients(clients, { full_name: 'Ив', phone: '12' });
        expect(result.phoneMatches).toHaveLength(0);
        expect(result.nameMatches).toHaveLength(0);
    });

    it('finds match when passing phones array', () => {
        const result = findDuplicateClients(clients, { phones: ['+7 (999) 765-43-21'] });
        expect(result.phoneMatches).toHaveLength(1);
        expect(result.phoneMatches[0].id).toBe('2');
    });
});

describe('matchClientQuery', () => {
    const client = {
        id: 'c1',
        full_name: 'Фёдоров Александр Сергеевич',
        phone: '79091304090',
        phones: ['+7 (912) 000-11-22'],
        additional_contacts: [{ name: 'Супруга', phone: '89223334455' }],
    };

    it('matches by surname with e/yo normalization and token order', () => {
        expect(matchClientQuery(client, 'федоров')).toBe(true);
        expect(matchClientQuery(client, 'ФЁДОРОВ')).toBe(true);
        expect(matchClientQuery(client, 'александр федоров')).toBe(true);
        expect(matchClientQuery(client, 'петров')).toBe(false);
    });

    it('matches by phone regardless of 7/8/+7 prefix and formatting', () => {
        expect(matchClientQuery(client, '89091304090')).toBe(true);
        expect(matchClientQuery(client, '8 (909) 130-40-90')).toBe(true);
        expect(matchClientQuery(client, '+7 909 130')).toBe(true);
        expect(matchClientQuery(client, '1304090')).toBe(true);
        expect(matchClientQuery(client, '9120001122')).toBe(true);
        expect(matchClientQuery(client, '89223334455')).toBe(true);
        expect(matchClientQuery(client, '9998887766')).toBe(false);
    });
});
