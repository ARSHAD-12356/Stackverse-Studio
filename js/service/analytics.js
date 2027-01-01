import './index.js';
import { gsap, prefersReducedMotion as reduced } from '../gsap-setup.js';

// All chart marks, readouts and the exported CSV use these same sample rows.
const sample = [
  ['January', 480, 1350], ['February', 515, 1420], ['March', 605, 1510],
  ['April', 552, 1580], ['May', 658, 1540], ['June', 612, 1850],
  ['July', 670, 1760], ['August', 750, 1850], ['September', 695, 1710],
  ['October', 780, 1930], ['November', 800, 1875], ['December', 840, 2000],
].map(([month, orders, average]) => ({ month, orders, average, revenue: orders * average }));
const keys = ['revenue', 'orders', 'average'];
const format = (n, key) => (key === 'orders' ? '' : '₹') + n.toLocaleString('en-IN');
const board = document.querySelector('.da-board');
const find = selector => board.querySelector(selector);
const tabs = [...board.querySelectorAll('.da-metrics button')];
const line = find('.da-series');
const area = find('.da-fill');
const points = [];
let monthIndex = sample.length - 1;
let metric = 'revenue';

function describe(index) {
  monthIndex = index;
  const current = sample[index];
  const previous = sample[index - 1];
  const change = find('.da-change');
  points.forEach((point, i) => point.setAttribute('aria-pressed', String(index === i)));
  find('.da-date').textContent = current.month;
  find('.da-amount').textContent = format(current[metric], metric);
  change.classList.toggle('neutral', !previous);
  change.classList.toggle('negative', !!previous && current[metric] < previous[metric]);
  if (previous) {
    const diff = (current[metric] / previous[metric] - 1) * 100;
    change.textContent = (diff > 0 ? '+' : '') + diff.toFixed(1) + '% vs ' + previous.month.slice(0,3);
  } else change.textContent = 'First month';
  find('.da-note').textContent = current.month + ' had ' + current.orders + ' orders averaging ' +
    format(current.average, 'average') + ' each, for a total of ' + format(current.revenue, 'revenue') + ' in sales.';
}

function draw(key) {
  metric = key;
  const values = sample.map(row => row[key]);
  const unit = { revenue: 100000, orders: 100, average: 200 }[key];
  const floor = Math.floor((Math.min(...values) - .3 * unit) / unit) * unit;
  const step = Math.ceil((Math.max(...values) - floor + .2 * unit) / (4 * unit)) * unit;
  const axis = find('.da-axis');
  axis.replaceChildren();
  for (let i = 0; i <= 4; i++) {
    const label = document.createElement('span');
    label.style.top = i*25 + '%';
    const value = floor + (4 - i)*step;
    label.textContent = key === 'revenue' ? '₹' + value / unit + 'L' :
      key === 'average' ? '₹' + value / 1000 + 'k' : value.toString();
    axis.append(label);
  }
  const paths = values.map((v,i) => {
    const position = (v - floor) / (step * 4);
    points[i].style.setProperty('--value', position);
    points[i].setAttribute('aria-label', sample[i].month + ', ' + format(v,key));
    return (i ? 'L' : 'M') + (600*i/(values.length-1)) + ' ' + (200 - 200*position);
  });
  const d = paths.join(' ');
  const attr = (el, path) => {
    if (reduced || !el.hasAttribute('d')) el.setAttribute('d',path);
    else gsap.to(el, { attr: {d:path}, duration:.46, ease:'power3.out', overwrite:true });
  };
  attr(line,d);
  attr(area,d + ' L600 200 L0 200 Z');
  tabs.forEach((button,i) => button.setAttribute('aria-pressed', String(keys[i] === key)));
  describe(monthIndex);
}

sample.forEach((row,i) => {
  const button = document.createElement('button');
  button.type = 'button';
  const label = document.createElement('span');
  label.textContent = row.month.slice(0,3);
  button.append(label);
  button.addEventListener('click', () => describe(i));
  button.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse' && i !== monthIndex) describe(i);
  });
  button.addEventListener('keydown', e => {
    const target = { ArrowLeft: i-1, ArrowRight: i+1, Home: 0, End: sample.length-1 }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    const next = gsap.utils.clamp(0,sample.length-1,target);
    points[next].focus({preventScroll:true});
    describe(next);
  });
  find('.da-months').append(button);
  points.push(button);
});
tabs.forEach((tab,i) => tab.addEventListener('click', () => draw(keys[i])));
draw(metric);

document.querySelector('.da-export').addEventListener('click', () => {
  const rows = sample.map(row => [row.month,row.revenue,row.orders,row.average].join(','));
  const csv = ['Month,Revenue (INR),Orders,Average order value (INR)',...rows].join('\r\n');
  const file = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const anchor = document.createElement('a');
  anchor.href = file;
  anchor.download = 'stackverse-sample-sales.csv';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(file), 1000);
});

if (!reduced) {
  gsap.from('.da-tag', { opacity:0, y:34, scale:.82, delay:.66, duration:.84, ease:'back.out(1.4)' });
  gsap.to('.da-tag', { yPercent:-42, rotation:10, ease:'none',
    scrollTrigger:{ trigger:'.sp-hero', start:'top top', end:'bottom top', scrub:1 } });
  gsap.timeline({ scrollTrigger:{ trigger:board, start:'top 87%', once:true } })
    .from(board, { y:65, rotation:2, opacity:0, duration:.96, ease:'power3.out', clearProps:'transform,opacity' })
    .from(find('.da-plot'), { clipPath:'inset(-30% 100% -30% -20%)', duration:1.3,
      ease:'power2.inOut', clearProps:'clipPath' }, .22);

  const photos = document.querySelectorAll('.da-scenes figure');
  const media = gsap.matchMedia();
  media.add('(min-width:901px)', () => {
    photos.forEach((photo,i)=>{
      if (!i) return;
      const trigger = document.querySelectorAll('.da-stories article')[i];
      gsap.timeline({ scrollTrigger:{trigger,start:'top 78%',end:'top 34%',scrub:.5} })
        .fromTo(photo,{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0% 0 0)',ease:'none'},0)
        .fromTo(photo.querySelector('img'),{scale:1.15},{scale:1,ease:'none'},0);
    });
  });
  for (const article of document.querySelectorAll('.da-stories article')) {
    gsap.from(article.querySelectorAll('.da-overline,h3,p,.da-output'), {
      y:35, opacity:0, stagger:.095, duration:.8, ease:'power3.out',clearProps:'transform,opacity',
      scrollTrigger:{trigger:article, start:'top 83%',once:true},
    });
  }
}
