'use strict';
// ---------- табло матча: у каждого турнира свой вид, после гола на табло играет короткая сценка клуба.
// Картинки нарисованы здесь: пушка, чертёнок, чайка, пчела и другие. Настоящая эмблема турнира или клуба видна, если её загрузил игрок ----------
const TO = {
  // значки 48×48, стоят на нижнем крае. f основной цвет, h второй, g цвет полосы
  I: {
    dev: `<g class="m-up"><path fill="none" stroke="var(--h)" stroke-width="2.4" stroke-linecap="round" d="M39 46V6M33.5 3v6.5q0 4.5 5.5 4.5t5.5-4.5V3M39 2v12"/></g><path fill="none" stroke="var(--f)" stroke-width="2.3" stroke-linecap="round" d="M17 34C6 37 4 27 9 23"/><path fill="var(--f)" d="m5.5 24 4.6-5 2.6 6.2zM14.6 11.6C10.5 9 10 4.6 11.4 1.6c2 3 4.8 4.2 8 4.6zM31.4 11.6C35.5 9 36 4.6 34.6 1.6c-2 3-4.8 4.2-8 4.6z"/><circle cx="23" cy="13" r="8.6" fill="var(--f)"/><path fill="var(--f)" d="M16 22h14l9 4.4-1.4 3.2-7-2L31 46h-6l-2-9-2 9h-6l2-20z"/><path fill="var(--g)" d="m17.6 10.4 4.4 2.2-.6 1.6-3.4-.6zM28.4 10.4 24 12.6l.6 1.6 3.4-.6zM18 16.4q5 3.6 10 0-1 4-5 4t-5-4z"/>`,
    can: `<g class="m-rec"><path fill="var(--f)" d="M3.4 29.6a6 6 0 0 1 3-8L35 9.4a2 2 0 0 1 2.6 1l.8 1.9 2.6-1.1 4 9.4-2.6 1.1.8 1.8a2 2 0 0 1-1 2.6L13.600 37.700a8 8 0 0 1-10.200-8.100z"/><circle cx="2.600" cy="33" r="2.600" fill="var(--f)"/><path fill="var(--g)" d="m16.800 17.200 1.700-.7 6.600 15.400-1.700.8zM31 11.200l1.700-.7L39.200 26l-1.700.7z"/><path fill="var(--f)" d="M14 32 4 46H0l9-16z"/></g><g class="m-whl"><circle cx="20" cy="35.500" r="10.500" fill="var(--g)"/><circle cx="20" cy="35.500" r="9" fill="none" stroke="var(--f)" stroke-width="2.800"/><path stroke="var(--f)" stroke-width="2" d="M20 27v17M11.500 35.500h17M14 29.500l12 12M26 29.500l-12 12"/><circle cx="20" cy="35.500" r="2.600" fill="var(--f)"/></g>`,
    gul: `<g class="m-fly"><path class="m-flap" fill="var(--f)" d="M24 27C19 15 10 9 0 10c6 2 9 5 12 9 3 5 6 9 12 12 6-3 9-7 12-12 3-4 6-7 12-9-10-1-19 5-24 17z"/><path fill="var(--f)" d="M24 22c4 0 6 3 6 7s-3 8-6 11c-3-3-6-7-6-11s2-7 6-7z"/><path fill="var(--h)" d="m22.400 23.500 1.600-4.500 1.600 4.500z"/></g>`,
    bir: `<path fill="var(--h)" d="M20 42v4M27 42v4" stroke="var(--h)" stroke-width="2"/><path fill="var(--f)" d="M33 6c4 0 7 3 7.400 6.600L47 15l-7 2.500C40 30 34 40 23 42c-5 1-9 0-12-2L0 46l6-12C9 24 16 19 24 17c0-7 4-11 9-11z"/><path class="m-wing" fill="var(--h)" d="M29 21C19 20 12 26 10 36c9 1 18-4 19-15z"/><circle cx="34.500" cy="12" r="1.700" fill="var(--g)"/>`,
    eag: `<path class="m-flap" fill="var(--f)" d="M24 18C20 9 11 4 0 3c1 4 3 6 6 8-2 0-3 0-4-.4 1 4 4 6 7 7-2 .5-3 .5-4 .4 2 4 7 6 12 6h14c5 0 10-2 12-6-1 .1-2 .1-4-.4 3-1 6-3 7-7-1 .4-2 .4-4 .4 3-2 5-4 6-8-11 1-20 6-24 15z"/><path fill="var(--f)" d="M17 20h14c0 8-2 14-7 18-5-4-7-10-7-18zM17 36l7 3 7-3-2 10h-10z"/><path fill="var(--h)" d="M24 8c4 0 6 2.600 6 6 0 3-2 5-6 7-4-2-6-4-6-7 0-3.400 2-6 6-6z"/><path fill="#f5b21a" d="M22 15h4l-2 6z"/><path fill="var(--g)" d="M20 12.500l3 1-.4 1.400zM28 12.500l-3 1 .4 1.400z"/>`,
    bee: `<g class="m-buz"><g class="m-flap"><ellipse cx="18" cy="12" rx="6" ry="11" fill="#fff" opacity=".85" transform="rotate(-24 18 12)"/><ellipse cx="29" cy="12" rx="6" ry="11" fill="#fff" opacity=".7" transform="rotate(18 29 12)"/></g><ellipse cx="23" cy="29" rx="18" ry="12" fill="#ffc72c"/><path fill="#15120c" d="M13 19.100c2-1 4-1.700 6-2v23.800c-2-.3-4-1-6-2zM24 17h6v23.200c-2 .5-4 .8-6 .8zM5 28l-5 1 5 1.800z"/><circle cx="38" cy="26" r="7" fill="#15120c"/><circle cx="40" cy="24.500" r="1.900" fill="#fff"/><path fill="none" stroke="#15120c" stroke-width="1.800" stroke-linecap="round" d="M40 20c0-4 2-6 5-7M36 19c-1-4 0-6 2-8"/></g>`,
    che: `<g class="m-swi"><path fill="none" stroke="#3aa655" stroke-width="2.600" stroke-linecap="round" d="M30 4C22 10 16 18 14 28M30 4c3 9 4 16 4 23"/><path fill="#3aa655" d="M30 4c-7-5-15-4-20 1 7 4 14 4 20-1z"/><circle cx="13" cy="36" r="10" fill="var(--f)"/><circle cx="34" cy="35" r="10" fill="var(--f)"/><path fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".85" d="M7.500 34c.6-2.500 2-4 4-4.600M28.500 33c.6-2.500 2-4 4-4.600"/></g>`,
    tre: `<g class="m-gro"><path fill="var(--h)" d="M21 30h6l1.500 16h-9z"/><path fill="var(--f)" d="M24 1c5 0 9 4 9 8 5 0 8 4 8 8s-3 7-6 8c2 5-2 9-7 8-2 2-6 2-8 0-5 1-9-3-7-8-3-1-6-4-6-8s3-8 8-8c0-4 4-8 9-8z"/><path stroke="var(--g)" stroke-width="1.800" stroke-linecap="round" fill="none" d="M24 31V14M24 24l6-5M24 20l-5-4"/></g>`,
    coc: `<path fill="var(--h)" d="M29 8c-1-3 0-5 1-6 1 1 2 1.600 3 3 1-2 2-3 4-4 0 2 1 3 2 6z"/><path fill="var(--f)" d="M29 9c3-3 9-3 11 1l4 2-4 2c1 12-2 23-13 25-8 1-13-3-15-9-3 3-6 3-9 2 3-1 4-3 4-5-3 1-5 0-7-2 4 0 5-2 6-4-3-1-4-3-4-6 4 4 9 3 13 7 3 3 6 4 9 2 3-3 3-10 5-15z"/><path fill="var(--h)" d="M37 15c2 1 3 3 2 6-2-1-3-3-2-6z"/><circle cx="35.500" cy="10.800" r="1.400" fill="var(--g)"/><path fill="none" stroke="var(--h)" stroke-width="2.200" stroke-linecap="round" d="M22 39v6M28 38v7M19 45.500h5M26 45.500h5"/>`,
    cat: `<path class="m-tail" fill="none" stroke="var(--f)" stroke-width="4" stroke-linecap="round" d="M9 30C1 28 0 18 5 10"/><path fill="var(--f)" d="M8 26c7-4 16-3 23 0l-1-15 5 4h6l5-4-.500 12c0 5-3 8-7 9l1 14h-5l-2-11H19l-2 11h-5l-1-10c-3-3-4-6-3-10z"/><path fill="var(--g)" d="M34 18.500c1.600-1 3-.6 3.600.8-1.600.8-3 .5-3.600-.8zM40 19.300c.6-1.400 2-1.800 3.600-.8-.6 1.300-2 1.600-3.600.8z"/>`,
    lio: `<g class="m-roar"><path fill="var(--h)" d="m24 0 5 5 7-2 1 7 7 2-2 7 5 5-5 5 2 7-7 2-1 7-7-2-5 5-5-5-7 2-1-7-7-2 2-7-5-5 5-5-2-7 7-2 1-7 7 2z"/><circle cx="14.500" cy="13.500" r="3.600" fill="var(--f)"/><circle cx="33.500" cy="13.500" r="3.600" fill="var(--f)"/><path fill="var(--f)" d="M24 11c9 0 13 5 13 12 0 9-6 16-13 16s-13-7-13-16c0-7 4-12 13-12z"/><path fill="var(--g)" d="m15 19.500 6 2.200-.8 2-4.700-.9zM33 19.500l-6 2.200.8 2 4.700-.9zM20.500 26h7L24 30z"/><path fill="var(--g)" d="M17.500 31.500q6.500 3 13 0-1 6-6.500 6t-6.500-6z"/><path fill="#fff" d="m19.500 32.200 2 3 1-2.500zM28.500 32.200l-2 3-1-2.500z"/></g>`,
    wol: `<g class="m-how"><path fill="var(--f)" d="M6 1c6 3 9 6 11 10h14C33 7 36 4 42 1c1 8 1 14-1 19l5 8-9 4-7 13-6 3-6-3-7-13-9-4 5-8C5 15 5 9 6 1z"/><path fill="var(--g)" d="m12 20 9 4-1.500 3-6-1.500zM36 20l-9 4 1.500 3 6-1.500zM20 38h8l-4 5z"/><path fill="var(--h)" d="M9.500 7c3 2 4.500 4 5 6.500-2 .8-3.500 2-4.300 3.500zM38.500 7c-3 2-4.500 4-5 6.500 2 .8 3.500 2 4.300 3.500z"/></g>`,
    bul: `<g class="m-chg"><path fill="var(--h)" d="M11 17C3 16-1 9 1 2c3 5 7 7 13 8zM37 17c8-1 12-8 10-15-3 5-7 7-13 8z"/><path fill="var(--f)" d="M12 10c8-3 16-3 24 0l8 7-8 4c0 8-3 14-5 18-1 4-4 7-7 7s-6-3-7-7c-2-4-5-10-5-18l-8-4z"/><path fill="var(--g)" d="m14 20 7 3-1.500 2.500-5-1.300zM34 20l-7 3 1.500 2.500 5-1.300zM19.500 37a1.800 1.800 0 1 0 3 0zM25.500 37a1.800 1.800 0 1 0 3 0z"/><path fill="none" stroke="#ffd34d" stroke-width="2" d="M20 41c0 5 8 5 8 0"/></g>`,
    cro: `<g class="m-drp"><path fill="#ffcf3f" d="M3 14l10 9L24 5l11 18 10-9-4 25H7z"/><path fill="#e8a91c" d="M7 36h34v7H7z"/><circle cx="3.500" cy="12" r="3" fill="#ffcf3f"/><circle cx="24" cy="4" r="3.500" fill="#ffcf3f"/><circle cx="44.500" cy="12" r="3" fill="#ffcf3f"/><circle cx="24" cy="39.500" r="2.300" fill="#d3203a"/><circle cx="14" cy="39.500" r="1.800" fill="#2b63d9"/><circle cx="34" cy="39.500" r="1.800" fill="#2b63d9"/></g>`,
    shp: `<g class="m-sail"><path stroke="var(--f)" stroke-width="2.200" d="M24 2v34M12 10v25M36 11v24"/><path fill="var(--f)" d="M14 11c6 4 6 13 0 18 4 .8 6 .8 9 0V11c-3-1-6-1-9 0zM26 7c9 5 9 16 0 22 5 1 9 1 13-.5 4-7 2-16-4-20.500-3-1.500-6-1.800-9-1zM10 13C4 18 3 25 4 30c2 .3 4 0 6-1zM24 0l9 2.500L24 5z"/><path fill="var(--h)" d="M1 32h46l-7 12H9z"/></g><path class="m-wav" fill="none" stroke="var(--f)" stroke-width="2.600" stroke-linecap="round" d="M-8 45q4-4 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0"/>`,
    paw: `<g class="m-stp"><path fill="var(--f)" d="M24 22c8 0 14 7 14 14 0 6-5 8-9 7-3-1-7-1-10 0-4 1-9-1-9-7 0-7 6-14 14-14z"/><ellipse cx="6.500" cy="21" rx="5" ry="7" fill="var(--f)" transform="rotate(-24 6.500 21)"/><ellipse cx="17" cy="11" rx="5.200" ry="7.600" fill="var(--f)" transform="rotate(-8 17 11)"/><ellipse cx="31" cy="11" rx="5.200" ry="7.600" fill="var(--f)" transform="rotate(8 31 11)"/><ellipse cx="41.500" cy="21" rx="5" ry="7" fill="var(--f)" transform="rotate(24 41.500 21)"/></g>`,
    ele: `<path fill="var(--f)" d="M4 22C5 12 14 8 23 9c4-5 13-5 17 0 3 4 4 9 4 15 0 5 1 8 3 9-3 3-8 1-8-7l-.500-4c-1 4-3 7-7 8v16h-7V35c-3 1-6 1-9 0v11H8V34c-3-3-4.400-7-4-12z"/><path class="m-ear" fill="var(--h)" d="M26 12c6-1 9 3 8 9-1 5-5 7-9 5-4-3-4-12 1-14z"/><path fill="none" stroke="var(--f)" stroke-width="2.200" stroke-linecap="round" d="M5 22c-4 2-4 6-3 9"/><circle cx="38.500" cy="14.500" r="1.500" fill="var(--g)"/><path fill="#fff" d="M39 24c1 4 3 6 6 6-1-2-2-4-2.500-6.500z"/>`,
    ros: `<g class="m-rot"><g fill="var(--f)"><circle cx="24" cy="11.500" r="10"/><circle cx="36.400" cy="20.500" r="10"/><circle cx="31.700" cy="35" r="10"/><circle cx="16.300" cy="35" r="10"/><circle cx="11.600" cy="20.500" r="10"/></g><path fill="none" stroke="var(--g)" stroke-width="1.500" d="M24 24 18 12M24 24l7-11.500M24 24l13 1.500M24 24l6 12M24 24l-7 11.500M24 24l-13 .5" opacity=".55"/><circle cx="24" cy="24" r="6.500" fill="#ffcf3f"/></g>`,
    wng: `<path class="m-wl" fill="var(--f)" d="M47 40C30 42 14 34 8 18 5 11 4 5 4 1c8 1 15 4 21 9-4-1-7-1-9 0 7 2 13 6 17 11-3-1-6-1-8-.3 7 3 12 7 15 12-3-1-5-1-7 0 6 1 11 4 14 7.300z"/>`,
    swt: `<g class="m-bou"><path fill="var(--f)" d="M14 16 2 9l2 15-2 15 12-7zM34 16l12-7-2 15 2 15-12-7z"/><rect x="11" y="11" width="26" height="26" rx="8" fill="var(--h)"/><path fill="none" stroke="var(--f)" stroke-width="3" d="M16 12c6 7 6 17 0 24M25 11c6 8 6 18 0 26"/></g>`,
    snk: `<path class="m-snk" fill="none" stroke="var(--f)" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round" d="M4 42h22c10 0 10-12 0-12H16C6 30 6 18 16 18h14"/><path fill="var(--f)" d="M28 12c8-2 16 1 18 7-3 5-11 7-18 4z"/><circle cx="37" cy="16" r="1.700" fill="var(--g)"/><path class="m-tng" stroke="#ff4a4a" stroke-width="1.800" fill="none" d="M45 20l6 2M51 22l3-2M51 22l3 2"/>`,
    vol: `<g class="m-erp"><path fill="#ffb02e" d="M24 0c2 6 6 8 5 14H19c-1-5 3-7 5-14z"/><circle cx="12" cy="8" r="2.600" fill="#ffb02e"/><circle cx="36" cy="7" r="2.600" fill="#ffb02e"/><circle cx="33" cy="1" r="1.800" fill="#ffb02e"/></g><path fill="var(--f)" d="M17 14h14l17 32H0z"/><path fill="#ff5a2a" d="M17 14h14l3 6c-2 0-2 6-4 6s-1-4-3-4-1 11-4 11-1-9-3-9-2 3-4 3-1-5-2-7z"/>`,
    clv: `<g class="m-rot"><g fill="var(--f)"><path d="M24 24C14 24 8 18 12 11c3-5 10-3 12 3 2-6 9-8 12-3 4 7-2 13-12 13z"/><path d="M24 24c0-10 6-16 13-12 5 3 3 10-3 12 6 2 8 9 3 12-7 4-13-2-13-12z"/><path d="M24 24c0 10-6 16-13 12-5-3-3-10 3-12-6-2-8-9-3-12 7-4 13 2 13 12z"/></g></g><path fill="none" stroke="var(--f)" stroke-width="2.600" stroke-linecap="round" d="M24 25c0 9 3 15 8 20"/>`,
    twr: `<g class="m-gro"><path fill="var(--f)" d="M23 0h2l1 9 2 13h-8l2-13zM18 23h12l1 4H17zM18 28h12c1 7 4 12 9 18h-9c-1-5-3-7-6-7s-5 2-6 7H9c5-6 8-11 9-18z"/></g>`,
    lil: `<g class="m-gro"><path fill="var(--f)" d="M24 0c6 7 7 14 4 22h-8c-3-8-2-15 4-22zM17 25C15 15 8 11 2 15c-4 4-1 11 5 10-2-5 3-7 5 0zM31 25c2-10 9-14 15-10 4 4 1 11-5 10 2-5-3-7-5 0zM12 25h24v5H12zM20 31h8c0 6 2 10 6 13-4 0-7-1-10-4-3 3-6 4-10 4 4-3 6-7 6-13z"/></g>`,
    ham: `<g class="m-hl"><path stroke="var(--h)" stroke-width="4" stroke-linecap="round" d="M12 44 33 13"/><path fill="var(--f)" d="m22 6 6-5 16 11-4 7z"/></g><g class="m-hr"><path stroke="var(--h)" stroke-width="4" stroke-linecap="round" d="M36 44 15 13"/><path fill="var(--f)" d="m26 6-6-5L4 12l4 7z"/></g>`,
    cup: `<path fill="#fff" d="M14 3h20v11c0 8-4 13-8 14.500V37h7v6H15v-6h7v-8.500C18 27 14 22 14 14z"/><path fill="none" stroke="#fff" stroke-width="3" d="M14 7H6c0 8 3 12 9 13M34 7h8c0 8-3 12-9 13"/>`,
    mon: `<circle cx="24" cy="24" r="21" fill="var(--f)"/><g fill="var(--h)" opacity=".45"><circle cx="16" cy="16" r="5.500"/><circle cx="31" cy="21" r="4"/><circle cx="21" cy="32" r="6"/><circle cx="35" cy="34" r="3"/><circle cx="28" cy="9" r="2.200"/></g>`,
    str: `<path class="m-rot" fill="var(--f)" d="m24 1 7 15.500 17 1.800-12.700 11.400L39 46.500 24 37.900 9 46.500l3.700-16.800L0 18.300l17-1.800z"/>`,
    bal: `<g class="m-rol"><circle cx="24" cy="26" r="20" fill="#fff" stroke="#15181c" stroke-width="1.500"/><path fill="#15181c" d="m24 18 7.600 5.500-2.900 9h-9.400l-2.900-9zM22 6.100h4l4 3.400-6 4.300-6-4.300zM43.600 21.500l.4 4-2 4.800-5.900-4.200 2.300-7zM4.400 21.500l-.4 4 2 4.800 5.900-4.200-2.300-7zM37 41.100l-3.400 2.400-5.200.4-.100-7.200 7.400-.1zM11 41.100l3.400 2.400 5.200.4.100-7.200-7.400-.1z"/></g>`,
  },
  // клуб: [значок, фон, сцена, цвета?]. Кого нет, у того мяч влетает в сетку
  K: {
    'Manchester United': ['dev', 'fire', 2, '#c8102e', '#ffe14d', '#fff'],
    Arsenal: ['can', 'shot', 1, '#db0007', '#fff', '#fff'],
    Brighton: ['gul', 'sky', 3, '#0057b8', '#fff', '#ffcd00'],
    'Crystal Palace': ['eag', 'sky', 1, '#1b458f', '#fff', '#e8344a'],
    'West Ham United': ['ham', 'bub', 1, '#7a263a', '#f3d459', '#8fd3f2'],
    Chelsea: ['lio', 'flag', 1, '#034694', '#fff', '#ffc845'],
    'Aston Villa': ['lio', 'rays', 1, '#670e36', '#ffd25c', '#95bfe5'],
    Liverpool: ['bir', 'fire', 2, '#c8102e', '#fff', '#f6eb61'],
    'Manchester City': ['mon', 'nig', 4, '#4a9ad4', '#e9f5ff', '#5b93c4'],
    'Tottenham Hotspur': ['coc', 'rays', 1, '#132257', '#fff', '#9fb4e8'],
    'Newcastle United': ['bir', 'strp', 2, '#17181a', '#fff', '#8f98a3'],
    Everton: ['swt', 'rays', 4, '#003399', '#fff', '#ffcf3f'],
    Bournemouth: ['che', 'strp', 4, '#c3121f', '#17181a', '#17181a'],
    Brentford: ['bee', 'hex', 1, '#e30613', '#fff', '#ffc72c'],
    Sunderland: ['cat', 'strp', 1, '#e03a3e', '#17181a', '#fff'],
    'Nottingham Forest': ['tre', 'rays', 1, '#dd0000', '#fff', '#ffd9d9'],
    'Leeds United': ['ros', 'rays', 4, '#1d428a', '#fff', '#ffcd00'],
    'Coventry City': ['ele', 'sky', 1, '#3f9fdc', '#fff', '#1c5f93'],
    'Hull City': ['paw', 'claw', 1, '#f0900c', '#17181a', '#17181a'],
    'Ipswich Town': ['bal', 'net', 4, '#2147a8', '#fff', '#e2303d'],
    Fulham: ['bal', 'net', 4, '#17181a', '#fff', '#d21f32'],
    Burnley: ['bee', 'hex', 1, '#6c1d45', '#fff', '#99d6ea'],
    Wolverhampton: ['wol', 'claw', 1, '#f2a71b', '#17181a', '#8a5a00'],
    Southampton: ['wng', 'strp', 2, '#d71920', '#fff', '#fff'],
    'Norwich City': ['bir', 'sky', 2, '#00853f', '#fff200', '#ffe300'],
    Watford: ['bee', 'hex', 1, '#c8102e', '#fff', '#fbee23'],
    'Swansea City': ['bir', 'wave', 2, '#22252a', '#fff', '#c9d3dc'],
    Millwall: ['lio', 'rays', 1, '#001d5e', '#fff', '#8fb0ea'],
    'Derby County': ['ele', 'strp', 1, '#22252a', '#fff', '#9aa4ae'],
    'Sheffield United': ['ham', 'strp', 1, '#d21f32', '#fff', '#17181a'],
    Middlesbrough: ['lio', 'rays', 1, '#d21f32', '#fff', '#ffb9c0'],
    'Bristol City': ['bir', 'rays', 2, '#d21f32', '#fff', '#ffb9c0'],
    'Cardiff City': ['bir', 'sky', 2, '#0059b3', '#fff', '#9fd0ff'],
    Wrexham: ['dev', 'fire', 1, '#c8102e', '#fff', '#ffd34d'],
    Portsmouth: ['shp', 'wave', 1, '#0b3fa0', '#fff', '#ffcf3f'],
    'Real Madrid': ['cro', 'rays', 4, '#23306b', '#fff', '#ffcf3f'],
    Barcelona: ['bal', 'strp', 4, '#a3143f', '#ffcf3f', '#1d4aa8'],
    'Real Sociedad': ['cro', 'strp', 1, '#1a5fb8', '#fff', '#fff'],
    'Real Betis': ['cro', 'strp', 1, '#0b8a4a', '#fff', '#fff'],
    'Athletic Club': ['lio', 'strp', 1, '#d21f32', '#fff', '#ffd34d'],
    Valencia: ['gul', 'rays', 2, '#22252a', '#fff', '#ff8a1f'],
    Villarreal: ['shp', 'wave', 1, '#e8b900', '#14337a', '#14337a'],
    Milan: ['dev', 'fire', 2, '#b3101f', '#17181a', '#fff'],
    Inter: ['snk', 'strp', 2, '#0d2f8f', '#fff', '#ffcf3f'],
    Juventus: ['bal', 'strp', 4, '#22252a', '#fff', '#fff'],
    Roma: ['wol', 'rays', 1, '#8e1f2f', '#f5b83d', '#ffdf8a'],
    Lazio: ['eag', 'sky', 1, '#4b9fdb', '#fff', '#f4f8fc'],
    Napoli: ['vol', 'rays', 2, '#1288d6', '#0b3d70', '#fff'],
    Torino: ['bul', 'claw', 1, '#7c1d2c', '#fff', '#f1d9a0'],
    Fiorentina: ['lil', 'rays', 1, '#592c90', '#fff', '#e03a3e'],
    Venezia: ['lio', 'wave', 1, '#12312a', '#ffc15c', '#ff8a2a'],
    Genoa: ['shp', 'wave', 1, '#a31325', '#fff', '#152c55'],
    'Bayern München': ['bal', 'loz', 4, '#d30b2c', '#fff', '#fff'],
    'Borussia Dortmund': ['bee', 'hex', 1, '#17181a', '#f5d800', '#f5d800'],
    'RB Leipzig': ['bul', 'claw', 2, '#d9103f', '#fff', '#ffd34d'],
    Salzburg: ['bul', 'claw', 2, '#d9103f', '#fff', '#ffd34d'],
    'New York Red Bulls': ['bul', 'claw', 2, '#d9103f', '#fff', '#ffd34d'],
    Bragantino: ['bul', 'claw', 2, '#22252a', '#fff', '#e0203d'],
    'Eintracht Frankfurt': ['eag', 'rays', 1, '#22252a', '#fff', '#e0203d'],
    'Bayer Leverkusen': ['lio', 'rays', 1, '#d21f32', '#fff', '#17181a'],
    Wolfsburg: ['wol', 'claw', 1, '#57ab27', '#fff', '#d9f2c8'],
    'Schalke 04': ['ham', 'rays', 1, '#0a4aa3', '#fff', '#a9cdf7'],
    Kaiserslautern: ['dev', 'fire', 2, '#c8102e', '#fff', '#ffd34d'],
    Hamburg: ['shp', 'wave', 1, '#0a4aa3', '#fff', '#17181a'],
    'Paris Saint-Germain': ['twr', 'strp', 2, '#0b2a5b', '#fff', '#d91a32'],
    Lyon: ['lio', 'strp', 1, '#1a4fa3', '#fff', '#e0303d'],
    Marseille: ['shp', 'wave', 1, '#2faee0', '#fff', '#0d5f86'],
    Lille: ['lil', 'rays', 1, '#d21f32', '#fff', '#152c55'],
    Porto: ['bal', 'fire', 4, '#0a4aa3', '#fff', '#ffcf3f'],
    Benfica: ['eag', 'rays', 1, '#d8101f', '#fff', '#ffd9dc'],
    'Sporting CP': ['lio', 'strp', 1, '#0a7a45', '#fff', '#ffcf3f'],
    Galatasaray: ['lio', 'fire', 1, '#a32035', '#fdb913', '#ffdf8a'],
    Fenerbahçe: ['bir', 'rays', 2, '#14296b', '#ffed00', '#fff'],
    Beşiktaş: ['eag', 'strp', 1, '#17181a', '#fff', '#c9d3dc'],
    Celtic: ['clv', 'strp', 4, '#0b8a4a', '#fff', '#fff'],
    Rangers: ['lio', 'rays', 1, '#1b458f', '#fff', '#e8344a'],
    'Al-Hilal': ['str', 'wave', 2, '#0f5cc0', '#fff', '#fff'],
    'Al-Ittihad': ['paw', 'claw', 1, '#f2c200', '#17181a', '#17181a'],
  },
  // страна: вид табло. У АПЛ, Лиги чемпионов, кубков и сборных свои
  L: {
    ESP: 'esp',
    ITA: 'sq',
    GER: 'stk',
    FRA: 'stk',
    NED: 'rnd',
    POR: 'rnd',
    TUR: 'cut',
    BEL: 'sl',
    KSA: 'cut',
    BRA: 'rnd',
    ARG: 'sq',
    USA: 'sl',
    MEX: 'tab',
  },
  skin(f) {
    const k = f.k;
    if (NTON) return 'nat';
    if (G.df) return 'drf';
    if (k === 'UCL') return 'ucl';
    if (EUR[k]) return 'eur stk';
    if (!compTh(k)) return 'fr';
    if (k === 'ENG1') return 'eng';
    if (!LG[k]) return 'cup';
    return 'lg ' + (TO.L[LG[k].c] || (LG[k].c === 'ENG' ? 'sq' : 'tab'));
  },
  html(f, k) {
    const t = compTh(f.k) || {},
      sk = this.skin(f),
      c = [C(f.h), C(f.a)],
      // клетка эмблемы: загруженная игроком, у Лиги чемпионов и Испании без неё простой значок
      em =
        compPic(f.k, 'tb-l') ||
        (/ucl|esp/.test(sk)
          ? `<span class="tb-l"><svg viewBox="0 0 48 48">${this.I[sk === 'ucl' ? 'cup' : 'bal']}</svg></span>`
          : ''),
      w = i => `<i class="k"></i>${badge(c[i], 'tb-e')}<b>${esc(c[i].ab)}</b>`;
    return `<div class="sb tbo tb-${sk}" id="tbo" style="--k0:${k[0].c};--k1:${k[1].c}${t.a ? `;--a:${t.a};--b:${t.b};--c:${t.c || t.b};--d:${t.d};--ia:${ink(t.a)};--ib:${ink(t.b)}` : ''};--i0:${ink(k[0].c)};--i1:${ink(k[1].c)}">${em}<span class="t" id="ck"></span><span class="n n0">${w(0)}</span><span class="s" id="sc"></span><span class="n n1">${w(1)}</span></div>`;
  },
  // счёт: две цифры, новая подпрыгивает
  sc(e, s) {
    const o = e.dataset.s;
    e.dataset.s = s.join();
    const q = o ? o.split(',') : s;
    e.innerHTML = `<i class="d0 ${+q[0] !== s[0] ? 'up' : ''}">${s[0]}</i><u>:</u><i class="d1 ${+q[1] !== s[1] ? 'up' : ''}">${s[1]}</i>`;
  },
  // ---------- гол ----------
  pal(c, k) {
    const g = k.c,
      o = [c.c2, c.c1, '#FFFFFF', '#14181C'].find(x => x && cdist(x, g) > 170) || ink(g);
    return ['bal', 'net', 4, g, o, o];
  },
  fx(n) {
    const r = (q, f) => Array.from({ length: q }, (_, i) => f(i)).join(''),
      h = (i, a) => (((i * 7919 + 13) % 101) / 101) * a;
    switch (n) {
      case 'fire':
        return `<div class="x-f">${r(16, i => `<i style="left:${i * 6.6 - 2}%;--s:${(0.7 + h(i, 0.7)).toFixed(2)};animation-delay:-${h(i + 3, 0.6).toFixed(2)}s"></i>`)}</div>`;
      case 'shot':
        return `<div class="x-s">${r(5, i => `<i style="--i:${i};--y:${(h(i, 1) - 0.5).toFixed(2)}"></i>`)}<u></u></div>`;
      case 'bub':
        return `<div class="x-b">${r(14, i => `<i style="left:${h(i, 100) | 0}%;--s:${(0.5 + h(i + 5, 1)).toFixed(2)};animation-delay:${h(i + 2, 1.2).toFixed(2)}s"></i>`)}</div>`;
      case 'sky':
        return `<div class="x-k">${r(3, i => `<svg viewBox="0 0 48 48" style="--i:${i}">${TO.I.gul}</svg>`)}</div>`;
      case 'wave':
        return `<div class="x-w"><i></i><i></i></div>`;
      case 'claw':
        return `<div class="x-c">${r(3, i => `<i style="--i:${i}"></i>`)}</div>`;
      default:
        return `<div class="x-${n}"></div>`;
    }
  },
  goal(i, f, k, e = $('#tbo')) {
    // Испания: без сценки, меняется только цифра
    if (!e || SET.spd > 2 || e.classList.contains('esp')) return;
    const c = C(i ? f.a : f.h),
      eu = !G.df && !NTON && EUR[f.k] && compTh(f.k),
      q = eu
        ? [0, 'beam', 1, eu.a, '#FFFFFF', eu.b]
        : (!G.df && !NTON && this.K[c.k0 || c.n]) || this.pal(c, k[i]),
      svg = fl => `<svg class="tb-i ${fl ? 'fl' : ''}" viewBox="-2 -2 52 50">${this.I[q[0]]}</svg>`,
      b = badge(c, 'tb-e');
    e.querySelector('.tb-g')?.remove();
    const wd = [...'ГОЛ!']
        .map(
          (x, n) =>
            `<b style="--i:${n}" class="${n === 1 && q[2] === 4 ? 'o' : ''}">${n === 1 && q[2] === 4 ? svg() : x}</b>`
        )
        .join(''),
      L = q[2] === 4 ? '' : q[2] === 3 ? '' : q[0] ? svg() : '';
    e.insertAdjacentHTML(
      'beforeend',
      `<div class="tb-g g-${q[0] || 'eu'} f-${q[1]}"><span class="tb-a"><b>${esc(c.ab)}</b></span>${b}<div class="tb-r">${this.fx(q[1])}${L}<span class="tb-w">${wd}</span>${q[2] === 2 ? svg(1) : ''}</div></div>`
    );
    const g = e.lastChild;
    const mid =
      f.k === 'ENG1' || (this.skin(f) + '').match(/cup|tab/)
        ? (e.offsetWidth + (e.querySelector('.tb-l')?.offsetWidth || 0)) / 2
        : 0;
    g.style.cssText = `${mid ? `--mid:${mid}px;` : ''}--g:${q[3]};--f:${q[4]};--h:${q[5]};--w:${ink(q[3])}`;
    clearTimeout(this.gt);
    this.gt = setTimeout(() => {
      g.remove();
      e.querySelectorAll('.up').forEach(x => {
        x.classList.remove('up');
        void x.offsetWidth;
        x.classList.add('up');
      });
    }, 2900);
  },
};
