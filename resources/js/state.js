// The one booking that runs through the whole page, shared by every screen and by the 3D shop.
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(pointer: fine)').matches;

export const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

/* Which problems the visitor said happen in their own shop. It stays in this browser until the demo form is sent. */
export const shopProblems = () => { try { return JSON.parse(store.get('ct.mine')) || {}; } catch { return {}; } };
export function saveShopProblems(answers) {
    store.set('ct.mine', JSON.stringify(answers));
    document.dispatchEvent(new CustomEvent('ct:mine', { detail: answers }));
}

export const DEFAULT_SHOP = 'Your Barbershop';
export const state = {
    shop: DEFAULT_SHOP, client: 'Jordan', service: 'Skin fade', price: 35,
    barber: 'Sam', time: '2:30 PM', tipPct: 0, pomade: false, method: 'Cash',
};
const taxRate = Number(document.body.dataset.tax) || 0;

export function derived() {
    const subtotal = state.price + (state.pomade ? 18 : 0);
    const tax = (subtotal * taxRate) / 100;
    const tip = (subtotal * state.tipPct) / 100;
    const slug = state.shop.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbarbershop';

    return {
        subtotal,
        tax: tax.toFixed(2),
        tip: tip.toFixed(2),
        extra: (tax + tip).toFixed(2),
        total: (subtotal + tax + tip).toFixed(2),
        bookTotal: (state.price * (1 + taxRate / 100)).toFixed(2),
        today: 412 + subtotal,
        tips: (58 + tip).toFixed(2),
        earn: 180 + subtotal,
        domain: `${slug}.com`,
    };
}

const listeners = [];
export const onRender = (fn) => listeners.push(fn);

export function render() {
    const values = { ...state, ...derived() };
    $$('[data-bind]').forEach((el) => {
        const next = String(values[el.dataset.bind] ?? '');
        if (el.textContent !== next) el.textContent = next;
    });
    listeners.forEach((fn) => fn(values));
}
