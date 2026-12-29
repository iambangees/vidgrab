/* VidGrab icon registry - custom SVG icons, zero emoji UI (UMD, self-contained). */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.VidGrabIcons = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Hand-drawn inline SVG registry: 24px grid, 1.8 stroke,
     rounded caps/joins, currentColor. Brand marks are filled paths. */
  var F = ' fill="currentColor" stroke="none"';
  var ICONS = {
    /* ---- brand / hero ---- */
    downloadPlay: '<rect x="3" y="4.5" width="18" height="13" rx="2.5"/><path d="m10.2 8.2 4.4 2.3-4.4 2.3Z"' + F + '/><path d="M17.8 15.2v4M15.9 17.4l1.9 1.9 1.9-1.9"/><path d="M6.5 21.2h4" stroke-width="2.2"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.4 5.4 3.6-5.4 3.6Z"' + F + '/>',
    clapper: '<path d="M3.5 9.5h17V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z"/><path d="m3.8 9.5 1.6-4.6a1.6 1.6 0 0 1 2-1l13.4 3.4a1.6 1.6 0 0 1 1.1 2l-.4 1.2"/><path d="m8 4.6 2.6 4M13 5.9l2.6 3.6M18 7.2l2.4 2.3"/><path d="m10.4 13 4.6 2.7-4.6 2.7Z"' + F + '/>',
    film: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.2"/><path d="M8 4.5v15M16 4.5v15M3.5 9h4.5M3.5 15h4.5M16 9h4.5M16 15h4.5"/>',
    sparkles: '<path d="M11 3.5l1.7 5 5 1.7-5 1.7L11 17l-1.7-5.1-5-1.7 5-1.7Z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',

    /* ---- actions ---- */
    download: '<path d="M12 4v11"/><path d="m6.8 10.8 5.2 5.2 5.2-5.2"/><path d="M4.5 19.5h15"/>',
    link: '<path d="M10.5 13.5a4.2 4.2 0 0 0 6 0l3-3a4.24 4.24 0 1 0-6-6l-1.7 1.7"/><path d="M13.5 10.5a4.2 4.2 0 0 0-6 0l-3 3a4.24 4.24 0 1 0 6 6l1.7-1.7"/>',
    search: '<circle cx="11" cy="11" r="6.8"/><path d="m20.6 20.6-4.7-4.7"/>',
    save: '<path d="M5.5 3.5h10L19.5 7v12a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19V5a1.5 1.5 0 0 1 1.5-1.5Z"/><path d="M8 3.5v5h8v-5"/><rect x="7.5" y="13.5" width="9" height="7" rx="1"/>',
    plug: '<path d="M9 3.5v5M15 3.5v5"/><path d="M6.5 8.5h11V12a5.5 5.5 0 0 1-11 0Z"/><path d="M12 17.5V21"/>',
    activity: '<path d="M3 12h4.2l2.3-6 4 12 2.3-6H21"/>',
    check: '<path d="m4.5 12.5 5 5L19.5 6.5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.2 12.4 2.6 2.6 5-5.4"/>',
    alert: '<path d="M12 3.8 2.8 20h18.4Z"/><path d="M12 10v4.2"/><path d="M12 17.2h.01" stroke-width="2.6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.8h.01" stroke-width="2.6"/>',
    bulb: '<path d="M9.5 18.5h5M10.5 21.5h3"/><path d="M12 3a6 6 0 0 1 3.6 10.8c-.7.6-1.1 1.2-1.1 2.2h-5c0-1-.4-1.6-1.1-2.2A6 6 0 0 1 12 3Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
    gear: '<path fill-rule="evenodd" d="M18.69 9.93L18.91 10.88L21.52 10.76L21.52 13.24L18.91 13.12L18.69 14.07L18.19 15.27L17.68 16.10L19.61 17.85L17.85 19.61L16.10 17.68L15.27 18.19L14.07 18.69L13.12 18.91L13.24 21.52L10.76 21.52L10.88 18.91L9.93 18.69L8.73 18.19L7.90 17.68L6.15 19.61L4.39 17.85L6.32 16.10L5.81 15.27L5.31 14.07L5.09 13.12L2.48 13.24L2.48 10.76L5.09 10.88L5.31 9.93L5.81 8.73L6.32 7.90L4.39 6.15L6.15 4.39L7.90 6.32L8.73 5.81L9.93 5.31L10.88 5.09L10.76 2.48L13.24 2.48L13.12 5.09L14.07 5.31L15.27 5.81L16.10 6.32L17.85 4.39L19.61 6.15L17.68 7.90L18.19 8.73ZM8.8 12a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0Z"' + F + '/>',
    server: '<rect x="3.5" y="4" width="17" height="7" rx="2"/><rect x="3.5" y="13" width="17" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01" stroke-width="2.6"/><path d="M10.5 7.5H17M10.5 16.5H17"/>',
    shield: '<path d="M12 3 5 5.4v5.4c0 4.6 2.9 8.2 7 10.2 4.1-2 7-5.6 7-10.2V5.4Z"/><path d="m8.8 11.8 2.3 2.3 4.2-4.6"/>',
    arrowRight: '<path d="M4.5 12h15"/><path d="m14.5 6.5 5.5 5.5-5.5 5.5"/>',
    external: '<path d="M14 4.5h5.5V10"/><path d="M19.5 4.5 11 13"/><path d="M19 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5H10"/>',
    layers: '<path d="m12 3 9 4.8-9 4.8-9-4.8Z"/><path d="m3.8 12.6 8.2 4.4 8.2-4.4M3.8 16.8l8.2 4.4 8.2-4.4"/>',
    spinner: '<path d="M12 3a9 9 0 1 0 9 9"/><path d="M21 3.5V9h-5.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    grid: '<rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2"/><rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2"/><rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2"/><rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2"/>',
    rocket: '<path d="M12 15.5c4.8-1.8 7-6.4 7-12-5.6 0-10.2 2.2-12 7l-2.6 1L6 13.1l1.6 1.6-1.6 4.9 2.6-2.6Z"/><circle cx="14.6" cy="9.4" r="1.9"/><path d="M5.2 15.2c-1.2.4-2.2 2-2.4 4.2 2.2-.2 3.8-1.2 4.2-2.4"/>',
    heart: '<path d="M12 20.3S4 15.4 4 9.6A4.4 4.4 0 0 1 12 6.7a4.4 4.4 0 0 1 8 2.9c0 5.8-8 10.7-8 10.7Z"/>',
    clipboard: '<rect x="6" y="4.5" width="12" height="16.5" rx="2"/><rect x="9" y="2.8" width="6" height="3.6" rx="1.2"/><path d="M9.5 11h5M9.5 14.5h5M9.5 18h3"/>',
    crown: '<path d="m3.5 18 1.6-9.2L10 13l2-6.4L14 13l4.9-4.2L20.5 18Z"/><path d="M4.8 20.8h14.4"/>',
    scale: '<path d="M12 4v13M7.5 20.5h9M12 6.5 5.5 7M12 6.5 18.5 7"/><path d="M5.5 7 3 12.5a3.4 3.4 0 0 0 5 0Z"/><path d="M18.5 7 16 12.5a3.4 3.4 0 0 0 5 0Z"/><circle cx="12" cy="4" r="1.4"/>',
    leaf: '<path d="M5 19C5 11 10 5.5 19.5 4.5c.8 9.5-4 15-12 15"/><path d="M5 19c1.5-5 4.5-8.5 9-11"/>',
    feather: '<path d="M19.5 4.5C14 4.8 8.6 8 6.4 13.4L4 20l6.6-2.4C15.9 15.4 19.2 10 19.5 4.5Z"/><path d="M6.4 13.4 16 6.8"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20.4 3.8v4.6h-4.6"/>',
    wifi: '<path d="M3.5 9.5a13 13 0 0 1 17 0M6.2 13a8.6 8.6 0 0 1 11.6 0M8.9 16.4a4.4 4.4 0 0 1 6.2 0"/><path d="M12 19.8h.01" stroke-width="2.8"/>',
    gauge: '<path d="M4 15.5a8.5 8.5 0 1 1 16 0"/><path d="m12 15.5 4.2-5"/><path d="M3 19.5h18"/>',
    queue: '<path d="M8.5 6.5H20M8.5 12H20M8.5 17.5H20"/><path d="M4 6.5h.01M4 12h.01M4 17.5h.01" stroke-width="2.8"/>',
    history: '<path d="M4.5 12a7.5 7.5 0 1 1 2.2 5.3"/><path d="M4.2 12.2 4 7.6l4.4 1.2"/><path d="M12 8.2V12l2.8 1.8"/>',
    trash: '<path d="M4.5 6.5h15M9.5 6.5v-2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/><path d="M6.5 6.5 7.4 19a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5l.9-12.5"/><path d="M10 10.5v6M14 10.5v6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5.5 15H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 4h8A1.5 1.5 0 0 1 14.5 5.5V6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/>',
    bolt: '<path d="M13 2.8 5.2 13.2h5L9.4 21.2l7.8-10.4h-5Z"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.8v3.7l2.6 1.6M9.5 2.8h5M12 2.8v3.2"/>',
    hourglass: '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 4.6 4.5 5.4 4.5 8.5s-4.5 3.9-4.5 8.5M16.5 3.5c0 4.6-4.5 5.4-4.5 8.5s4.5 3.9 4.5 8.5"/>',
    home: '<path d="m4 11 8-7 8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5.5h4V20"/>',
    cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.95A6 6 0 0 1 18 8.6a4.2 4.2 0 0 1-.8 8.34"/><path d="M7 18.5h10.2"/>',
    terminal: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="m7 9 3.2 3L7 15M12.8 15.5H17"/>',
    swap: '<path d="M4.5 8.5h13M14.5 5l3.5 3.5-3.5 3.5M19.5 15.5h-13M9.5 12 6 15.5l3.5 3.5"/>',

    /* ---- platform brand marks (filled; TikTok is a drawn note) ---- */
    youtube: '<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"' + F + '/>',
    xBrand: '<path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"' + F + '/>',
    facebook: '<path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"' + F + '/>',
    instagram: '<path fill-rule="evenodd" d="M7.2 2.5h9.6A4.7 4.7 0 0 1 21.5 7.2v9.6a4.7 4.7 0 0 1-4.7 4.7H7.2a4.7 4.7 0 0 1-4.7-4.7V7.2A4.7 4.7 0 0 1 7.2 2.5Zm0 2.4a2.3 2.3 0 0 0-2.3 2.3v9.6a2.3 2.3 0 0 0 2.3 2.3h9.6a2.3 2.3 0 0 0 2.3-2.3V7.2a2.3 2.3 0 0 0-2.3-2.3Zm4.8 2.6a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2.4a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2Zm5.1-3.3a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z"' + F + '/>',
    tiktok: '<path d="M9.5 18.2V5.8l10.5-2.1v10.6"/><circle cx="6.7" cy="18.2" r="2.8"/><circle cx="17.2" cy="14.3" r="2.8"/><path d="M9.5 8.6c1.2 2 3.2 3.2 5.7 3.4"/>'
  };

  function icon(name, size, cls) {
    var body = ICONS[name] || ICONS.info;
    size = size || 20;
    return '<svg class="ic' + (cls ? " " + cls : "") + '" width="' + size +
      '" height="' + size + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      body + "</svg>";
  }

  /* Replace every [data-icon] placeholder with its inline SVG. */
  function hydrate(rootEl) {
    var scope = rootEl || (typeof document !== "undefined" ? document : null);
    if (!scope) return;
    scope.querySelectorAll("[data-icon]").forEach(function (el) {
      var size = parseInt(el.getAttribute("data-icon-size") || "18", 10);
      el.innerHTML = icon(el.getAttribute("data-icon"), size, el.getAttribute("data-icon-cls") || "");
    });
  }

  return { ICONS: ICONS, icon: icon, hydrate: hydrate };
});
