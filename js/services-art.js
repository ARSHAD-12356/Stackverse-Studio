// Vector artwork for the Services section. Each illustration is one SVG made of layers;
// a layer's data-depth sets how far services.js moves it with the pointer, and the inner
// group carries the idle float from css/services.css. Shadows and glows are gradients
// rather than blur filters, so the layers stay cheap to animate.

const layer = (depth, name, body) =>
  `<g class="svc-layer" data-depth="${depth}"><g class="svc-float svc-float--${name}">${body}</g></g>`;

const line = (x1, y1, x2, y2, width, color, opacity = 1) =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`;

const linear = (id, coords, stops) => {
  const [x1, y1, x2, y2] = coords;
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
};

const radial = (id, color, alpha) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${alpha}"/><stop offset=".55" stop-color="${color}" stop-opacity="${alpha * 0.45}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

const ellipse = (cx, cy, rx, ry, fill) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;

// A disc seen from above: side wall, top face, bright front rim.
const disc = (cx, cy, rx, ry, height, side, top) => `
  <path d="M${cx - rx} ${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy + height}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy + height}Z" fill="url(#${side})"/>
  ${ellipse(cx, cy, rx, ry, `url(#${top})`)}
  <path d="M${cx - rx} ${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}" fill="none" stroke="#fff" stroke-width="6" opacity=".9"/>`;

// Keyboard: a grid of keys mapped onto the laptop deck's perspective.
function keyboard() {
  const [tl, tr, br, bl] = [[300, 767], [900, 862], [738, 926], [188, 828]];
  const at = (u, v) => [0, 1].map((k) => {
    const top = tl[k] + (tr[k] - tl[k]) * u;
    const bottom = bl[k] + (br[k] - bl[k]) * u;
    return (top + (bottom - top) * v).toFixed(1);
  });
  const rows = [[14, 0], [13, 1], [13, 0], [12, 1]];
  let keys = '';
  rows.forEach(([count], r) => {
    for (let c = 0; c < count; c++) {
      const [u0, u1] = [(c + 0.07) / count, (c + 0.93) / count];
      const [v0, v1] = [(r + 0.08) / 5, (r + 0.88) / 5];
      keys += `M${at(u0, v0)}L${at(u1, v0)}L${at(u1, v1)}L${at(u0, v1)}Z`;
    }
  });
  // bottom row with the space bar
  [[0, 0.07], [0.08, 0.15], [0.16, 0.24], [0.25, 0.62], [0.63, 0.71], [0.72, 0.8], [0.81, 0.89], [0.9, 1]].forEach(([a, b]) => {
    keys += `M${at(a + 0.004, 0.82)}L${at(b - 0.004, 0.82)}L${at(b - 0.004, 0.98)}L${at(a + 0.004, 0.98)}Z`;
  });
  return `<path d="M${tl}L${tr}L${br}L${bl}Z" fill="#a79cc9"/><path d="${keys}" fill="url(#sa-keys)" stroke="#3a2f63" stroke-width="3" stroke-linejoin="round"/>`;
}

export const laptopArt = () => `
<svg class="svc-art" viewBox="0 0 1320 1410" fill="none" aria-hidden="true" focusable="false">
  <defs>
    ${radial('sa-glow', '#8b3dff', 0.62)}
    ${radial('sa-shade', '#4a1f9c', 0.62)}
    ${linear('sa-side', [0, 0, 1, 0], [[0, '#f4effb'], [0.35, '#d9c6f6'], [0.62, '#b48cf0'], [1, '#e6dafa']])}
    ${linear('sa-top', [0, 0, 1, 0.5], [[0, '#fbf8fe'], [0.5, '#e6d9f8'], [1, '#e9e0f8']])}
    ${linear('sa-bezel', [0, 0, 1, 1], [[0, '#574a83'], [0.3, '#2f2554'], [1, '#3b2c70']])}
    ${linear('sa-lid', [0, 0, 1, 1], [[0, '#b7a3e8'], [0.5, '#8f63e0'], [1, '#6b3bc9']])}
    ${linear('sa-screen', [0, 0, 1, 1], [[0, '#ffffff'], [0.55, '#faf6fe'], [1, '#e8dbfb']])}
    ${linear('sa-photo', [0, 0, 1, 1], [[0, '#dccbf8'], [1, '#bb96f0']])}
    ${linear('sa-mount', [0, 0, 0, 1], [[0, '#b48bf0'], [1, '#8b52dd']])}
    ${linear('sa-deck', [0, 0, 1, 0.6], [[0, '#d9d2ec'], [0.5, '#e9e4f6'], [1, '#cdbfe9']])}
    ${linear('sa-edge', [0, 0, 1, 0], [[0, '#a99bcf'], [0.6, '#8d7bbd'], [1, '#7a5fb8']])}
    ${linear('sa-keys', [0, 0, 1, 1], [[0, '#4d4279'], [1, '#2b2150']])}
    ${linear('sa-tile', [0, 0, 1, 1], [[0, '#ae7bf4'], [0.5, '#8a4be3'], [1, '#6a2dcb']])}
    ${linear('sa-tile-edge', [0, 0, 1, 1], [[0, '#c9a5fa'], [0.55, '#7a3bd6'], [1, '#5520ae']])}
    ${linear('sa-bar', [0, 0, 1, 0.3], [[0, '#c4a2f3'], [1, '#a677ea']])}
    ${linear('sa-pane', [0, 0, 1, 1], [[0, '#ffffff', 0.7], [1, '#d6bdf8', 0.35]])}
  </defs>

  ${ellipse(690, 1090, 640, 190, 'url(#sa-glow)')}
  ${layer(5, 'base', disc(585, 950, 540, 155, 62, 'sa-side', 'sa-top') + `
    <path d="M45 1012A540 155 0 0 0 1125 1012" stroke="#a25cff" stroke-width="5" opacity=".55"/>
    ${ellipse(500, 985, 420, 78, 'url(#sa-shade)')}
    ${ellipse(850, 985, 190, 52, 'url(#sa-shade)')}`)}

  ${layer(26, 'browser', `
    <path d="M740 45L1112 78Q1148 82 1148 118L1140 478Q1138 512 1104 510L742 474Q712 470 712 440L708 80Q708 44 740 45Z" fill="url(#sa-pane)"/>
    <path d="M740 45L1112 78Q1148 82 1148 118L1147 158L709 118L708 80Q708 44 740 45Z" fill="url(#sa-bar)"/>
    <path d="M740 45L1112 78Q1148 82 1148 118L1140 478Q1138 512 1104 510L742 474Q712 470 712 440L708 80Q708 44 740 45Z" stroke="#b58cf0" stroke-width="7"/>
    <path d="M744 52L1108 84Q1140 88 1140 120L1133 474Q1131 503 1102 501" stroke="#fff" stroke-width="3" opacity=".75"/>
    <circle cx="757" cy="88" r="13" fill="#fff"/><circle cx="796" cy="92" r="13" fill="#fff"/><circle cx="833" cy="96" r="13" fill="#fff"/>
    ${line(775, 174, 800, 176, 25, '#c3a5ee', 0.8)}${line(842, 182, 1068, 206, 18, '#c3a5ee', 0.8)}
    ${line(772, 215, 1056, 246, 15, '#cdb5f0', 0.6)}
    ${line(1000, 290, 1066, 297, 15, '#cdb5f0', 0.5)}`)}

  ${layer(12, 'laptop', `
    <path d="M46 884Q44 908 66 912L630 1014Q660 1020 690 1006L935 872V846Z" fill="url(#sa-edge)"/>
    <path d="M300 750L935 846Q900 876 690 984Q660 998 630 991L62 893Q40 887 58 875Z" fill="url(#sa-deck)"/>
    <path d="M62 893L630 991Q660 998 690 984L920 860" stroke="#fff" stroke-width="4" opacity=".85"/>
    ${keyboard()}
    <path d="M326 867L538 905L470 947L254 905Z" fill="#d5cbec" stroke="#b6a6db" stroke-width="3" stroke-linejoin="round"/>
    ${line(292, 934, 400, 953, 10, '#f3eefc')}
    <path d="M410 210L970 268Q1012 274 1008 314L950 850L340 754Q308 750 312 717L372 247Q378 207 410 210Z" fill="url(#sa-lid)"/>
    <path d="M400 208L957 266Q999 272 995 312L933 848L330 752Q298 748 302 715L362 245Q368 205 400 208Z" fill="url(#sa-bezel)"/>
    <path d="M303 712L362 245Q368 205 400 208L957 266" stroke="#9c8bd0" stroke-width="4" opacity=".8"/>
    <path d="M410 249L935 312Q960 316 957 342L906 788Q903 812 880 808L345 722Q322 718 325 695L380 272Q384 247 410 249Z" fill="url(#sa-screen)"/>
    <circle cx="430" cy="294" r="12" fill="#b58be8"/>${line(458, 297, 514, 302, 16, '#cdb3f1')}
    ${line(430, 312, 900, 361, 7, '#dccdf3')}
    <path d="M440 350L665 378Q682 380 680 398L660 545Q657 562 640 559L425 530Q408 527 411 510L424 365Q427 349 440 350Z" fill="url(#sa-photo)" stroke="#b48bea" stroke-width="3"/>
    <path d="M418 522L495 438Q504 428 513 440L542 482L575 444Q586 432 596 446L642 540Q646 558 630 556L426 529Q414 527 418 522Z" fill="url(#sa-mount)"/>
    ${line(728, 413, 866, 431, 21, '#c2a3ec')}${line(720, 465, 858, 484, 21, '#c2a3ec')}${line(714, 517, 842, 536, 21, '#d2bbf2')}
    ${line(412, 575, 648, 610, 18, '#c2a3ec')}${line(408, 617, 594, 648, 18, '#c2a3ec')}${line(402, 657, 532, 679, 18, '#cdb3f0')}
    <path d="M800 614L846 621L838 700L790 693Z" fill="#e2d3f8"/>
    <path d="M706 600L780 610Q790 612 789 622L780 692L702 681Q692 679 694 668L698 608Q699 599 706 600Z" fill="url(#sa-mount)"/>
    <path d="M410 249L760 291L470 742L345 722Q322 718 325 695L380 272Q384 247 410 249Z" fill="#fff" opacity=".16"/>`)}

  ${layer(40, 'tile', `
    <path d="M792 740L965 762Q997 767 993 799L977 947Q973 977 944 975L771 945Q741 939 744 909L757 769Q761 737 792 740Z" fill="url(#sa-tile-edge)"/>
    <path d="M782 733L952 755Q984 760 981 792L965 936Q961 966 932 963L762 935Q732 929 735 899L748 762Q752 730 782 733Z" fill="url(#sa-tile)"/>
    <path d="M738 880L748 762Q752 732 782 735L952 757Q975 760 979 780" stroke="#dcc3ff" stroke-width="5" opacity=".85"/>
    <g stroke="#4c1a9e" stroke-width="19" stroke-linecap="round" stroke-linejoin="round" opacity=".45" transform="translate(5 8)"><path d="M821 817L789 851L814 882"/><path d="M869 808L833 890"/><path d="M890 829L914 859L880 882"/></g>
    <g stroke="#f3eaff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><path d="M821 817L789 851L814 882"/><path d="M869 808L833 890"/><path d="M890 829L914 859L880 882"/></g>`)}
</svg>`;

// Isometric-looking bar: front face, side face, top face.
const bar = (x0, x1, x2, yTop, yBottom) => `
  <g stroke-width="8" stroke-linejoin="round">
    <path d="M${x0} ${yTop}L${x1} ${yTop + 8}V${yBottom + 10}L${x0} ${yBottom}Z" fill="url(#sm-front)" stroke="url(#sm-front)"/>
    <path d="M${x1} ${yTop + 8}L${x2} ${yTop - 6}V${yBottom - 5}L${x1} ${yBottom + 10}Z" fill="url(#sm-barside)" stroke="url(#sm-barside)"/>
    <path d="M${x0} ${yTop}L${x0 + 38} ${yTop - 14}L${x2} ${yTop - 6}L${x1} ${yTop + 8}Z" fill="#9a66ea" stroke="#9a66ea"/>
  </g>
  <path d="M${x0} ${yBottom - 6}V${yTop}L${x1} ${yTop + 8}V${yBottom}" stroke="#c39bfb" stroke-width="3" opacity=".7"/>`;

const ring = (scale, fill) => ellipse(302, 784, 137 * scale, 162 * scale, fill);

export const marketingArt = () => `
<svg class="svc-art" viewBox="0 0 1260 1410" fill="none" aria-hidden="true" focusable="false">
  <defs>
    ${radial('sm-glow', '#8b3dff', 0.5)}
    ${radial('sm-shade', '#4a1f9c', 0.6)}
    ${linear('sm-wall', [0, 0, 0, 1], [[0, '#c4a4ef', 0.9], [0.4, '#cdb2f2', 0.62], [0.95, '#eadffa', 0]])}
    ${linear('sm-wall-light', [0, 0, 1, 0], [[0, '#fbf7fd', 0.92], [0.32, '#f6effc', 0.35], [0.6, '#ffffff', 0]])}
    ${linear('sm-fade-fill', [0, 0, 0, 1], [[0, '#fff'], [0.35, '#fff'], [0.95, '#000']])}
    ${linear('sm-top', [0, 0, 1, 0.3], [[0, '#fdfbff'], [0.45, '#e3d4f8'], [1, '#d3baf5']])}
    ${linear('sm-side2', [0, 0, 1, 0], [[0, '#d3b8f8'], [0.45, '#c9a6f8'], [1, '#ecdffb']])}
    ${linear('sm-top2', [0, 0, 1, 0.4], [[0, '#eee4fb'], [0.5, '#dccaf7'], [1, '#f1e9fc']])}
    ${linear('sm-front', [0, 0, 1, 1], [[0, '#9660ea'], [0.5, '#7c40da'], [1, '#6a30c8']])}
    ${linear('sm-barside', [0, 0, 0, 1], [[0, '#7440d2'], [1, '#5422ac']])}
    ${linear('sm-arrow', [0, 1, 1, 0], [[0, '#a66cf3'], [0.5, '#8a48e8'], [1, '#6f33d0']])}
    ${linear('sm-arrow-edge', [0, 1, 1, 0], [[0, '#7c3fd8'], [1, '#4d1ca4']])}
    ${linear('sm-pane', [0, 0, 1, 1], [[0, '#ffffff', 0.75], [1, '#e2d0fa', 0.4]])}
    ${linear('sm-donut', [0, 0, 1, 1], [[0, '#b387f1'], [1, '#8f5be0']])}
    ${linear('sm-ring', [0, 0, 1, 1], [[0, '#a877f0'], [1, '#6f35cd']])}
    ${linear('sm-rim', [0, 0, 1, 1], [[0, '#9a63ea'], [0.6, '#6a30c8'], [1, '#481a9c']])}
    ${linear('sm-dart', [0, 1, 1, 0], [[0, '#5a24b4'], [1, '#a26df0']])}
  </defs>

  <mask id="sm-fade"><rect x="0" y="880" width="1260" height="360" fill="url(#sm-fade-fill)"/></mask>

  ${layer(4, 'base', `
    <path d="M50 905A540 115 0 0 0 1130 905V1235H50Z" fill="url(#sm-wall)"/>
    <path d="M50 905A540 115 0 0 0 1130 905V1235H50Z" fill="url(#sm-wall-light)" mask="url(#sm-fade)"/>
    ${ellipse(590, 905, 540, 115, 'url(#sm-top)')}
    <path d="M50 905A540 115 0 0 0 1000 980" stroke="#fff" stroke-width="6" opacity=".9"/>
    ${ellipse(800, 925, 400, 90, 'url(#sm-glow)')}`)}
  ${layer(8, 'base2', disc(780, 777, 345, 80, 65, 'sm-side2', 'sm-top2') + `
    <path d="M435 842A345 80 0 0 0 1125 842" stroke="#a45cff" stroke-width="5" opacity=".6"/>
    ${ellipse(620, 775, 120, 28, 'url(#sm-shade)')}${ellipse(795, 787, 130, 30, 'url(#sm-shade)')}${ellipse(970, 798, 130, 28, 'url(#sm-shade)')}`)}

  ${layer(30, 'panel', `
    <path d="M288 74L752 70Q787 70 787 105L781 370Q779 404 744 405L290 417Q256 418 254 384L252 110Q252 75 288 74Z" fill="url(#sm-pane)" stroke="#c7a9f2" stroke-width="6"/>
    <path d="M262 380L260 112Q260 83 290 82L750 78Q779 78 779 107" stroke="#fff" stroke-width="4" opacity=".9"/>
    <circle cx="427" cy="253" r="80" stroke="#6d3ac0" stroke-width="51" opacity=".16"/>
    <circle cx="424" cy="248" r="79" stroke="url(#sm-donut)" stroke-width="50"/>
    <path d="M424 143V195M503 246H529M320 246H345M424 301V354M386 290L357 330M463 288L494 327" stroke="#efe5fd" stroke-width="5"/>
    <circle cx="424" cy="248" r="104" stroke="#d9c0fb" stroke-width="3"/><circle cx="424" cy="248" r="54" stroke="#7d47d2" stroke-width="3" opacity=".5"/>
    ${line(574, 165, 704, 161, 18, '#cdb5f1', 0.85)}${line(574, 216, 706, 214, 18, '#cdb5f1', 0.85)}
    ${line(574, 265, 685, 264, 15, '#cdb5f1', 0.85)}${line(574, 304, 643, 302, 15, '#cdb5f1', 0.85)}`)}

  ${layer(14, 'bars', bar(540, 632, 672, 553, 748) + bar(713, 812, 845, 471, 762) + bar(890, 990, 1025, 371, 776))}

  ${layer(44, 'arrow', `
    <path transform="translate(5 11)" d="M368 492C560 470 760 380 900 225L862 203Q848 192 866 184L998 130Q1016 124 1015 142L998 280Q992 294 976 286L944 258C800 440 600 500 372 524Q350 522 352 505Q356 494 368 492Z" fill="url(#sm-arrow-edge)"/>
    <path d="M368 492C560 470 760 380 900 225L862 203Q848 192 866 184L998 130Q1016 124 1015 142L998 280Q992 294 976 286L944 258C800 440 600 500 372 524Q350 522 352 505Q356 494 368 492Z" fill="url(#sm-arrow)"/>
    <path d="M362 494C560 470 760 382 900 225L862 203Q850 193 866 184L998 130" stroke="#d2b0ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`)}

  ${ellipse(310, 945, 150, 34, 'url(#sm-shade)')}
  ${layer(22, 'target', `
    <path d="M302 622L338 624A137 162 0 0 1 338 948L302 946Z" fill="url(#sm-rim)"/>
    ${ellipse(338, 786, 137, 162, 'url(#sm-rim)')}
    ${ring(1, 'url(#sm-ring)')}${ring(0.88, '#fbf8ff')}${ring(0.65, 'url(#sm-ring)')}${ring(0.43, '#fbf8ff')}${ring(0.22, 'url(#sm-rim)')}
    <path d="M165 784A137 162 0 0 1 302 622" stroke="#d2b0ff" stroke-width="5" opacity=".9"/>
    <path d="M300 772L426 690L440 706L306 784Q292 786 300 772Z" fill="url(#sm-dart)"/>
    <path d="M414 696L468 634Q483 620 487 638L485 662Q508 657 509 678Q506 701 480 707L432 709Z" fill="url(#sm-dart)" stroke="#8650de" stroke-width="4" stroke-linejoin="round"/>
    <path d="M430 700L484 663" stroke="#d2b0ff" stroke-width="4" stroke-linecap="round"/>`)}
</svg>`;

const codeGlyph = `
<svg viewBox="0 0 106 106" fill="none" aria-hidden="true" focusable="false">
  <g stroke="#40128f" stroke-width="7" stroke-linecap="square" stroke-linejoin="round" opacity=".45" transform="translate(1.5 3)"><path d="M36 38L24 50L36 62"/><path d="M57 31L45 68"/><path d="M66 38L78 50L64 62"/></g>
  <g stroke="#f1e7ff" stroke-width="6.5" stroke-linecap="square" stroke-linejoin="round"><path d="M36 38L24 50L36 62"/><path d="M57 31L45 68"/><path d="M66 38L78 50L64 62"/></g>
</svg>`;

const megaphoneGlyph = `
<svg viewBox="0 0 106 106" fill="none" aria-hidden="true" focusable="false">
  <defs>${linear('sg-horn', [0, 0, 0, 1], [[0, '#ffffff'], [0.6, '#e9dcfd'], [1, '#c5a5f3']])}</defs>
  <g opacity=".35" transform="translate(2 4)" fill="#40128f"><path d="M26 42L46 40L68 24Q80 46 72 70L48 60L27 60Q17 51 26 42Z"/><path d="M34 60L46 60L47 74Q41 79 36 74Z"/></g>
  <path d="M33 57L45 57L47 73Q41 79 36 74Z" fill="#d8c1f8"/>
  <path d="M80 42Q87 47 81 55" stroke="#d8c1f8" stroke-width="5" stroke-linecap="round"/>
  <path d="M43 38Q58 36 70 23L73 72Q60 60 44 59Z" fill="url(#sg-horn)"/>
  <rect x="20" y="38" width="25" height="21" rx="9" fill="url(#sg-horn)"/>
  <path d="M40 38.5V59" stroke="#8a55dc" stroke-width="2.5"/>
  <ellipse cx="72" cy="47.5" rx="9" ry="25" fill="#f8f2ff" transform="rotate(-3 72 47.5)"/>
  <ellipse cx="73" cy="47.5" rx="6" ry="19.5" fill="#6a30c8" transform="rotate(-3 73 47.5)"/>
  <ellipse cx="71" cy="47.5" rx="3.5" ry="8" fill="#b98cf5"/>
</svg>`;

export const checkIcon = `<svg class="svc-check" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12"/><path d="M7 12.4L10.6 16L17 8.8" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export const arrowIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 12H21M13.5 4.5L21 12L13.5 19.5"/></svg>`;

// Background ribbon, drawn in the reference's 1731 x 909 frame.
export const ribbonArt = () => `
<svg class="svc-ribbon" viewBox="0 0 1731 909" preserveAspectRatio="xMidYMin slice" fill="none" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="sr-main" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1800" y2="0"><stop offset="0" stop-color="#ece2fa" stop-opacity=".5"/><stop offset=".3" stop-color="#d6c2f4"/><stop offset=".48" stop-color="#b79de0"/><stop offset=".68" stop-color="#b595e6"/><stop offset=".84" stop-color="#d9c5f6"/><stop offset="1" stop-color="#f3eafd"/></linearGradient>
    <linearGradient id="sr-inner" gradientUnits="userSpaceOnUse" x1="1580" y1="130" x2="1560" y2="420"><stop offset="0" stop-color="#e4d8f3" stop-opacity=".75"/><stop offset="1" stop-color="#f6f0fb" stop-opacity="0"/></linearGradient>
  </defs>
  <g class="svc-ribbon__move">
    <path d="M1280 283C1390 180 1480 130 1580 130C1660 130 1720 170 1800 240V460H1120Z" fill="url(#sr-inner)"/>
    <path d="M-60 590C200 500 520 660 841 512C940 462 1010 372 1100 290C1230 165 1340 60 1490 59C1610 58 1700 110 1800 180V250C1720 170 1660 130 1580 130C1480 130 1390 180 1280 283C1150 400 1040 520 886 590C600 720 260 560 -60 690Z" fill="url(#sr-main)"/>
    <path d="M1800 250C1720 170 1660 130 1580 130C1480 130 1390 180 1280 283C1150 400 1040 520 886 590C600 720 260 560 -60 690" stroke="#fff" stroke-width="4" opacity=".9"/>
    <path d="M1100 290C1230 165 1340 60 1490 59C1610 58 1700 110 1800 180" stroke="#f3e9ff" stroke-width="2" opacity=".8"/>
  </g>
</svg>`;

// Looked up by the "art" / "icon" keys in content.json.
export const illustrations = { laptop: laptopArt, marketing: marketingArt };
export const glyphs = { code: codeGlyph, megaphone: megaphoneGlyph };
