import { useEffect } from 'react';

const DEFAULT_TITLE = 'REA CRM - CRM для риелторов и агентств недвижимости';
const DEFAULT_ROBOTS = 'index, follow, max-snippet:-1, max-image-preview:large';

/**
 * Updates document title and robots meta tag for SPA routes.
 * Private tokenized pages pass noindex: true to prevent search indexing.
 */
export function usePageMeta({ title, noindex = false } = {}) {
    useEffect(() => {
        if (title) {
            document.title = title;
        }
        let robotsMeta = document.querySelector('meta[name="robots"]');
        if (!robotsMeta) {
            robotsMeta = document.createElement('meta');
            robotsMeta.setAttribute('name', 'robots');
            document.head.appendChild(robotsMeta);
        }
        robotsMeta.setAttribute('content', noindex ? 'noindex, nofollow' : DEFAULT_ROBOTS);

        return () => {
            document.title = DEFAULT_TITLE;
            if (robotsMeta) {
                robotsMeta.setAttribute('content', DEFAULT_ROBOTS);
            }
        };
    }, [title, noindex]);
}
