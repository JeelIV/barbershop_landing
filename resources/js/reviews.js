// What shops say hangs on the thread. The thread sags between the pegs, and the cards swing a little when they are pushed along.
import { $, $$, calm, fine } from './state.js';

const PULL = 80; // how strongly a card goes back to hanging straight
const DRAG = 4.2; // how fast the swinging dies out
const MOST = 6; // degrees

export function initReviews() {
    const list = $('[data-hangs]');
    if (!list) return;
    const line = $('[data-line] path');
    const nav = $('[data-hangs-nav]');
    const bar = $('[data-hangs-bar]');
    const [back, on] = $$('[data-hangs-go]', nav);
    const cards = $$('.hang', list).map((item) => ({ item, card: $('[data-hang]', item), angle: 0, speed: 0, at: 0 }));
    cards.forEach((c, i) => { c.loose = [1, 0.8, 1.15][i % 3]; }); // no two photos swing alike
    let at = list.scrollLeft;
    let top = 0;
    let loop = 0;
    let last = 0;

    /* From wall to wall through every peg, lower in between: the further apart, the lower. */
    function draw() {
        const points = [[-30, top - 16], ...cards.map((c) => [c.at - at, top]), [list.clientWidth + 30, top - 16]];
        line.setAttribute('d', points.map(([x, y], i) => {
            if (!i) return `M${x.toFixed(1)} ${y}`;
            const [px, py] = points[i - 1];
            const sag = Math.min(Math.max(x - px, 0) * 0.1, 34);
            return `Q${((x + px) / 2).toFixed(1)} ${((y + py) / 2 + sag).toFixed(1)} ${x.toFixed(1)} ${y}`;
        }).join(''));
    }

    function measure() {
        at = list.scrollLeft;
        cards.forEach((c) => { c.at = c.item.offsetLeft + c.item.offsetWidth / 2; });
        top = list.offsetTop + cards[0].item.offsetTop - 5;
        const room = list.scrollWidth - list.clientWidth;
        nav.hidden = room < 8;
        list.toggleAttribute('tabindex', !nav.hidden); // a stop for the arrow keys only where there is something to move
        if (!nav.hidden) list.tabIndex = 0;
        bar.style.setProperty('--part', `${Math.round((list.clientWidth / list.scrollWidth) * 100)}%`);
        ends();
        draw();
    }

    function ends() {
        const room = Math.max(list.scrollWidth - list.clientWidth, 1);
        bar.style.setProperty('--k', at / room);
        back.disabled = at < 4;
        on.disabled = at > room - 4;
    }

    function swing(now) {
        const dt = Math.min((now - last) / 1000, 0.032);
        last = now;
        let moving = false;
        for (const c of cards) {
            c.speed += (-PULL * c.angle - DRAG * c.speed) * dt;
            c.angle = Math.min(Math.max(c.angle + c.speed * dt, -MOST), MOST);
            if (Math.abs(c.angle) + Math.abs(c.speed) < 0.06) c.angle = c.speed = 0;
            else moving = true;
            c.card.style.setProperty('--sway', `${c.angle.toFixed(2)}deg`);
        }
        loop = moving ? requestAnimationFrame(swing) : 0;
    }

    function push(some, speed) {
        if (calm) return;
        some.forEach((c) => { c.speed += speed * c.loose; });
        if (loop) return;
        last = performance.now();
        loop = requestAnimationFrame(swing);
    }

    list.addEventListener('scroll', () => {
        const by = list.scrollLeft - at;
        at += by;
        draw();
        ends();
        push(cards, Math.min(Math.max(by * -0.4, -6), 6)); // the pegs go one way, the cards stay behind
    }, { passive: true });

    [back, on].forEach((button) => button.addEventListener('click', () => {
        const step = cards.length > 1 ? cards[1].at - cards[0].at : list.clientWidth;
        list.scrollBy({ left: step * Number(button.dataset.hangsGo), behavior: calm ? 'instant' : 'smooth' });
    }));

    /* Brushed by the mouse. */
    if (fine) cards.forEach((c) => c.card.addEventListener('pointerenter', (e) => push([c], Math.min(Math.max((e.movementX || 0) * -2.4, -34), 34))));

    /* They are hung up once the first photo is really on the screen: a long review would make the whole row too tall to wait for. */
    new IntersectionObserver((entries, watch) => {
        if (!entries.some((e) => e.intersectionRatio >= 0.6)) return;
        watch.disconnect();
        list.classList.add('in');
    }, { threshold: 0.6 }).observe($('.hang-shot', list));

    new ResizeObserver(measure).observe(list);
    measure();
}
