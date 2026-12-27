// Original drawings of a made-up brand, Pomelo, used to explain logo types.
(() => {
  const G = '#17603f', P = '#ff6f61', C = '#ffd9d2';
  const slice = (x, y, r) => {
    let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="${G}"/><circle cx="${x}" cy="${y}" r="${r * .86}" fill="${C}"/>`;
    for (let i = 0; i < 8; i++) {
      s += `<path transform="translate(${x} ${y}) rotate(${i * 45}) scale(${r / 50})" d="M0-6 L-12-33 Q0-42 12-33Z" fill="${P}" stroke="${P}" stroke-width="3" stroke-linejoin="round"/>`;
    }
    return s;
  };
  const text = (x, y, size, t, a = 'start') => `<text x="${x}" y="${y}" font-family="Inter,system-ui,sans-serif" font-weight="700" font-size="${size}" letter-spacing="${-size * .045}" text-anchor="${a}" fill="${G}">${t}</text>`;
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;
  const leaf = `<path d="M100 42 Q104 8 142 10 Q138 42 100 42Z" fill="${G}"/>`;
  const face = `<circle cx="100" cy="94" r="54" fill="${P}"/>${leaf}<circle cx="82" cy="88" r="6" fill="${G}"/><circle cx="118" cy="88" r="6" fill="${G}"/><path d="M80 106 Q100 130 120 106" fill="none" stroke="${G}" stroke-width="6" stroke-linecap="round"/>`;
  const limbs = `<g fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M50 104 Q26 108 22 80"/><path d="M150 104 Q176 116 164 140"/><path d="M84 142 V178 H70"/><path d="M116 142 V178 H130"/></g>`;
  window.MARKS = {
    wordmark: [svg(360, 130, text(180, 92, 92, 'pomelo', 'middle'), 'The name Pomelo in heavy rounded lettering'), svg(60, 60, text(30, 36, 16, 'pomelo', 'middle'))],
    combo: [svg(400, 130, slice(62, 65, 50) + text(130, 88, 72, 'pomelo'), 'A citrus slice icon beside the name Pomelo'), svg(60, 60, slice(30, 30, 28))],
    mascot: [svg(200, 190, limbs + face, 'A smiling citrus character waving'), svg(120, 150, `<g transform="translate(-40 0)">${face}</g>`)],
    badge: [svg(200, 200, `<circle cx="100" cy="100" r="96" fill="${G}"/><circle cx="100" cy="100" r="88" fill="none" stroke="${C}" stroke-width="2"/><defs><path id="arcA" d="M34 100 A66 66 0 0 1 166 100"/><path id="arcB" d="M22 100 A78 78 0 0 0 178 100"/></defs><g font-family="Inter,system-ui,sans-serif" font-weight="700" fill="${C}" text-anchor="middle"><text font-size="24" letter-spacing="4"><textPath href="#arcA" startOffset="50%">POMELO</textPath></text><text font-size="13" letter-spacing="2"><textPath href="#arcB" startOffset="50%">FRESH FRUIT CO.</textPath></text></g>${slice(100, 100, 44)}`, 'A round seal with the name Pomelo around a citrus slice'),
      svg(200, 200, `<circle cx="100" cy="100" r="96" fill="${G}"/><g font-family="Inter,system-ui,sans-serif" font-weight="700" fill="${C}" text-anchor="middle"><text font-size="24" letter-spacing="4"><textPath href="#arcA" startOffset="50%">POMELO</textPath></text></g>${slice(100, 100, 44)}`)]
  };
})();
