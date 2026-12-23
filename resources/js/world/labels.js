// Everything printed on a thing in the shop: bottle labels, slips, price tags, the taxi's sign.
// They are all drawn on one picture, so any number of labels is a single draw call.
import { THREE, canvasTexture, fitText, font } from './kit.js';

const CELL = 256;
const COLS = 4;
const INK = '#101a30';
const CREAM = '#fbf4e2';

/* A label for a bottle or a tin: a coloured band, the name, a line under it. */
const product = (bg, fg, name, under, band) => (c, w, h) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = fg;
    c.lineWidth = h * 0.03;
    c.strokeRect(w * 0.05, h * 0.07, w * 0.9, h * 0.86);
    c.fillStyle = band;
    c.fillRect(w * 0.05, h * 0.64, w * 0.9, h * 0.29);
    c.fillStyle = fg;
    fitText(c, name, w / 2, h * 0.38, w * 0.8, h * 0.4, 900, 'condensed');
    c.fillStyle = bg;
    fitText(c, under, w / 2, h * 0.79, w * 0.74, h * 0.2, 800, 'condensed');
};
/* A paper slip with one cut on it, as a shop without a system keeps them. */
const slip = (paper, cut, price) => (c, w, h) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(36,86,166,0.35)';
    c.lineWidth = 3;
    for (let y = h * 0.3; y < h * 0.95; y += h * 0.13) { c.beginPath(); c.moveTo(w * 0.08, y); c.lineTo(w * 0.92, y); c.stroke(); }
    c.fillStyle = '#c63d32';
    fitText(c, 'CUT SLIP', w / 2, h * 0.14, w * 0.8, h * 0.13, 900, 'condensed');
    c.fillStyle = INK;
    c.textAlign = 'center';
    c.font = `600 ${h * 0.17}px "Bradley Hand", "Segoe Script", cursive`;
    c.fillText(cut, w / 2, h * 0.42, w * 0.84);
    c.font = `700 ${h * 0.3}px "Bradley Hand", "Segoe Script", cursive`;
    c.fillText(price, w / 2, h * 0.73, w * 0.84);
};
const tag = (price) => (c, w, h) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#c63d32';
    fitText(c, price, w / 2, h * 0.54, w * 0.86, h * 0.86, 900, 'condensed');
};
/* A magazine: its name over a face with a good haircut. */
const cover = (bg, name, skin, hair) => (c, w, h) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = CREAM;
    fitText(c, name, w / 2, h * 0.14, w * 0.88, h * 0.22, 900, 'condensed');
    c.fillStyle = INK;
    c.beginPath(); c.ellipse(w / 2, h * 1.02, w * 0.4, h * 0.22, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = skin;
    c.fillRect(w * 0.42, h * 0.66, w * 0.16, h * 0.2);
    c.beginPath(); c.ellipse(w / 2, h * 0.56, w * 0.19, h * 0.17, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = hair;
    c.beginPath(); c.ellipse(w * 0.5, h * 0.42, w * 0.21, h * 0.085, -0.1, 0, Math.PI * 2); c.fill();
    c.fillRect(w * 0.305, h * 0.43, w * 0.035, h * 0.12);
    c.fillRect(w * 0.66, h * 0.43, w * 0.035, h * 0.12);
    c.beginPath(); c.arc(w / 2, h * 0.6, w * 0.185, 0.1, Math.PI - 0.1); c.fill(); // a beard
    c.fillStyle = skin;
    c.beginPath(); c.ellipse(w / 2, h * 0.615, w * 0.075, h * 0.02, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = INK;
    [0.42, 0.58].forEach((x) => { c.beginPath(); c.arc(w * x, h * 0.545, w * 0.022, 0, Math.PI * 2); c.fill(); });
};
const certificate = (title, line) => (c, w, h) => {
    c.fillStyle = CREAM;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b08a3c';
    c.lineWidth = h * 0.035;
    c.strokeRect(w * 0.06, h * 0.08, w * 0.88, h * 0.84);
    c.fillStyle = INK;
    fitText(c, title, w / 2, h * 0.32, w * 0.74, h * 0.19, 900, 'condensed');
    fitText(c, line, w / 2, h * 0.53, w * 0.62, h * 0.13, 700, 'condensed');
    c.fillStyle = 'rgba(16,26,48,0.5)';
    c.fillRect(w * 0.14, h * 0.75, w * 0.34, h * 0.02);
    c.fillStyle = '#c63d32';
    c.beginPath(); c.arc(w * 0.74, h * 0.73, h * 0.1, 0, Math.PI * 2); c.fill();
};

/* name: [width of the label for a height of 1, how it is drawn] */
const LABELS = {
    pomade: [2.2, product(CREAM, '#8a2f28', 'POMADE', 'STRONG HOLD', '#8a2f28')],
    clay: [2.2, product('#1c2c49', '#f1e6d2', 'MATTE CLAY', 'EASY WASH', '#c63d32')],
    shampoo: [1, product(CREAM, '#2456a6', 'SHAMPOO', 'HAIR & BEARD', '#2456a6')],
    foam: [1, product('#ffffff', '#c63d32', 'SHAVE FOAM', 'SMOOTH', '#c63d32')],
    tonic: [1, product(CREAM, '#2c5e3f', 'BAY RUM', 'AFTERSHAVE', '#2c5e3f')],
    oil: [1, product('#f1d9a3', '#5b3a29', 'BEARD OIL', 'CEDAR', '#5b3a29')],
    talc: [1, product('#ffffff', '#1c2c49', 'TALC', 'NECK POWDER', '#1c2c49')],
    tips: [1.7, (c, w, h) => {
        c.fillStyle = CREAM;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#c63d32';
        fitText(c, 'TIPS', w / 2, h * 0.54, w * 0.84, h * 0.86, 900, 'condensed');
    }],
    slipFade: [0.72, slip('#fffdf4', 'Skin fade', '$35')],
    slipCut: [0.72, slip('#f7e7a8', 'Haircut', '$28')],
    slipBeard: [0.72, slip('#fbf0dc', 'Beard trim', '$18')],
    tag18: [2, tag('$18')],
    tag14: [2, tag('$14')],
    tag22: [2, tag('$22')],
    sharp: [0.74, cover('#2456a6', 'SHARP', '#c99274', '#2b1d16')],
    fades: [0.74, cover('#c63d32', 'FADES', '#8d5f46', '#17110d')],
    license: [1.32, certificate('BARBER LICENSE', 'State Board')],
    award: [1.32, certificate('BEST BARBERSHOP', 'Voted by the city')],
    dollar: [2.2, (c, w, h) => {
        c.fillStyle = '#b9cfa6';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#3f6b45';
        c.lineWidth = h * 0.06;
        c.strokeRect(w * 0.03, h * 0.07, w * 0.94, h * 0.86);
        c.fillStyle = '#3f6b45';
        c.beginPath(); c.ellipse(w / 2, h / 2, w * 0.13, h * 0.3, 0, 0, Math.PI * 2); c.fill();
        [[0.14, 0.27], [0.86, 0.73], [0.14, 0.73], [0.86, 0.27]].forEach(([x, y]) => fitText(c, '1', w * x, h * y, w * 0.2, h * 0.34, 900, 'condensed'));
    }],
    pay: [0.9, (c, w, h) => {
        c.fillStyle = '#dff6ea';
        c.fillRect(0, 0, w, h);
        c.fillStyle = INK;
        fitText(c, 'TAP TO PAY', w / 2, h * 0.24, w * 0.84, h * 0.22, 900, 'condensed');
        c.strokeStyle = '#1c8f62';
        c.lineWidth = h * 0.065;
        c.lineCap = 'round';
        [0.13, 0.25, 0.37].forEach((r) => { c.beginPath(); c.arc(w * 0.3, h * 0.67, h * r, -0.75, 0.75); c.stroke(); });
    }],
    taxi: [2.8, (c, w, h) => {
        c.fillStyle = '#fff6d8';
        c.fillRect(0, 0, w, h);
        c.fillStyle = INK;
        fitText(c, 'TAXI', w / 2, h * 0.55, w * 0.86, h * 0.92, 900, 'normal');
    }],
    checks: [14, (c, w, h) => {
        c.fillStyle = INK;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fff6d8';
        for (let i = 0; i < 28; i++) c.fillRect((i * w) / 28, (i % 2) * (h / 2), w / 28, h / 2);
    }],
    plateA: [2.3, (c, w, h) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#2456a6';
        fitText(c, 'CUT 350', w / 2, h * 0.55, w * 0.88, h * 0.76, 900, 'condensed');
    }],
    book: [3.4, (c, w, h) => {
        c.fillStyle = '#5b2a22';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#e2c37c';
        fitText(c, 'APPOINTMENTS', w / 2, h * 0.55, w * 0.9, h * 0.7, 900, 'condensed');
    }],
    sale: [5, (c, w, h) => {
        c.fillStyle = '#1c2c49';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#f1e6d2';
        fitText(c, 'TAKE IT HOME', w / 2, h * 0.55, w * 0.9, h * 0.78, 900, 'condensed');
    }],
    mail: [2.6, (c, w, h) => {
        c.fillStyle = '#2456a6';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ffffff';
        fitText(c, 'MAIL', w / 2, h * 0.55, w * 0.8, h * 0.8, 900, 'condensed');
    }],
};
const NAMES = Object.keys(LABELS);
const ROWS = Math.ceil(NAMES.length / COLS);

const picture = canvasTexture(CELL * COLS, CELL * ROWS, (ctx) => {
    NAMES.forEach((name, i) => {
        const [wide, draw] = LABELS[name];
        /* Drawn at its true shape and squeezed into its square, so it comes out right on the thing itself. */
        const [w, h] = wide > 1 ? [CELL * wide, CELL] : [CELL, CELL / wide];
        ctx.save();
        ctx.beginPath();
        ctx.rect((i % COLS) * CELL, Math.floor(i / COLS) * CELL, CELL, CELL);
        ctx.clip();
        ctx.translate((i % COLS) * CELL, Math.floor(i / COLS) * CELL);
        ctx.scale(CELL / w, CELL / h);
        ctx.font = font(20);
        draw(ctx, w, h);
        ctx.restore();
    });
});
export const labelMat = new THREE.MeshStandardMaterial({ map: picture, roughness: 0.65 });
/* The same, lit from within: the taxi's roof sign, the screen of the card reader. */
export const litLabelMat = new THREE.MeshStandardMaterial({ map: picture, emissiveMap: picture, emissive: '#ffffff', emissiveIntensity: 0.45, roughness: 0.5 });
export const redrawLabels = () => picture.redraw();
export const shapeOf = (name) => LABELS[name][0];

function aim(geometry, name) {
    const i = NAMES.indexOf(name);
    const inset = 0.012;
    const uv = geometry.attributes.uv;
    for (let n = 0; n < uv.count; n++) {
        const u = inset + uv.getX(n) * (1 - inset * 2);
        const v = inset + uv.getY(n) * (1 - inset * 2);
        uv.setXY(n, ((i % COLS) + u) / COLS, 1 - (Math.floor(i / COLS) + 1 - v) / ROWS);
    }
    return geometry;
}
/** A flat label, facing +z. Its width follows from its height unless given. */
export const flat = (name, h, w = h * shapeOf(name)) => aim(new THREE.PlaneGeometry(w, h), name);
/** A label round a bottle of radius r, its middle facing +z. */
export const wrap = (name, r, h) => {
    const arc = Math.min((h * shapeOf(name)) / r, 5.6);
    return aim(new THREE.CylinderGeometry(r, r, h, Math.max(Math.ceil(arc * 3.5), 5), 1, true, -arc / 2, arc), name);
};
