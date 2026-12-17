const header = document.querySelector('header');
const readingLine = () => header.offsetHeight + (innerWidth < 1200 ? 88 : 32);
const nav = document.querySelector('nav');
const toggle = nav.querySelector('.toggle');
const links = [...nav.querySelectorAll('a')];
const sections = [...document.querySelectorAll('article section')];
function setOpen(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('span').textContent = open ? '收起' : '展开';
}
toggle.onclick = () => setOpen(!nav.classList.contains('open'));
links.forEach(link => link.onclick = () => setOpen(false));
function syncSection() {
  const current = sections.filter(section => section.getBoundingClientRect().top <= readingLine()).pop() || sections[0];
  for (const link of links) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', syncSection, {passive:true});
window.addEventListener('resize', syncSection);
syncSection();
const dialog = document.querySelector('dialog');
const large = document.querySelector('#large');
document.querySelectorAll('.card').forEach(card => card.onclick = () => {
  const img = card.querySelector('img');
  large.src = img.src;
  large.alt = img.alt;
  large.classList.remove('zoom');
  document.querySelector('#caption').textContent = img.alt;
  dialog.showModal();
  document.body.style.overflow = 'hidden';
});
large.onclick = () => large.classList.toggle('zoom');
document.querySelector('#close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
dialog.onclose = () => { document.body.style.overflow = ''; };
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); }
});
let timer;
document.querySelectorAll('.copy').forEach(button => button.onclick = async () => {
  const value = button.dataset.value;
  let copied = false;
  try { await navigator.clipboard.writeText(value); copied = true; }
  catch {
    const field = document.createElement('textarea');
    field.value = value;
    document.body.append(field);
    field.select();
    copied = document.execCommand('copy');
    field.remove();
    button.focus();
  }
  const status = document.querySelector('#status');
  status.textContent = copied ? '已复制 ' + value : '请选取并复制 ' + value;
  clearTimeout(timer);
  timer = setTimeout(() => status.textContent = '', 2500);
});
const subnav = document.querySelector('#subsections');
let displayedSection;
for (const section of sections) {
  const picker = document.createElement('label');
  picker.className = 'subselect';
  picker.textContent = '本文小节';
  const select = document.createElement('select');
  select.add(new Option('选择小节', ''));
  [...section.querySelectorAll('.entry')].forEach((card, i) => {
    card.id = section.id + '-item-' + (i + 1);
    select.add(new Option(card.querySelector('h3').textContent, card.id));
  });
  select.onchange = () => { if (select.value) location.hash = select.value; };
  picker.append(select);
  section.querySelector('p').after(picker);
}
function syncArticle() {
  const section = sections.filter(s => s.getBoundingClientRect().top <= readingLine()).pop() || sections[0];
  const cards = [...section.querySelectorAll('.entry')];
  if (displayedSection !== section) {
    subnav.replaceChildren(...cards.map(card => {
      const link = document.createElement('a');
      link.href = '#' + card.id;
      link.textContent = card.querySelector('h3').textContent;
      return link;
    }));
    displayedSection = section;
  }
  const current = cards.findLast(card => card.getBoundingClientRect().top <= readingLine()) || cards[0];
  for (const link of subnav.children) {
    const active = link.hash === '#' + current.id;
    if (active) {
      link.setAttribute('aria-current', 'location');
      const item = link.getBoundingClientRect();
      const list = subnav.getBoundingClientRect();
      if (item.top < list.top) subnav.scrollTop += item.top - list.top;
      else if (item.bottom > list.bottom) subnav.scrollTop += item.bottom - list.bottom;
    } else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', syncArticle, {passive:true});
window.addEventListener('hashchange', syncArticle);
syncArticle();

window.addEventListener('resize', syncArticle);
window.addEventListener('load', () => { const target = document.getElementById(location.hash.slice(1)); if (target?.classList.contains('entry')) target.scrollIntoView(); syncArticle(); });

function syncHeader() {
  header.classList.toggle('is-scrolled', window.scrollY > 0);
}
window.addEventListener('scroll', syncHeader, { passive: true });
window.addEventListener('pageshow', syncHeader);
syncHeader();
