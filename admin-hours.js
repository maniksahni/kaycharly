'use strict';
// « Horaires » in the admin: the owner changes the opening hours, exceptional closing days and a short notice.
// Saved through rpc/kc_set_hours (admin only); the site, Google data and e-mails then use them (hours.js).
window.KCH = (() => {
  const $ = (id) => document.getElementById(id);
  const K = window.KCHours;
  const SHORT = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  let hours = K.normalize(null);
  const frDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());

  // The « Horaires » box on the dashboard.
  function renderBox() {
    const t = K.text(hours);
    const lines = [...t.lines];
    const next = hours.closed.filter((d) => d >= today());
    if (next.length) lines.push('Fermé exceptionnellement : ' + next.map(frDate).join(', '));
    if (hours.message) lines.push('📢 ' + hours.message);
    $('hoursBox').textContent = '';
    lines.forEach((l, i) => { if (i) $('hoursBox').append(document.createElement('br')); $('hoursBox').append(l); });
    if ($('hoursSandwich')) $('hoursSandwich').textContent = t.midiOpen;
  }

  async function load() {
    try { hours = K.normalize(await KC.api('/rest/v1/rpc/kc_get_hours', { method: 'POST', body: {} })); } catch {}
    renderBox();
  }

  // ---------- editor ----------
  let draft = null;
  function fill() {
    document.querySelectorAll('.hd-slot').forEach((f) => {
      const k = f.dataset.slot, s = draft[k];
      f.querySelector('.hd-days').innerHTML = SHORT.map((l, d) => `<button type="button" data-day="${d}" aria-pressed="${s.days.includes(d)}" title="${K.DAYS[d]}" aria-label="${K.DAYS[d]}">${l}</button>`).join('');
      f.querySelector('[name=open]').value = s.open;
      f.querySelector('[name=close]').value = s.close;
    });
    $('hdMessage').value = draft.message;
    renderClosed();
  }
  function renderClosed() {
    const list = draft.closed.filter((d) => d >= today());
    $('hdClosed').innerHTML = list.length ? list.map((d) => `<li><span>${frDate(d)}</span><button type="button" class="secondary" data-del="${d}">Retirer</button></li>`).join('') : '<li class="muted">Aucune fermeture prévue.</li>';
  }
  function read() {
    const out = { closed: draft.closed.filter((d) => d >= today()), message: $('hdMessage').value.trim() };
    document.querySelectorAll('.hd-slot').forEach((f) => {
      out[f.dataset.slot] = {
        days: [...f.querySelectorAll('[data-day][aria-pressed=true]')].map((b) => +b.dataset.day),
        open: f.querySelector('[name=open]').value, close: f.querySelector('[name=close]').value,
      };
    });
    return out;
  }
  const say = (t, bad) => { $('hdStatus').textContent = t; $('hdStatus').classList.toggle('bad', !!bad); };
  function open() { draft = JSON.parse(JSON.stringify(hours)); fill(); say(''); $('hoursDialog').showModal(); }

  async function save() {
    const h = read();
    for (const k of ['midi', 'soir']) {
      if (!h[k].open || !h[k].close) return say('Indiquez les heures d’ouverture et de fermeture.', true);
      if (h[k].days.length && K.mins(h[k].open) >= K.mins(h[k].close)) return say(`${k === 'midi' ? 'Midi' : 'Soir'} : l’ouverture doit être avant la fermeture.`, true);
    }
    $('hdSave').disabled = true; say('Enregistrement…');
    try {
      hours = K.normalize(await KC.api('/rest/v1/rpc/kc_set_hours', { token: await token(), method: 'POST', body: { p_hours: h } }));
      renderBox(); say('✅ Horaires enregistrés : le site est à jour.');
      setTimeout(() => $('hoursDialog').close(), 1200);
    } catch (e) { say(e.message || 'Enregistrement impossible.', true); }
    finally { $('hdSave').disabled = false; }
  }

  function bind() {
    $('hoursEdit').onclick = open;
    $('hdCancel').onclick = () => $('hoursDialog').close();
    $('hdSave').onclick = save;
    $('hoursDialog').addEventListener('click', (e) => {
      const day = e.target.closest('[data-day]');
      if (day) day.setAttribute('aria-pressed', String(day.getAttribute('aria-pressed') !== 'true'));
      const del = e.target.closest('[data-del]');
      if (del) { draft.closed = draft.closed.filter((d) => d !== del.dataset.del); renderClosed(); }
    });
    $('hdAdd').onclick = () => {
      const d = $('hdDate').value;
      if (!d) return say('Choisissez une date.', true);
      if (d < today()) return say('Cette date est déjà passée.', true);
      if (!draft.closed.includes(d)) draft.closed = [...draft.closed, d].sort();
      $('hdDate').value = ''; say(''); renderClosed();
    };
    load();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
  return { load };
})();
