import { useEffect, useState } from 'react';

export function useLocale() {
    const [lang, setLang] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('lang') === 'en' ? 'en' : 'id';
        }
        return 'id';
    });

    useEffect(() => {
        localStorage.setItem('lang', lang);
        document.documentElement.lang = lang;
    }, [lang]);

    return { lang, setLang };
}
