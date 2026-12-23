// The narrator. Kokoro (Apache 2.0) runs on this computer, so no account or fee is needed.
// Each sentence is made on its own, so the picture knows exactly when every sentence starts and ends.
//   npm run voice          the voice used on the page
//   npm run voice -- try   also writes other voices into out/ to compare
//   node voice.mjs only=site,time   makes just those, and leaves every other clip as it is
import { KokoroTTS } from 'kokoro-js';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, PUBLIC, HERE, writeWav, level, toM4a } from './lib.mjs';

const VOICE = 'am_michael';
const OTHERS = ['am_fenrir', 'af_heart']; // for comparing: node voice.mjs try
const SPEED = 0.94;

/* Each sentence: [the words on screen, quiet seconds before it, how to say them].
   The third part is only needed when the voice differs from the writing: figures, names, or a second speaker.
   The words on screen must match the page. If somebody edits a problem in the admin, the page shows the
   new words and stays silent for that scene until these lines are changed and recorded again. */
const LINES = {
    ring: [
        ['The phone rings while you’re cutting.', 0],
        ['You can’t answer, so the caller hangs up.', 0.45],
        ['That’s a $35 cut, gone.', 0.55, [["That's a thirty-five dollar cut, gone."]]],
    ],
    book: [
        ['Two people get the same time.', 0],
        ['It’s a paper book, so nobody notices.', 0.5],
        ['One has to wait, and may not come back.', 0.55],
    ],
    walkin: [
        ['A walk-in asks, “Any time today?”', 0, [['A walk-in asks,'], ['Any time today?', 'af_heart', 0.2]]],
        ['You don’t know your free times, so you guess.', 0.45],
        ['They leave, or they wait too long.', 0.55],
    ],
    closed: [
        ['At night, your shop can’t take bookings.', 0],
        ['Someone wants a cut, but nobody answers.', 0.5],
        ['They book with another shop.', 0.55],
    ],
    recap: [
        ['Four people wanted your chair today.', 0],
        ['How many did you keep?', 0.7],
    ],
    slips: [
        ['At closing, you add up the day by hand.', 0],
        ['Cash, paper slips and a calculator.', 0.45],
        ['Lose one slip, and the total is wrong.', 0.55],
    ],
    payday: [
        ['On payday, your numbers don’t match.', 0],
        ['You counted 7 cuts. Your barber says 9.', 0.45, [['You counted seven cuts. Your barber says nine.']]],
        ['Now you’re arguing about money.', 0.55],
    ],
    jordan: [
        ['It’s 9 PM, and your shop is closed.', 0, [['It’s nine P M, and your shop is closed.']]],
        ['Across town, Jordan needs a haircut.', 1.1],
        ['This time, nobody has to call you.', 4.6],
    ],
    site: [
        ['Jordan opens your website.', 0],
        ['Your shop’s name, your services, your prices.', 1],
        ['This fixes: After hours.', 0.9, [['This fixes after hours.']]],
        ['It takes bookings day and night.', 0.35],
    ],
    time: [
        ['Jordan picks a service, a barber and a time.', 0],
        ['Only free times show.', 0.9],
        ['This fixes: Double booking.', 1, [['This fixes double booking.']]],
        ['Two people can’t pick the same time.', 0.35],
    ],
    booked: [
        ['A name and a phone number, and it’s sent.', 0],
        ['No account, and no app to download.', 1.2],
        ['This fixes: Missed calls.', 1.6, [['This fixes missed calls.']]],
        ['And your phone never rang.', 0.45],
    ],
    calendar: [
        ['It lands on your calendar.', 0],
        ['One column for each barber, so open gaps are easy to see.', 0.8],
        ['This fixes: Walk-ins.', 1, [['This fixes walk-ins.']]],
        ['A walk-in? Tap a free time.', 0.35],
    ],
    confirm: [
        ['Confirm it with one tap.', 0],
        ['Or move it to another time or barber.', 0.8],
    ],
    unlock: [
        ['Your barber has it on their phone.', 0],
        ['The staff app can be locked with a fingerprint.', 0.6],
    ],
    next: [
        ['Each barber sees who is next.', 0],
        ['No shouting across the shop, no paper book.', 0.6],
    ],
    done: [
        ['Cut finished? One tap.', 0],
        ['Checkout opens with the client and service already filled in.', 0.8],
    ],
    total: [
        ['The bill adds itself up.', 0],
        ['Service, products, tip and sales tax.', 0.6],
        ['This fixes: Closing time.', 1, [['This fixes closing time.']]],
        ['No more adding up by hand.', 0.35],
    ],
    invoice: [
        ['Invoice made, money recorded.', 0],
        ['Note how they paid, then email it or save a PDF.', 0.7],
    ],
    money: [
        ['See today’s money, and who earned it.', 0],
        ['On your computer or your phone: revenue, tips and each barber’s share.', 0.7],
        ['This fixes: Payday.', 0.9, [['This fixes payday.']]],
        ['Every cut is on record.', 0.35],
    ],
    perms: [
        ['Your barbers see only what you allow.', 0],
        ['Switch a screen off and it leaves their app at once.', 0.7],
    ],
    rules: [
        ['Change your shop yourself.', 0],
        ['Services, prices, hours, holidays, photos and reviews.', 0.6],
    ],
    close: [
        ['One booking. One day. Nothing missed.', 0, [['One booking.'], ['One day.', undefined, 0.3], ['Nothing missed.', undefined, 0.45]]],
    ],
    turn: [
        ['There is a simpler way to run your shop.', 0],
        ['Meet ChairThread: one system for the whole shop.', 1.8, [['Meet Chair Thread. One system for the whole shop.']]],
        ['A client books. Your desk sees it. Your barber gets it. You see the money.', 0.7],
    ],
};

const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });

/* Kokoro leaves silence around a phrase; cut it off so the timings are true. */
function tight(samples, rate) {
    const quiet = 0.008;
    let a = samples.findIndex((v) => Math.abs(v) > quiet);
    let b = samples.length - 1;
    while (b > a && Math.abs(samples[b]) <= quiet) b--;
    a = Math.max(a - Math.round(rate * 0.02), 0);
    return samples.slice(a, Math.min(b + Math.round(rate * 0.09), samples.length));
}

/* Curly marks are for the eye; the voice gets plain ones. */
const plain = (text) => text.replace(/[’‘]/g, "'").replace(/[“”]/g, '');

async function speak(sentences, voice) {
    const parts = [];
    let rate = 24000;
    let length = 0;
    const at = [];
    for (const [text, gap, says] of sentences) {
        length += Math.round(gap * rate);
        const start = length;
        for (const [words, other, wait = 0] of says ?? [[plain(text)]]) {
            const made = await tts.generate(words, { voice: other ?? voice, speed: SPEED });
            rate = made.sampling_rate;
            const clip = tight(made.audio, rate);
            length += Math.round(wait * rate);
            parts.push([length, clip]);
            length += clip.length;
        }
        at.push({ text, from: +(start / rate).toFixed(3), to: +(length / rate).toFixed(3) });
    }
    const whole = new Float32Array(length);
    parts.forEach(([start, clip]) => whole.set(clip, start));
    return { samples: level([whole], 0.89), rate, at };
}

const TIMING = join(HERE, '../../resources/js/film/voice.json');
const only = process.argv.find((a) => a.startsWith('only='))?.slice(5).split(',');
const timing = only ? JSON.parse(readFileSync(TIMING)) : {};
for (const [key, sentences] of Object.entries(LINES).filter(([key]) => !only || only.includes(key))) {
    for (const voice of process.argv.includes('try') ? [VOICE, ...OTHERS] : [VOICE]) {
        const { samples, rate, at } = await speak(sentences, voice);
        const wav = join(OUT, `${key}-${voice}.wav`);
        writeWav(wav, samples, rate);
        toM4a(wav, join(OUT, `${key}-${voice}.m4a`), 64000);
        if (voice === VOICE) {
            toM4a(wav, join(PUBLIC, `${key}-voice.m4a`), 64000);
            timing[key] = { length: +(samples[0].length / rate).toFixed(3), phrases: at };
        }
        console.log(key, voice, (samples[0].length / rate).toFixed(2), 's', at.map((p) => p.from).join(' / '));
    }
}
writeFileSync(TIMING, `${JSON.stringify(timing, null, 2)}\n`);
