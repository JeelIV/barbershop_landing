// The ordinary page under the journey: price comparison and the demo request.
import { $, $$, calm, shopProblems } from './state.js';

export function initForms() {
    /* Shows the real difference, either way. */
    const calc = $('[data-calc]');
    if (calc) {
        const range = $('#calcNow', calc);
        const plan = $('#calcPlan', calc);
        const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
        const update = () => {
            const [setup, monthly] = plan.value.split('|').map(Number);
            const current = Number(range.value) * 36;
            const ours = setup + monthly * 36;
            $('[data-calc-now]', calc).textContent = range.value;
            $('[data-calc-old]', calc).textContent = money(current);
            $('[data-calc-new]', calc).textContent = money(ours);
            $('[data-calc-verdict]', calc).textContent = current > ours
                ? `That is ${money(current - ours)} less over three years, on your own website.`
                : `That is ${money(ours - current)} more over three years. The difference buys a website and brand of your own.`;
        };
        range.addEventListener('input', update);
        plan.addEventListener('change', update);
        update();
    }

    /* What lost bookings add up to, from the visitor's own numbers. */
    const loss = $('[data-loss]');
    if (loss) {
        const [lost, cut] = [$('#lost', loss), $('#cut', loss)];
        const scale = $('.scale', loss);
        const starts = Number(loss.dataset.starts);
        const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
        const update = () => {
            const year = lost.value * cut.value * 52;
            $('[data-lost-n]', loss).textContent = lost.value;
            $('[data-cut-n]', loss).textContent = cut.value;
            $('[data-loss-month]', loss).textContent = money(year / 12);
            $('[data-loss-year]', loss).textContent = money(year);
            if (starts) scale.style.setProperty('--pays', Math.min((starts * 12) / year, 1).toFixed(3)); // both bars on one scale
            /* The same price of a cut says how many of them pay for each plan. */
            $$('[data-covers]').forEach((el) => {
                const cuts = Math.ceil(el.dataset.covers / cut.value);
                el.textContent = el.dataset.says.replace('{cuts}', cuts === 1 ? '1 cut' : `${cuts} cuts`).replace('{s}', cuts === 1 ? 's' : '').replace('{price}', cut.value);
            });
        };
        lost.addEventListener('input', update);
        cut.addEventListener('input', update);
        update();
    }

    const form = $('[data-lead]');
    if (!form) return;

    /* The message is written from what the visitor already told the page, until they write their own. */
    const message = $('[data-message]', form);
    let autoMessage = '';
    let plan = '';
    let mine = shopProblems();
    const fill = () => {
        if (message.value && message.value !== autoMessage) return;
        const names = Object.values(mine).filter(Boolean); // each answer is the problem's name, or false
        autoMessage = [
            names.length ? `These happen in my shop: ${names.join(', ')}.` : '',
            plan ? `I am interested in the ${plan} plan.` : '',
        ].filter(Boolean).join('\n');
        message.value = autoMessage;
        if (autoMessage) $('[data-more]', form).open = true; // nothing is sent that was not on the screen
    };
    $$('[data-plan]').forEach((a) => a.addEventListener('click', () => {
        plan = a.dataset.plan;
        fill();
    }));
    document.addEventListener('ct:mine', (e) => {
        mine = e.detail;
        fill();
    });
    fill();

    /* The ticket beside the form fills itself in, the way a booking does. */
    const ticket = $('[data-ticket]');
    const when = $('[data-ticket-when]', ticket);
    const nothing = when.textContent;
    const picked = () => ['demo_day', 'demo_time'].map((name) => $(`[name="${name}"]:checked`, form)?.dataset.says).filter(Boolean);
    const write = () => {
        const says = picked().join(', ') || nothing;
        if (says === when.textContent) return;
        when.textContent = says;
        ticket.classList.toggle('picked', says !== nothing);
        when.classList.remove('fresh');
        void when.offsetWidth;
        when.classList.add('fresh');
    };
    $$('.pick input', form).forEach((radio) => radio.addEventListener('change', write));
    write();
    try {
        form.elements.timezone.value = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
        const zone = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value;
        if (zone) $('[data-zone]', form).textContent = `your time, ${zone}`;
    } catch { /* an old browser: the email asks */ }

    const error = $('[data-form-error]', form);
    form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid')); // being put right
    const fail = (text) => { error.textContent = text; error.hidden = false; };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const button = $('button[type="submit"]', form);
        error.hidden = true;
        $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
        button.disabled = true;
        try {
            const res = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                const ok = document.createElement('p');
                ok.className = 'form-ok';
                ok.setAttribute('role', 'status');
                ok.innerHTML = '<b>You just booked the way your clients will.</b><span></span>';
                ok.lastChild.textContent = data.message;
                form.prepend(ok);
                form.classList.add('sent');
                ticket.classList.add('sent');
                /* The form was longer than its answer: come back to where the ticket and the answer stand. */
                const top = (el) => el.getBoundingClientRect().top;
                const first = top(form) < top(ticket) ? form : ticket;
                if (top(first) < 80) first.scrollIntoView({ block: 'start', behavior: calm ? 'instant' : 'smooth' });
            } else if (res.status === 422) {
                const names = Object.keys(data.errors || {});
                const field = (n) => (form.elements[n] instanceof RadioNodeList ? form.elements[n][0] : form.elements[n]);
                names.forEach((n) => field(n)?.setAttribute('aria-invalid', 'true'));
                fail(data.errors[names[0]][0]);
                field(names[0])?.focus();
            } else if (res.status === 429) {
                fail('Too many tries. Please wait a minute and send it again.');
            } else {
                fail('That did not go through. Reload the page and try again.');
            }
        } catch {
            fail('No connection. Check your internet and try again.');
        } finally {
            button.disabled = false;
        }
    });
}
