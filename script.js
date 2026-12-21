const TOTAL = 30;
const BASE = 'TEXTS/theoph_';
const reader = document.getElementById('reader');
const picker = document.getElementById('picker');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
let current = 1;
for (let i = 1; i <= TOTAL; i++) {
  const opt = document.createElement('option');
  opt.value = i;
  opt.textContent = 'Character ' + i;
  picker.appendChild(opt);
}
function divToHtml(div) {
  if (!div) return '';
  const clone = div.cloneNode(true);
  clone.querySelectorAll('hi[rend="italic"]').forEach(hi => {
    const em = document.createElement('em');
    em.textContent = hi.textContent;
    hi.replaceWith(em);
  });
  let out = '';
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      out += node.nodeValue;
    } else if (node.nodeName === 'EM') {
      out += '<em>' + node.textContent + '</em>';
    } else {
      node.childNodes.forEach(walk);
    }
  };
  clone.childNodes.forEach(walk);
  return out.trim().replace(/\s+/g, ' ');
}
async function loadCharacter(n) {
  current = n;
  picker.value = n;
  prevBtn.disabled = n <= 1;
  nextBtn.disabled = n >= TOTAL;
  reader.innerHTML = '<p class="status">Loading…</p>';
  const url = BASE + n + '.xml';
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = await res.text();
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    const err = doc.querySelector('parsererror');
    if (err) throw new Error('XML parse error');
    const head        = doc.getElementsByTagNameNS('*', 'head')[0];
    const editionDiv  = doc.getElementsByTagNameNS('*', 'div')
                           .length
      ? Array.from(doc.getElementsByTagNameNS('*', 'div'))
          .find(d => d.getAttribute('type') === 'edition')
      : null;
    const transDiv = Array.from(doc.getElementsByTagNameNS('*', 'div'))
          .find(d => d.getAttribute('type') === 'translation');
    const greekHtml = divToHtml(editionDiv);
    const engHtml = divToHtml(transDiv);
    const title = head ? head.textContent.trim() : ('Character ' + n);
    reader.innerHTML = `
      <article>
        <h2 lang='grc'>${escapeHtml(title)}</h2>
        <section class='greek' lang='grc'>${greekHtml}</section>
        <section class='english' lang='en'>${engHtml}</section>
      </article>
    `;
  } catch (e) {
    reader.innerHTML =
      `<p class='status'>Could not load <code>${escapeHtml(url)}</code> — ${escapeHtml(e.message)}</p>`;
  }
}
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
prevBtn.addEventListener('click', () => {
  if (current > 1) loadCharacter(current - 1);
});
nextBtn.addEventListener('click', () => {
  if (current < TOTAL) loadCharacter(current + 1);
});
picker.addEventListener('change', () => {
  loadCharacter(parseInt(picker.value, 10));
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft'  && current > 1)     loadCharacter(current - 1);
  if (e.key === 'ArrowRight' && current < TOTAL) loadCharacter(current + 1);
});
loadCharacter(1);
