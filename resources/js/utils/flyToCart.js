export function flyToCart(sourceEl) {
    if (typeof window === 'undefined' || !sourceEl) {
        return;
    }

    const prefersReducedMotion = window.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
    )?.matches;

    const candidates = Array.from(
        document.querySelectorAll('[data-navbar-cart-target="true"]'),
    );
    const targetEl = candidates.find((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
    });

    if (!targetEl) {
        return;
    }

    if (prefersReducedMotion || typeof sourceEl.animate !== 'function') {
        window.dispatchEvent(new CustomEvent('td-cart-landed'));
        return;
    }

    const startRect = sourceEl.getBoundingClientRect();
    const endRect = targetEl.getBoundingClientRect();

    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const endX = endRect.left + endRect.width / 2;
    const endY = endRect.top + endRect.height / 2;

    const deltaX = endX - startX;
    const deltaY = endY - startY;

    // Gentle upward hop first, then curved glide into the navbar cart
    const hopX = deltaX * 0.14;
    const hopY = -34;
    const arcX = deltaX * 0.56;
    const arcY = Math.min(deltaY * 0.42, -62);

    const flyer = document.createElement('div');
    flyer.setAttribute('aria-hidden', 'true');
    flyer.style.position = 'fixed';
    flyer.style.left = `${startX - 18}px`;
    flyer.style.top = `${startY - 18}px`;
    flyer.style.width = '36px';
    flyer.style.height = '36px';
    flyer.style.borderRadius = '9999px';
    flyer.style.backgroundColor = '#458DCC';
    flyer.style.color = '#181C24';
    flyer.style.display = 'flex';
    flyer.style.alignItems = 'center';
    flyer.style.justifyContent = 'center';
    flyer.style.pointerEvents = 'none';
    flyer.style.zIndex = '9999';
    flyer.style.opacity = '1';
    flyer.style.boxShadow = '0 12px 28px -6px rgba(69, 141, 204, 0.65)';
    flyer.innerHTML =
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M3.5 4.5h2.2l2.1 9.8a1.5 1.5 0 0 0 1.47 1.18h8.18a1.5 1.5 0 0 0 1.46-1.15l1.39-5.83H6.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="19.5" r="1.4" fill="currentColor"/><circle cx="17.5" cy="19.5" r="1.4" fill="currentColor"/></svg>';

    document.body.appendChild(flyer);

    const animation = flyer.animate(
        [
            {
                transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
                opacity: 1,
            },
            {
                transform: `translate3d(${hopX}px, ${hopY}px, 0) scale(1.2) rotate(-14deg)`,
                opacity: 1,
                offset: 0.24,
            },
            {
                transform: `translate3d(${arcX}px, ${arcY}px, 0) scale(1.12) rotate(10deg)`,
                opacity: 1,
                offset: 0.62,
            },
            {
                transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(0.55) rotate(0deg)`,
                opacity: 1,
            },
        ],
        {
            duration: 1050,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
        },
    );

    const cleanup = () => {
        if (flyer.parentNode) {
            flyer.parentNode.removeChild(flyer);
        }
        window.dispatchEvent(new CustomEvent('td-cart-landed'));
    };

    animation.onfinish = cleanup;
    animation.oncancel = cleanup;
}
