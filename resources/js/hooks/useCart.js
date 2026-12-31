import { useEffect, useState } from 'react';

const CART_STORAGE_KEY = 'td_cart_items';
const CART_EVENT = 'td-cart-updated';

function readStoredCart() {
    if (typeof window === 'undefined') {
        return [];
    }
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeStoredCart(items) {
    if (typeof window === 'undefined') {
        return;
    }
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: items }));
}

export function formatRupiah(amount) {
    const rounded = Math.round(Math.max(0, Number(amount) || 0));
    return `Rp ${rounded.toLocaleString('id-ID')}`;
}

export function parsePriceValue(price) {
    if (!price || price === 'Free') {
        return 0;
    }
    if (typeof price === 'number') {
        return Number.isNaN(price) ? 0 : price;
    }
    const raw = String(price).trim();
    if (/rp/i.test(raw)) {
        const digits = raw.replace(/[^0-9]/g, '');
        return digits ? Number.parseInt(digits, 10) : 0;
    }
    const numeric = Number.parseFloat(raw.replace(/[^0-9.]/g, ''));
    return Number.isNaN(numeric) ? 0 : numeric;
}

export function useCart() {
    const [items, setItems] = useState(readStoredCart);

    useEffect(() => {
        const syncCart = (event) => {
            if (event?.detail && Array.isArray(event.detail)) {
                setItems(event.detail);
                return;
            }
            setItems(readStoredCart());
        };

        window.addEventListener(CART_EVENT, syncCart);
        window.addEventListener('storage', syncCart);
        return () => {
            window.removeEventListener(CART_EVENT, syncCart);
            window.removeEventListener('storage', syncCart);
        };
    }, []);

    const addToCart = (model) => {
        if (!model) {
            return;
        }
        const current = readStoredCart();
        if (current.some((entry) => entry.id === model.id)) {
            return;
        }
        const next = [
            ...current,
            {
                id: model.id,
                title: model.title,
                category: model.category,
                formatExt: model.formatExt,
                fileSize: model.fileSize,
                price: model.price,
            },
        ];
        setItems(next);
        writeStoredCart(next);
    };

    const removeFromCart = (modelId) => {
        const next = readStoredCart().filter((entry) => entry.id !== modelId);
        setItems(next);
        writeStoredCart(next);
    };

    const clearCart = () => {
        setItems([]);
        writeStoredCart([]);
    };

    const isInCart = (modelId) => items.some((entry) => entry.id === modelId);

    const totalAmount = items.reduce(
        (sum, entry) => sum + parsePriceValue(entry.price),
        0,
    );

    return {
        items,
        count: items.length,
        totalAmount,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
    };
}
