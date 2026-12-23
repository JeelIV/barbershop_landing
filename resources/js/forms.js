// The ordinary page under the journey: price comparison and the demo request.
import { $, $$, shopProblems } from './state.js';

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
        const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
        const update = () => {
            const year = lost.value * cut.value * 52;
            $('[data-lost-n]', loss).textContent = lost.value;
            $('[data-cut-n]', loss).textContent = cut.value;
            $('[data-loss-month]', loss).textContent = money(year / 12);
            $('[data-loss-year]', loss).textContent = money(year);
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

    const error = $('[data-form-error]', form);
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
                ok.textContent = data.message;
                form.prepend(ok);
                form.classList.add('sent');
            } else if (res.status === 422) {
                const names = Object.keys(data.errors || {});
                names.forEach((n) => form.elements[n]?.setAttribute('aria-invalid', 'true'));
                fail(data.errors[names[0]][0]);
                form.elements[names[0]]?.focus();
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
