// Kay Charly · opening hours, shared by the site (index.html), the admin and the Worker (emails, Google data,
// llms.txt). The owner edits them in the admin; they are stored in D1 (kc_state « hours »).
// Days: 0 = lundi … 6 = dimanche. Times: "HH:MM", Paris time.
(function (g) {
  const DEFAULT = {
    midi: { days: [0, 1, 2, 3, 4, 5, 6], open: '11:30', close: '14:00' },
    soir: { days: [2, 3, 4, 5, 6], open: '18:00', close: '21:00' },
    closed: [],      // exceptional closing days, "YYYY-MM-DD"
    message: '',     // optional notice shown on the site (e.g. « Fermé pour congés du 24 au 26 décembre »)
  };
  const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  const EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
  const DATE = /^\d{4}-\d{2}-\d{2}$/;

  const mins = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const fr = (t) => { const [h, m] = String(t).split(':'); return `${+h}h${m === '00' ? '' : m}`; };   // 11h30, 14h

  function slot(s, d) {
    const days = Array.isArray(s?.days) ? [...new Set(s.days.map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x <= 6))].sort((a, b) => a - b) : d.days;
    const open = TIME.test(s?.open) ? s.open : d.open, close = TIME.test(s?.close) ? s.close : d.close;
    return mins(open) < mins(close) ? { days, open, close } : { ...d };
  }
  // Any stored or posted value → a complete, valid hours object.
  function normalize(h) {
    h = h && typeof h === 'object' ? h : {};
    return {
      midi: slot(h.midi, DEFAULT.midi),
      soir: slot(h.soir, DEFAULT.soir),
      closed: [...new Set((Array.isArray(h.closed) ? h.closed : []).filter((x) => DATE.test(x)))].sort().slice(0, 60),
      message: String(h.message || '').trim().slice(0, 200),
    };
  }
  // « tous les jours », « du mercredi au dimanche », « le samedi », « les lundi, mardi et jeudi ».
  function days(list) {
    const d = [...list].sort((a, b) => a - b);
    if (!d.length) return '';
    if (d.length === 7) return 'tous les jours';
    if (d.length === 1) return `le ${DAYS[d[0]]}`;
    if (d.length >= 3 && d.every((x, i) => !i || x === d[i - 1] + 1)) return `du ${DAYS[d[0]]} au ${DAYS[d[d.length - 1]]}`;
    return `les ${d.slice(0, -1).map((x) => DAYS[x]).join(', ')} et ${DAYS[d[d.length - 1]]}`;
  }
  // Opening slots of a weekday, in minutes: [[690, 840], [1080, 1260]].
  function slots(h, day) {
    return ['midi', 'soir'].filter((k) => h[k].days.includes(day)).map((k) => [mins(h[k].open), mins(h[k].close)]);
  }
  const isClosed = (h, iso) => h.closed.includes(iso);
  // Ready-made French texts.
  function text(h) {
    const m = h.midi.days.length ? `${fr(h.midi.open)}–${fr(h.midi.close)} ${days(h.midi.days)}` : '';
    const s = h.soir.days.length ? `${fr(h.soir.open)}–${fr(h.soir.close)} ${days(h.soir.days)}` : '';
    const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    return {
      midi: m, soir: s,
      midiOpen: fr(h.midi.open),
      soirDays: days(h.soir.days), soirTime: `${fr(h.soir.open)}–${fr(h.soir.close)}`,
      midiDays: days(h.midi.days), midiTime: `${fr(h.midi.open)}–${fr(h.midi.close)}`,
      pickup: [m && `midi ${m}`, s && `soir ${s}`].filter(Boolean).join(', '),
      faq: [m && `Le midi ${days(h.midi.days)} de ${fr(h.midi.open)} à ${fr(h.midi.close)} (plats du jour : viandes, poulets et poissons avec accompagnement).`,
        s && `Le soir ${days(h.soir.days)} de ${fr(h.soir.open)} à ${fr(h.soir.close)} (poulet-frites).`].filter(Boolean).join(' ') || 'Horaires sur appel : 07 60 62 95 72.',
      lines: [m && `Midi : ${cap(days(h.midi.days))}, ${fr(h.midi.open)} – ${fr(h.midi.close)} (viandes, poulets, poissons + accompagnement)`,
        s && `Soir : ${cap(days(h.soir.days))}, ${fr(h.soir.open)} – ${fr(h.soir.close)} (poulet-frites)`].filter(Boolean),
    };
  }
  // schema.org openingHoursSpecification (Google).
  function schema(h) {
    return ['midi', 'soir'].filter((k) => h[k].days.length).map((k) => ({
      '@type': 'OpeningHoursSpecification', dayOfWeek: h[k].days.map((d) => EN[d]), opens: h[k].open, closes: h[k].close,
    }));
  }
  g.KCHours = { DEFAULT, DAYS, normalize, days, slots, isClosed, text, schema, mins, fr };
})(globalThis);
