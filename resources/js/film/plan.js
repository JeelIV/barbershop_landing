// What there is to watch: the trailer beside the headline, and the story in three parts. Behind them wait an older, longer
// story and a choice of single problems: they play again as soon as somebody switches their sections on in the admin.

/* The whole story: which stops are told together as one film, in order. One scroll, one film. */
export const FILMS = [
    /* The story: three parts, each a problem and its fix. `then`: the section of the page that follows. */
    { beats: ['clients', 'clients-fix'], next: 'Scroll for more', cut: true, arrive: 'open', front: true },
    { beats: ['quit', 'quit-fix'], next: 'Scroll for more', cut: true, front: true },
    { beats: ['more', 'more-fix'], next: 'Scroll to see what you get', then: 'products', cut: true, front: true },
    { beats: ['ring', 'book', 'walkin', 'closed'], next: 'Scroll for the next part' },
    { beats: ['slips', 'payday', 'turn'], next: 'Scroll to see it work' },
    /* Jordan's evening. cut: it opens from black, not by flying there.
       arrive: where the camera waits, outside the shop, before the film takes it. */
    { beats: ['jordan', 'site', 'time', 'booked'], next: 'Scroll to see it on your calendar', cut: true, arrive: 'evening', story: true },

    /* The same booking, the next day: at the desk, at the chair and counter, and then as the owner. */
    { beats: ['calendar', 'confirm'], next: 'Scroll to the barber’s chair', cut: true, arrive: 'evening', story: true },
    { beats: ['unlock', 'next', 'done', 'total', 'invoice'], next: 'Scroll to see your money', cut: true, story: true },
    { beats: ['money', 'perms', 'rules', 'close'], next: 'Scroll for what it costs', cut: true, story: true },
];

/* The short films. host: the point of the page they play on. `parts` has the words of every stop, by its key;
   `captions` the lines of the trailer: { text, of }, where `of` names the thing on screen, if it is one the shop gets. */
export function shorts(parts, captions) {
    /* A problem, then the answer to it, told the same way. half: which of the two it is. */
    const clips = [...parts.values()].filter((part) => part.cure).map((part) => ({
        key: `clip-${part.key}`, host: 'pick', problem: part.key, story: true,
        beats: [{ ...part, half: 'problem', chapter: 'The problem' }, { ...part.cure, key: `fix-${part.key}`, of: part.name, half: 'fix', chapter: 'The fix' }],
    }));
    const trailer = { key: 'trailer', host: 'open', title: 'the trailer', beats: [{ key: 'trailer', captions }] };
    return captions.length ? [...clips, trailer] : clips;
}
