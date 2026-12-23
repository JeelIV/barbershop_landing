// Which stops are told together as one film, in order. One scroll, one film: its chapters play by themselves.
export const FILMS = [
    { beats: ['ring', 'book', 'walkin', 'closed'], next: 'Scroll for the next part' },
    { beats: ['slips', 'payday', 'turn'], next: 'Scroll to see it work' },
    /* Jordan's evening. cut: it opens from black, not by flying there. town: needs the streets and the room built.
       arrive: where the camera waits, outside the shop, before the film takes it. */
    { beats: ['jordan', 'site', 'time', 'booked'], next: 'Scroll to see it on your calendar', cut: true, town: true, arrive: 'evening', story: true },

    /* The same booking, the next day: at the desk, at the chair and counter, and then as the owner. */
    { beats: ['calendar', 'confirm'], next: 'Scroll to the barber’s chair', cut: true, arrive: 'evening', story: true },
    { beats: ['unlock', 'next', 'done', 'total', 'invoice'], next: 'Scroll to see your money', cut: true, story: true },
    { beats: ['money', 'perms', 'rules', 'close'], next: 'Scroll for what it costs', cut: true, story: true },
];
