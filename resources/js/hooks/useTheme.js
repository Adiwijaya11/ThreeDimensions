import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

export function useTheme() {
    const [theme, setTheme] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
        }
        return 'dark';
    });

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = (event) => {
        const nextTheme = theme === 'dark' ? 'light' : 'dark';
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (
            typeof document === 'undefined' ||
            !document.startViewTransition ||
            prefersReduced
        ) {
            setTheme(nextTheme);
            return;
        }

        const rect = event?.currentTarget?.getBoundingClientRect();
        const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 60;
        const y = rect ? rect.top + rect.height / 2 : 40;
        const endRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y),
        );

        const root = document.documentElement;
        root.classList.add('theme-transitioning');

        const transition = document.startViewTransition(() => {
            flushSync(() => {
                root.classList.toggle('dark', nextTheme === 'dark');
                setTheme(nextTheme);
            });
        });

        const steps = 90;
        const vertices = 64;
        const keyframes = [];

        for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const eased = 1 - Math.pow(1 - t, 3);
            const baseR = eased * (endRadius + 95);
            const envelope = Math.sin(t * Math.PI);
            const amp1 = envelope * 48;
            const amp2 = envelope * 20;
            const points = [];

            for (let v = 0; v < vertices; v++) {
                const angle = (v / vertices) * Math.PI * 2;
                const wave =
                    Math.sin(angle * 5 + t * 4.4) * amp1 +
                    Math.cos(angle * 3 - t * 3.1) * amp2;
                const r = Math.max(0, baseR + wave);
                const px = (x + Math.cos(angle) * r).toFixed(1);
                const py = (y + Math.sin(angle) * r).toFixed(1);
                points.push(`${px}px ${py}px`);
            }

            keyframes.push({ clipPath: `polygon(${points.join(', ')})` });
        }

        transition.ready
            .then(() => {
                root.animate(keyframes, {
                    duration: 1850,
                    easing: 'linear',
                    pseudoElement: '::view-transition-new(root)',
                });
            })
            .catch(() => {});

        transition.finished.finally(() => {
            root.classList.remove('theme-transitioning');
        });
    };

    return { theme, toggleTheme };
}
