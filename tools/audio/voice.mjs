// The narrator. Kokoro (Apache 2.0) runs on this computer, so no account or fee is needed.
// Each sentence is made on its own, so the picture knows exactly when every sentence starts and ends, and words.mjs listens for
// when each word in it is said.
//   npm run voice          the voice used on the page
//   npm run voice -- try   also writes other voices into out/ to compare
//   node voice.mjs only=site,time   makes just those, and leaves every other clip as it is
import { KokoroTTS } from 'kokoro-js';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, PUBLIC, HERE, writeWav, level, toM4a } from './lib.mjs';
import { hear, written } from './words.mjs';

const VOICE = 'am_michael';
const OTHERS = ['am_fenrir', 'af_heart']; // for comparing: node voice.mjs try
const SPEED = 0.9;

/* Each sentence: [the words on screen, quiet seconds before it, how to say them].
   The third part is only needed when the voice differs from the writing: figures, names, or a second speaker.
   The words on screen must match the page: the first line is a stop's heading, the second (where there is one)
   the line under it, or for a problem what it costs; "fix-…" are the second and third line of a problem's own fix. If somebody edits either in the admin, the page shows the new words and stays silent for
   that scene until these lines are changed and recorded again. */
const LINES = {
    /* Part 1 of the story: ten seconds, so the gaps are short and the voice is not hurried. */
    clients: [
        ['Your best client just got a haircut.', 0],
        ['Not from you.', 0.12],
        ['Marcus called. No answer.', 0.26, [['Marcus called, no answer.']]],
        ['Came in. Shop full.', 0.06, [['Came in, shop full.']]],
        ['Tried at night. Closed.', 0.06, [['Tried at night, closed.']]],
        ['And you never knew.', 0.26],
    ],
    /* ... and its fix, which follows by itself. The long waits are where something happens on screen. */
    'clients-fix': [
        ['Your shop closes. ChairThread doesn’t.', 0, [['Your shop closes.'], ['Chair Thread doesn\'t.', undefined, 0.24]]],
        ['Marcus books on your website.', 0.5],
        ['At work.', 0.2],
        ['On the bus.', 0.26],
        ['At midnight.', 0.26],
        ['Only free times show. So no double booking.', 1.05],
        ['It lands on your calendar.', 2.2],
        ['A walk-in? You see who is free.', 1.0, [['A walk-in?'], ['You see who is free.', undefined, 0.35]]],
        ['One tap, and it’s booked.', 0.35],
        ['Your best client just got a haircut.', 1.15],
        ['From you.', 0.2],
    ],
    /* Part 2, the same way: ten seconds of trouble, the last of them silent ... */
    quit: [
        ['Your best barber just quit.', 0],
        ['Over one haircut.', 0.16],
        ['Nine cuts done. You paid for eight.', 0.2, [['Nine cuts done.'], ['You paid for eight.', undefined, 0.04]]],
        ['You didn’t notice. Alex did.', 0.2, [['You didn\'t notice.'], ['Alex did.', undefined, 0.08]]],
    ],
    /* ... then the fix. */
    'quit-fix': [
        ['Paper forgets. ChairThread doesn’t.', 0, [['Paper forgets.'], ['Chair Thread doesn\'t.', undefined, 0.24]]],
        ['Cut finished? One tap.', 0.8],
        ['The bill adds itself up, with Alex’s name on it.', 0.85],
        ['Payday. Alex sees nine. You see nine.', 0.7, [['Payday.'], ['Alex sees nine.', undefined, 0.25], ['You see nine.', undefined, 0.2]]],
        ['Every client is on your list.', 0.7],
        ['And you see today’s money, on your computer or your phone.', 0.55],
        ['Your best barber is still here.', 0.95],
    ],
    /* Part 3: the small things that never stop. Everybody who asks has a voice of their own ... */
    more: [
        ['Two problems down. Your day has more.', 0, [['Two problems down.'], ['Your day has more.', undefined, 0.1]]],
        ['Can I have Friday off?', 0.16, [['Can I have Friday off?', 'am_fenrir']]],
        ['What’s my share?', 0.14, [['What\'s my share?', 'af_bella']]],
        ['Can I get a receipt?', 0.14, [['Can I get a receipt?', 'am_puck']]],
        ['Everybody asks you.', 0.34],
    ],
    /* ... and every one of them finds the answer without you; then the end of the whole story. */
    'more-fix': [
        ['You can’t be everywhere. ChairThread can.', 0, [['You can\'t be everywhere.'], ['Chair Thread can.', undefined, 0.24]]],
        ['It’s on the calendar.', 1.0],
        ['It’s in the app.', 0.9],
        ['It’s in your email.', 0.9],
        ['And you? You just cut hair.', 0.8, [['And you?'], ['You just cut hair.', undefined, 0.2]]],
        ['Bookings. Barbers. Bills. All in one place.', 0.75, [['Bookings.'], ['Barbers.', undefined, 0.04], ['Bills.', undefined, 0.04], ['All in one place.', undefined, 0.14]]],
    ],
    ring: [
        ['You’re cutting, so you miss the call.', 0],
        ['That’s a $35 cut, gone.', 0.65, [['That\'s a thirty five dollar cut, gone.']]],
    ],
    book: [
        ['Your book has two people at the same time.', 0],
        ['One may not come back.', 0.65],
    ],
    walkin: [
        ['A walk-in asks for a time. You can only guess.', 0],
        ['So they walk out.', 0.65],
    ],
    closed: [
        ['At night, nobody answers your phone.', 0],
        ['So they book somewhere else.', 0.65],
    ],
    /* The short videos of one problem say which half they are in, and the fix answers that problem. */
    'the-problem': [['The problem.', 0]],
    'the-fix': [['The fix.', 0]],
    'fix-ring': [
        ['Clients book on your website.', 0],
        ['No call to miss.', 0.6],
    ],
    'fix-book': [
        ['Clients see only free times.', 0],
        ['Two people can’t take the same one.', 0.6],
    ],
    'fix-walkin': [
        ['Your calendar shows who is free.', 0],
        ['Tap the gap, and the walk-in is booked.', 0.6],
    ],
    'fix-closed': [
        ['Your website takes bookings all night.', 0],
        ['You wake up to new bookings.', 0.6],
    ],
    'fix-slips': [
        ['Every bill adds itself up.', 0],
        ['No slips to count.', 0.6],
    ],
    'fix-payday': [
        ['Every cut is saved with the barber’s name.', 0],
        ['Nothing to argue about.', 0.6],
    ],
    recap: [
        ['Four people wanted your chair today.', 0],
        ['Which of these happen in your shop?', 0.7],
    ],
    slips: [
        ['At closing, you add up slips by hand.', 0],
        ['Lose one, and the total is wrong.', 0.65],
    ],
    payday: [
        ['On payday, you say 7 cuts. Your barber says 9.', 0, [['On payday, you say seven cuts. Your barber says nine.']]],
        ['Now you’re arguing about money.', 0.65],
    ],
    turn: [
        ['There is a simpler way to run your shop.', 0],
        ['Meet ChairThread: one system for the whole shop.', 1.8, [['Meet Chair Thread. One system for the whole shop.']]],
        ['A client books. Your desk sees it. Your barber gets it. You see the money.', 0.8],
    ],
    jordan: [
        ['It’s 9 PM, and your shop is closed.', 0, [['It’s nine P M, and your shop is closed.']]],
        ['Jordan still books a haircut.', 0.9],
    ],
    site: [
        ['Jordan opens your website.', 0],
    ],
    time: [
        ['Jordan picks a service, a barber and a time.', 0],
        ['Only free times show.', 0.5],
    ],
    booked: [
        ['A name and a phone number, and it’s sent.', 0],
        ['And your phone never rang.', 0.9],
    ],
    calendar: [
        ['It lands on your calendar.', 0],
    ],
    confirm: [
        ['Confirm it with one tap.', 0],
    ],
    unlock: [
        ['Your barber has it on their phone.', 0],
        ['It shows who is next.', 0.35],
    ],
    next: [
        ['Each barber sees who is next.', 0],
        ['No shouting across the shop, no paper book.', 0.6],
    ],
    done: [
        ['Cut finished? One tap.', 0],
    ],
    total: [
        ['The bill adds itself up.', 0],
    ],
    invoice: [
        ['Invoice made, money recorded.', 0],
    ],
    money: [
        ['See today’s money, and who earned it.', 0],
        ['On your computer or your phone.', 0.35],
    ],
    perms: [
        ['Your barbers see only what you allow.', 0],
    ],
    rules: [
        ['Change your shop yourself.', 0],
    ],
    close: [
        ['One booking. One day. Nothing missed.', 0, [['One booking.'], ['One day.', undefined, 0.2], ['Nothing missed.', undefined, 0.3]]],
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
        const inside = []; // when each piece of it begins, for what has to happen on one word
        const heard = [];
        for (const [words, other, wait = 0] of says ?? [[plain(text)]]) {
            const made = await tts.generate(words, { voice: other ?? voice, speed: SPEED });
            rate = made.sampling_rate;
            const clip = tight(made.audio, rate);
            length += Math.round(wait * rate);
            parts.push([length, clip]);
            inside.push(+(length / rate).toFixed(3));
            heard.push(...(await hear(clip, rate, words)).map(({ word, at: s }) => ({ word, at: length / rate + s })));
            length += clip.length;
        }
        at.push({ text, from: +(start / rate).toFixed(3), to: +(length / rate).toFixed(3), ...(inside.length > 1 && { inside }), words: written(text, heard) });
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
            const page = join(PUBLIC, `${key}-voice.m4a`);
            toM4a(wav, page, 64000);
            /* v: another recording has another address, so no browser plays an old one it has kept to the new words. */
            timing[key] = { v: createHash('sha1').update(readFileSync(page)).digest('hex').slice(0, 8), length: +(samples[0].length / rate).toFixed(3), phrases: at };
        }
        console.log(key, voice, (samples[0].length / rate).toFixed(2), 's', at.map((p) => p.from).join(' / '));
    }
}
writeFileSync(TIMING, `${JSON.stringify(timing, null, 2)}\n`);
