import { stripPhone } from './format';

/**
 * Finds potential duplicate clients by phone number and name.
 * 
 * @param {Array} clients - Array of client objects from state
 * @param {Object} input - { full_name, phone }
 * @returns {Object} { phoneMatches: Array, nameMatches: Array }
 */
export function findDuplicateClients(clients = [], { full_name = '', phone = '', phones = [] } = {}) {
    const rawPhones = [phone, ...(Array.isArray(phones) ? phones : [])].filter(Boolean);
    const cleanPhones = rawPhones.map(p => stripPhone(p)).filter(p => p && p.length >= 6);
    const cleanName = (full_name || '').trim().toLowerCase();
    
    if (cleanPhones.length === 0 && cleanName.length < 3) {
        return { phoneMatches: [], nameMatches: [] };
    }

    const phoneMatches = [];
    const nameMatches = [];

    clients.forEach(c => {
        if (!c) return;
        
        // 1. Check Phone
        if (cleanPhones.length > 0) {
            const mainPhone = stripPhone(c.phone);
            const altPhones = (c.phones || []).map(p => stripPhone(p));
            const extraPhones = (c.additional_contacts || []).map(ac => stripPhone(ac.phone));
            const allTargetPhones = [mainPhone, ...altPhones, ...extraPhones].filter(Boolean);

            const hasPhoneMatch = cleanPhones.some(cp => allTargetPhones.includes(cp));
            if (hasPhoneMatch) {
                phoneMatches.push(c);
                return; // Avoid duplicating in nameMatches
            }
        }

        // 2. Check Name
        if (cleanName && cleanName.length >= 3) {
            const targetName = (c.full_name || '').trim().toLowerCase();
            if (targetName) {
                if (targetName === cleanName || targetName.includes(cleanName) || cleanName.includes(targetName)) {
                    nameMatches.push(c);
                }
            }
        }
    });

    return { phoneMatches, nameMatches };
}

function normalizeSearchText(str) {
    return String(str || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}

/**
 * Matches a client against a free-text query by surname/name tokens or phone digits.
 * Handles 8/7/+7 prefixes, formatting characters, yo/ye letters, and additional phones.
 */
export function matchClientQuery(client, query) {
    if (!client) return false;
    const rawQ = String(query || '').trim();
    if (!rawQ) return true;

    const normName = normalizeSearchText(client.full_name || '');
    const normQ = normalizeSearchText(rawQ);
    if (normQ) {
        const tokens = normQ.split(' ').filter(Boolean);
        if (tokens.length > 0 && tokens.every(t => normName.includes(t))) {
            return true;
        }
    }

    const digitsQ = rawQ.replace(/\D/g, '');
    if (digitsQ.length >= 3) {
        const queryVariants = [digitsQ];
        if (digitsQ.startsWith('8') && digitsQ.length >= 4) {
            queryVariants.push(`7${digitsQ.slice(1)}`);
            queryVariants.push(digitsQ.slice(1));
        } else if (digitsQ.startsWith('7') && digitsQ.length >= 4) {
            queryVariants.push(`8${digitsQ.slice(1)}`);
            queryVariants.push(digitsQ.slice(1));
        }

        const rawPhones = [
            client.phone,
            ...(Array.isArray(client.phones) ? client.phones : []),
            ...(Array.isArray(client.additional_contacts) ? client.additional_contacts.map(ac => ac?.phone) : []),
        ].filter(Boolean);

        return rawPhones.some(p => {
            const rawDigits = String(p).replace(/\D/g, '');
            const stripped = stripPhone(p);
            return queryVariants.some(qv => rawDigits.includes(qv) || stripped.includes(qv));
        });
    }

    return false;
}
