/* VAGenus — custom line icons + vehicle illustration (original artwork) */
(function () {
  const P = {
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    flash: '<path d="M4 7h11a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H4z"/><path d="M8 4v3M12 4v3M18 11h3M18 16h3"/><path d="M10 11l-2 3h3l-2 3"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 10l3 2-3 2M12 15h5"/>',
    scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M7 12h2l1.5-3 3 6 1.5-3h2"/>',
    toggle: '<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    phone: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
    gauge: '<path d="M3.5 17a9 9 0 1 1 17 0"/><path d="M12 13l4-5"/><circle cx="12" cy="13" r="1.4"/><path d="M6 13h1.5M16.5 13H18M12 6v1.5"/>',
    light: '<path d="M14 6c4 0 7 2.7 7 6s-3 6-7 6c-1.2 0-2-.8-2-2V8c0-1.2.8-2 2-2z"/><path d="M3 9h6M3 12h6M3 15h6"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    power: '<path d="M12 3v8"/><path d="M6.4 6.4a8 8 0 1 0 11.2 0"/>',
    bolt: '<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>',
    warning: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
    puzzle: '<path d="M10 4a2 2 0 1 1 4 0v1h4v4h1a2 2 0 1 1 0 4h-1v5h-5v-1a2 2 0 1 0-4 0v1H4v-5h1a2 2 0 1 0 0-4H4V5h6z"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 11l2 2 4-4M9 17h6"/>',
    oil: '<path d="M3 10h7l3 3h6l2-3v8H3z"/><path d="M6 10V7h3M21 10l1-2"/><path d="M17 3s-1.5 2-1.5 3a1.5 1.5 0 0 0 3 0c0-1-1.5-3-1.5-3z"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>',
    brake: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M5 6.5A9 9 0 0 1 12 3"/><path d="M16 4.2c2.6 1.3 4.3 4 4.3 7.2" stroke-width="3"/>',
    battery: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M7 7V5h3v2M14 7V5h3v2M7 13h3M15.5 11.5v3M14 13h3"/>',
    spark: '<path d="M10 2h4v4h-4zM9 6h6v4H9zM10 10h4v6l-2 2-2-2z"/><path d="M12 18v4M8 21l2-2M16 21l-2-2"/>',
    belt: '<circle cx="7" cy="8" r="4"/><circle cx="17" cy="16" r="4"/><path d="M3.5 10l10 9.5M10.5 4.5l10 9.5"/>',
    drop: '<path d="M12 3s-6 6.5-6 11a6 6 0 0 0 12 0c0-4.5-6-11-6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/>',
    spring: '<path d="M7 3h10M7 21h10"/><path d="M7 5l10 2.5L7 10l10 2.5L7 15l10 2.5L7 19"/>',
    engine: '<path d="M4 10h2V8h4V6h5v2h2l2 2h2v6h-2l-2 2H8l-2-2H4z"/><path d="M2 11v4M11 11l-1.5 2.5h3L11 16"/>',
    car: '<path d="M3 15v-2.5l2-5A2 2 0 0 1 6.9 6h10.2a2 2 0 0 1 1.9 1.5l2 5V15a1 1 0 0 1-1 1h-1"/><path d="M5 16H4a1 1 0 0 1-1-1"/><circle cx="7.5" cy="16" r="2"/><circle cx="16.5" cy="16" r="2"/><path d="M9.5 16h5M5 12h14"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 14l-8 8-2.3-2.3a4 4 0 0 0-5-5L3 11a6 6 0 0 1 8-8z"/>',
    box: '<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    cart: '<path d="M3 4h2.5l2.2 11h10.6L21 8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M4.5 12.5l5 5 10-11"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    sunset: '<path d="M4 18h16M7 18a5 5 0 0 1 10 0"/><path d="M12 4v5M9 7l3 2 3-2M2.5 14l2 .5M21.5 14l-2 .5"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    seat: '<path d="M8 3h5a2 2 0 0 1 2 2l-1 8H8z"/><path d="M7 13h9l2 5H6z"/><path d="M8 18l-1 3M16 18l1 3"/>',
    rim: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5M12 14.5V21M3.5 9.5l6.2 1.8M14.3 12.7l6.2 1.8M6.5 19l4-5M13.5 10l4-5"/>',
  };
  const WA = '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.6 12.7-12.6S23 3 16 3zm0 23.1c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1 1.2 1.3-4-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.6C5.4 9.8 10.2 5.1 16 5.1s10.6 4.7 10.6 10.5S21.8 26.1 16 26.1zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.8 5.1.8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>';

  function icon(name, cls) {
    if (name === "whatsapp") return WA;
    const p = P[name] || P.wrench;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : "") + ">" + p + "</svg>";
  }

  const partIcon = {
    "Engine Parts": "engine", "Transmission Parts": "gear", "Braking System": "brake", "Suspension": "spring",
    "Filters": "filter", "Sensors": "scan", "Electrical Components": "battery", "Interior Accessories": "seat",
    "Exterior Accessories": "rim", "Performance Parts": "bolt", "Genuine OEM Parts": "shield",
  };

  /* Original stylised sport-hatch illustration (not a real model). */
  let carN = 0;
  function car(opts) {
    const o = opts || {};
    const id = "c" + (++carN);
    const accent = o.accent || "#a78bfa";
    return `
<svg viewBox="0 0 820 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${o.label || "Stylised performance car"}">
  <defs>
    <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a3b48"/><stop offset=".35" stop-color="#1d1e27"/><stop offset=".62" stop-color="#0d0d13"/><stop offset="1" stop-color="#050507"/>
    </linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#e9e3ff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2a2840"/><stop offset=".5" stop-color="#0a0a12"/><stop offset="1" stop-color="#16142a"/>
    </linearGradient>
    <radialGradient id="${id}r" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#6b6c78"/><stop offset=".55" stop-color="#2b2c35"/><stop offset="1" stop-color="#121218"/>
    </radialGradient>
    <radialGradient id="${id}g" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="${accent}" stop-opacity=".55"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id}f" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
  </defs>
  <ellipse cx="410" cy="272" rx="370" ry="18" fill="#000" opacity=".75"/>
  <ellipse cx="410" cy="270" rx="300" ry="10" fill="url(#${id}g)"/>
  <path d="M48 214C46 196 56 182 80 176L190 156C240 124 300 96 372 90L520 88C590 92 640 122 690 150L742 164C760 170 768 184 766 204L764 222C763 230 756 234 748 234L684 234A64 64 0 0 0 556 234L264 234A64 64 0 0 0 136 234L66 234C54 234 48 226 48 214Z" fill="url(#${id}b)" stroke="#5b5c6b" stroke-width="1.2"/>
  <path d="M86 176L192 158C242 126 300 99 372 93L520 91C588 95 636 123 686 152" fill="none" stroke="url(#${id}s)" stroke-width="2.4"/>
  <path d="M226 152C268 122 318 103 378 99L510 98C566 101 606 122 642 148L628 152L240 156Z" fill="url(#${id}w)" stroke="#3c3d4a" stroke-width="1"/>
  <path d="M300 118L420 100L470 100L340 150Z" fill="#fff" opacity=".06"/>
  <path d="M446 99L452 153" stroke="#0a0a0f" stroke-width="7"/>
  <path d="M100 196C260 186 520 186 752 196" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.5"/>
  <path d="M120 206L740 206" stroke="${accent}" stroke-opacity=".5" stroke-width="1.2"/>
  <path d="M120 206L740 206" stroke="${accent}" stroke-width="3" filter="url(#${id}f)" opacity=".6"/>
  <path d="M58 188C70 180 96 176 126 174L120 184C100 186 78 188 58 192Z" fill="#eef3ff"/>
  <path d="M58 188C70 180 96 176 126 174" stroke="${o.light || "#cfe9ff"}" stroke-width="5" filter="url(#${id}f)" opacity=".9"/>
  <path d="M730 168C748 172 758 178 762 186L726 182Z" fill="${accent}"/>
  <path d="M730 168C748 172 758 178 762 186" stroke="${accent}" stroke-width="6" filter="url(#${id}f)"/>
  <path d="M52 214L120 214" stroke="#000" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/>
  ${[200, 620].map(cx => `
  <g>
    <circle cx="${cx}" cy="234" r="54" fill="#08080b"/>
    <circle cx="${cx}" cy="234" r="40" fill="url(#${id}r)" stroke="#8a8b98" stroke-width="1.5"/>
    ${[0, 72, 144, 216, 288].map(a => `<path d="M${cx} 234L${cx + 37 * Math.cos((a - 90) * Math.PI / 180)} ${234 + 37 * Math.sin((a - 90) * Math.PI / 180)}" stroke="#a9aab6" stroke-width="7" stroke-linecap="round" opacity=".85"/>`).join("")}
    <circle cx="${cx}" cy="234" r="34" fill="none" stroke="${accent}" stroke-opacity=".35" stroke-width="1"/>
    <circle cx="${cx}" cy="234" r="9" fill="#1b1b22" stroke="#c9cad3" stroke-width="2"/>
  </g>`).join("")}
</svg>`;
  }

  const logoMark = '<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lgm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#b9bac4"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><path d="M20 2L36 11v18L20 38 4 29V11z" fill="none" stroke="url(#lgm)" stroke-width="1.6"/><path d="M11 13l9 16 9-16" fill="none" stroke="url(#lgm)" stroke-width="2.4" stroke-linejoin="round"/><path d="M15.5 13h9" stroke="#a78bfa" stroke-width="1.6"/></svg>';

  window.VG_ICONS = { icon, car, partIcon, logoMark };
})();
