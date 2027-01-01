import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import metaIcon from '../../node_modules/simple-icons/icons/meta.svg?raw';
import googleadsIcon from '../../node_modules/simple-icons/icons/googleads.svg?raw';
import instagramIcon from '../../node_modules/simple-icons/icons/instagram.svg?raw';
import youtubeIcon from '../../node_modules/simple-icons/icons/youtube.svg?raw';
import n8nIcon from '../../node_modules/simple-icons/icons/n8n.svg?raw';
import zapierIcon from '../../node_modules/simple-icons/icons/zapier.svg?raw';
import googlesheetsIcon from '../../node_modules/simple-icons/icons/googlesheets.svg?raw';
import hubspotIcon from '../../node_modules/simple-icons/icons/hubspot.svg?raw';

const BRAND_ICONS = {
  meta: metaIcon,
  googleads: googleadsIcon,
  instagram: instagramIcon,
  youtube: youtubeIcon,
  n8n: n8nIcon,
  zapier: zapierIcon,
  googlesheets: googlesheetsIcon,
  hubspot: hubspotIcon,
};

const PI = Math.PI;
const surface = (color, metalness = .22, roughness = .24, extra = {}) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, ...extra });
const flat = color => new T.MeshBasicMaterial({ color });
function place(parent, object, x = 0, y = 0, z = 0) {
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}
function mesh(parent, geometry, material, ...xyz) {
  return place(parent, new T.Mesh(geometry, material), ...xyz);
}
function box(parent, w, h, d, radius, material, ...xyz) {
  return mesh(parent, new RoundedBoxGeometry(w, h, d, 4, radius), material, ...xyz);
}
function disc(parent, radius, color, ...xyz) {
  return mesh(parent, new T.CircleGeometry(radius, 48), flat(color), ...xyz);
}
function path(parent, points, radius, material, closed = false) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), closed);
  return mesh(parent, new T.TubeGeometry(curve, 72, radius, 8, closed), material);
}

function paint(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Soft boxes reflected along the curved metal edges.
function studio() {
  const map = paint(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#242335';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#aaa7b7';
    ctx.fillRect(0, 0, w, 70);
    ctx.fillStyle = 'white';
    for (const x of [18, 134, 260, 416]) ctx.fillRect(x, 45, x === 260 ? 84 : 38, 112);
    ctx.fillRect(0, 173, w, 12);
  });
  map.mapping = T.EquirectangularReflectionMapping;
  return map;
}

function round(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

async function photo(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

function cover(ctx, img, x, y, w, h, radius = 0) {
  const ratio = Math.max(w / img.width, h / img.height);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();
  ctx.drawImage(img, x + (w - img.width * ratio) / 2, y + (h - img.height * ratio) / 2, img.width * ratio, img.height * ratio);
  ctx.restore();
}

function roundedFace(w, h, r) {
  const outline = new T.Shape();
  const x = w / 2, y = h / 2;
  outline.moveTo(-x + r, -y);
  outline.absarc(x - r, -y + r, r, -PI/2, 0);
  outline.absarc(x - r, y - r, r, 0, PI/2);
  outline.absarc(-x + r, y - r, r, PI/2, PI);
  outline.absarc(-x + r, -y + r, r, PI, PI * 1.5);
  return outline;
}

// Keep the radius of the face independent of the thin machined edge.
function casing(parent,w,h,d,radius,material,z=0) {
  const bevel = Math.min(.055,d/3);
  const geometry = new T.ExtrudeGeometry(roundedFace(w-2*bevel,h-2*bevel,radius-bevel), {
    depth: d-2*bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10,
  });
  return mesh(parent, geometry, material, 0, 0, z - d/2 + bevel);
}

function display(parent, map, w, h, r, z) {
  const geometry = new T.ShapeGeometry(roundedFace(w,h,r), 12);
  const { uv, position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, .5 + position.getX(i)/w, .5 + position.getY(i)/h);
  return mesh(parent, geometry, new T.MeshBasicMaterial({ map }), 0, 0, z);
}

function travelScreen(pictures, detail) {
  const [lake, valley, peak] = pictures;
  return paint(660, 1380, (c,w,h) => {
    const text = (copy,x,y,size,weight = 600,ink = '#19182a') => {
      c.font = weight + ' ' + size + 'px "Studio Sans",Arial,sans-serif';
      c.fillStyle = ink;
      c.fillText(copy,x,y);
    };
    round(c,0,0,w,h,0,'#faf9ff');
    if (detail) {
      cover(c,lake,0,0,w,h);
      const gradient = c.createLinearGradient(0,0,0,h);
      gradient.addColorStop(0,'#09142980');
      gradient.addColorStop(.42,'#07162a00');
      gradient.addColorStop(1,'#06172afa');
      round(c,0,0,w,h,0,gradient);
      round(c,42,130,76,76,38,'#10162460');
      text('‹',66,182,52,500,'white');
      round(c,533,130,76,76,38,'#10162460');
      text('♡',551,180,42,500,'white');
      text('D O L O M I T E S    /    I T A L Y',46,812,21,650,'white');
      text('Lake Braies',42,916,88,750,'white');
      text('★  4.9     ·     Alpine escape',46,986,31,550,'white');
      text('3 days    /    2 nights',46,1052,29,500,'#e1f0ff');
      round(c,43,1151,574,113,57,'#eee8ff');
      text('Plan this trip',82,1223,36,720);
      text('↗',522,1226,52);
    } else {
      text('Roam',48,211,72,790);
      round(c,526,146,86,86,43,'#17142c');
      text('☰',551,202,38,600,'white');
      round(c,44,278,572,98,49,'#ebe9f1');
      text('Where to next?',92,339,32,520,'#524f67');
      text('Explore',48,478,46,690);
      cover(c,valley,44,526,572,428,42);
      round(c,62,843,308,84,40,'#151627cd');
      text('South Tyrol',100,898,33,670,'white');
      cover(c,peak,44,985,572,253,38);
      text('Discover      Maps      Saved',80,1300,31,700);
    }
    const ink = detail ? '#ffffff' : '#111122';
    text('9:41',60,67,27,750,ink);
    for(let i=0;i<4;i++) round(c,507+i*10,62-i*4,7,6+i*4,2,ink);
    round(c,558,47,39,20,5,ink);
    round(c,205,1342,250,9,5,ink);
  });
}

async function phones(root, motion) {
  const pictures = await Promise.all([
    photo('/assets/services/alps.jpg'), photo('/assets/services/valley.jpg'), photo('/assets/services/peak.jpg'),
  ]);
  for (const front of [false, true]) {
    const phone = place(root, new T.Group(), front ? 1.46 : -1.84, front ? -.42 : .24, front ? .85 : -1.1);
    phone.rotation.set(front ? -.13 : .08, front ? -.34 : .33, front ? -.205 : .235, 'ZXY');
    const rim = surface(front ? 0xc4bded : 0x9585df, .86, .19);
    casing(phone,3.74,7.65,.43,.55,rim);
    casing(phone,3.67,7.59,.16,.51,surface(0x100d1a,.48,.24),.185);
    display(phone, travelScreen(pictures, front),3.50,7.34,.43,.27);
    casing(phone,1.05,.265,.04,.132,flat(0x08070e),.31).position.y = 3.39;
    disc(phone,.066,0x21253d,.367,3.39,.338);
    disc(phone,.024,0x706b9a,.35,3.41,.342);
    for(const [side,y,len] of [[1,.63,1.11],[-1,1.56,.66],[-1,.68,.66],[-1,2.49,.37]]) {
      box(phone,.09,len,.16,.043,rim,side*1.88,y,.01);
    }
    const base = phone.position.y;
    motion.push((t, scroll) => {
      phone.position.y = base + Math.sin(t * .9 + (front ? 0 : 2)) * .115 + scroll * (front ? .8 : -.9);
      phone.rotation.y = (front ? -.34 : .33) + Math.sin(t*.68)*.055 + scroll*(front ? -.36 : .33);
    });
  }
}

// Use the same vector brand mark for the physical keys and the platform strip.
async function brandTexture(id, color) {
  const domSvg = document.querySelector('[data-platform="' + id + '"] svg');
  let svg;
  if (domSvg) {
    svg = domSvg.cloneNode(true);
  } else if (BRAND_ICONS[id]) {
    const holder = document.createElement('div');
    holder.innerHTML = BRAND_ICONS[id].trim();
    svg = holder.querySelector('svg');
  }
  if (!svg) throw new Error('Missing brand icon: ' + id);
  svg.setAttribute('width','256');
  svg.setAttribute('height','256');
  svg.setAttribute('fill',color);
  const img = await photo('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)));
  return paint(256,256,c => c.drawImage(img,0,0,256,256));
}

async function key(root, motion, row, index, dark = false) {
  const [id, x, y, z, size, angle, ink] = row;
  const map = await brandTexture(id,ink);
  const tile = place(root,new T.Group(),x,y,z);
  tile.rotation.set(-.15, x < 0 ? .3 : -.32,angle);
  casing(tile,size,size,.35,.24,surface(dark ? 0x10312f : 0xfff8f2,.26,.2));
  const face = mesh(tile,new T.PlaneGeometry(size*.63,size*.63),new T.MeshBasicMaterial({ map, transparent:true }),0,0,.185);
  face.renderOrder = 2;
  motion.push((t, scroll) => {
    tile.position.y = y + .145*Math.sin(1.16*t+index*1.7) + scroll*.8*Math.sign(y);
    tile.rotation.y = -.28 * Math.sign(x) + .18*Math.cos(.83*t+index);
  });
}

function lathe(parent, points, material) {
  return mesh(parent,new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),96),material);
}
function rim(parent,radius,y,thickness,material) {
  const ring = mesh(parent, new T.TorusGeometry(radius, thickness, 12, 96), material, 0,y,0);
  ring.rotation.x = PI/2;
  return ring;
}

async function speaker(root, motion) {
  const horn = place(root, new T.Group(), -.35, .26, 0);
  horn.rotation.set(.02,-.76,-1.16,'YXZ');
  const ivory = surface(0xffeee3,.15,.21,{side:T.DoubleSide});
  const red = surface(0xff4815,.28,.18,{side:T.DoubleSide});
  const trim = surface(0xf4c1aa,.88,.14);
  const dark = surface(0x2b191c,.32,.28);
  lathe(horn,[[.93,-1.73],[1.11,-1.22],[1.31,-.45],[1.63,.35],[2.1,1.2],[2.72,2.15]],ivory);
  lathe(horn,[[0,-2.82],[.75,-2.82],[.92,-2.73],[1.05,-2.46],[1.04,-1.62],[.92,-1.5]],red);
  lathe(horn,[[.38,-1.46],[.91,-1.32],[1.16,-.38],[1.54,.48],[2.08,1.42],[2.64,2.24]],surface(0xf24a19,.2,.36,{side:T.DoubleSide}));
  lathe(horn,[[0,.94],[.46,.94],[.55,.83],[.79,-1.49]],ivory);
  rim(horn,2.67,2.18,.16,red);
  rim(horn,2.8,2.11,.036,trim);
  rim(horn,1.06,-1.55,.07,trim);
  rim(horn,1.03,-1.68,.06,dark);
  rim(horn,1.12,-1.12,.025,red);
  rim(horn,.4,.94,.045,red);
  for(let j=0;j<3;j++)rim(horn,1.036,-2.45+j*.14,.025,dark);
  const grip = place(horn,new T.Group(),2.18,-1.46,0);
  grip.rotation.z=.12;
  box(grip,3.24,1.12,.98,.25,red);
  box(grip,2.34,.16,.7,.075,dark,.18,-.54,0);
  box(grip,.66,.33,.75,.105,dark,-.41,.58,0);
  box(grip,.22,1.20,1.02,.10,trim,1.52,0,0);
  motion.push((t,scroll)=>{
    horn.position.y = .26 + Math.sin(t)*.135;
    horn.rotation.y = -.76 + .085*Math.sin(t*.83) - scroll*.45;
    horn.rotation.z = -1.16 + .035*Math.cos(t*.9) - scroll*.17;
  });
  await Promise.all([
    ['meta',-3.44,2.67,.6,1.7,.15,'#0866ff'],
    ['googleads',-3.88,-2.12,.7,1.55,-.21,'#3277e8'],
    ['instagram',3.52,-2.52,2.45,1.72,.21,'#db2875'],
    ['youtube',3.68,3.49,1.18,1.34,-.16,'#f41020'],
  ].map((row,i)=>key(root,motion,row,i)));
}

function outline(parent, width, y, material) {
  const h = width / 2;
  const points = [];
  for (const [i, x, z] of [[0,1,1],[1,-1,1],[2,-1,-1],[3,1,-1]]) {
    for (let j=0;j<=6;j++) {
      const a = (i + j/6)*PI/2;
      points.push(new T.Vector3(x*(h-.35)+.35*Math.cos(a), y, z*(h-.35)+.35*Math.sin(a)));
    }
  }
  const line = new T.CurvePath();
  points.forEach((point,i)=>line.add(new T.LineCurve3(point,points[(i+1)%points.length])));
  mesh(parent,new T.TubeGeometry(line,196,.022,6,true),material);
}
async function stack(root,motion) {
  const core = place(root,new T.Group());
  core.rotation.set(.47,-.68,0,'XYZ');
  const mint = flat(0x8effdf);
  const aura = paint(128,128,ctx=>{
    const light = ctx.createRadialGradient(64,64,0,64,64,64);
    light.addColorStop(0,'#24fbcea6');
    light.addColorStop(1,'#13dba300');
    ctx.fillStyle = light;
    ctx.fillRect(0,0,128,128);
  });
  for (const y of [-.88,.88]) {
    const light = new T.Sprite(new T.SpriteMaterial({map:aura,blending:T.AdditiveBlending,depthWrite:false}));
    place(root,light,0,y,3.4);
    light.scale.set(6,1.8,1);
  }
  const glass = surface(0x349e92,.68,.18,{transparent:true,opacity:.70});
  for (const i of [-1,0,1]) {
    const layer = place(core,new T.Group(),0,i*1.82,0);
    const material = i === 0 ? surface(0x137b6b,.58,.25) : glass;
    box(layer,5.09,.55,5.09,.24,material);
    outline(layer,4.97,.22,mint);
    outline(layer,4.91,-.23,flat(0x31bfa1));
    if(i === 0) {
      for (const side of [-1,1]) {
        for (let n=0;n<13;n++) {
          box(layer,.09,.12,.22,.035,mint,-1.8+n*.3,.02,side*2.54);
          box(layer,.22,.12,.09,.035,mint,side*2.54,.02,-1.8+n*.3);
        }
      }
    } else {
      box(layer,4.47,.045,4.47,.02,surface(0x042926,.34,.34),0,.28,0);
      outline(layer,4.23,.31,flat(0x47ffcb));
    }
    motion.push((t,scroll)=>{
      layer.position.y = i*(1.81 + .14*Math.sin(t*1.18)+scroll*.8);
      layer.rotation.y = i*(.04*Math.cos(t*.85)+scroll*.42);
    });
    if(i===1) {
      // A branching workflow etched into the upper plate.
      for (const [x,z] of [[-1.32,0],[1.24,-1.02],[1.24,1.02]]) {
        mesh(layer,new T.TorusGeometry(.31,.09,10,48),mint,x,.4,z).rotation.x = PI/2;
      }
      for (const side of [-1,1]) path(layer,[[-1,.40,0],[-.3,.4,0],[.03,.4,.24*side],[.27,.4,.83*side],[.57,.4,1.02*side],[.95,.4,1.02*side]],.087,mint);
    }
  }
  motion.push((t,scroll)=>{core.rotation.y=-.68+.085*Math.sin(.52*t)+scroll*.58;});
  const marks = [
    ['n8n',-3.86,2.21,1.28,1.64,.16,'#ff7896'],
    ['zapier',3.88,2.45,1.1,1.52,-.22,'#ff8241'],
    ['googlesheets',-4.02,-2.29,1.38,1.44,-.22,'#5df1a3'],
    ['hubspot',3.94,-2.16,1.23,1.59,.18,'#ff956b'],
  ];
  for(const [i,[,x,y,z]] of marks.entries()){
    const route = path(root, [[x,y,z],[x*.82,y*.96,.4],[x*.75,y*.32,0],[x*.5,0,0],[0,0,0]],.014,flat(0x40ad99));
    const signal = mesh(root,new T.SphereGeometry(.085,12,10),flat(0xc1fff4));
    motion.push(t=>route.geometry.parameters.path.getPointAt((t*.41+i*.31)%1,signal.position));
  }
  await Promise.all(marks.map((row,i)=>key(root,motion,row,i,true)));
}

// A dimensional chart. The frame, columns and orbiting breakdown all live
// in model space, so the pointer and scroll rotations share one perspective.
function analytics(root, motion, reduced) {
  const plot = place(root, new T.Group(), .06, -.06, 0);
  const glass = surface(0x1055cd, .64, .16, { transparent: true, opacity: .68 });
  const silver = surface(0x739dff, .88, .15);
  const rim = flat(0x7bdbff);
  const cyan = surface(0x39deff, .36, .13, { emissive: 0x008bca, emissiveIntensity: .42 });
  const lime = surface(0xcaff6d, .22, .18, { emissive: 0xb6ff36, emissiveIntensity: .58 });
  const base = place(plot, new T.Group(), 0, -2.28);
  box(base, 8.74, .42, 4.48, .2, silver);
  box(base, 8.8, .3, 4.53, .14, glass, 0, .14);
  box(base, 8.37, .04, 4.08, .018, surface(0x091f65, .46, .19), 0, .3);
  box(base, 7.95, .036, .03, .012, rim, 0, .09, 2.268);
  const marks = [];
  for (let i = -6; i <= 6; i++) marks.push(i*.62,.327,-2, i*.62,.327,2);
  for (let i = -3; i <= 3; i++) marks.push(-4.13,.327,i*.6, 4.13,.327,i*.6);
  const guides = new T.BufferGeometry();
  guides.setAttribute('position',new T.Float32BufferAttribute(marks,3));
  place(base,new T.LineSegments(guides,new T.LineBasicMaterial({color:0x7599ff,transparent:true,opacity:.44})));

  const heights = [1.36, 2.46, 1.95, 3.37, 3.04, 4.98];
  const tops = [0x588aff,0x4faeff,0x4885ff,0x4ceaff,0x679cff,0x9ffaff];
  const bottoms = [0x15228a,0x1330bd,0x3224cd,0x0357d7,0x2a2ae5,0x0172f4];
  heights.forEach((height,i) => {
    const x = (i - 2.5) * 1.26;
    const group = place(plot, new T.Group(), x, -1.94, -.23);
    const bar = box(group, .96, height, 1.52, .112,
      surface(0xffffff, .35, .15, {vertexColors:true}), 0, height/2);
    const positions = bar.geometry.getAttribute('position');
    const colors = [];
    const low = new T.Color(bottoms[i]), high = new T.Color(tops[i]);
    for(let j=0; j<positions.count; j++) {
      const blend = positions.getY(j)/height+.5;
      colors.push(...low.clone().lerp(high, blend ** 1.8).toArray());
    }
    bar.geometry.setAttribute('color', new T.Float32BufferAttribute(colors,3));
    box(group,.84,.045,1.37,.021, i%2 ? cyan : rim,0,height-.004);
    box(group,.018,height-.25,.015,.007,rim,-.38,height/2,.748);
    motion.push((t,s) => {
      const u = reduced ? 1 : T.MathUtils.clamp((t-.062*i)/.9,0,1);
      group.scale.y = (.02+.98*(1-(1-u)**3))*(1+.038*Math.sin(t*1.28+i*.9)-s*(.045+i*.02));
    });
  });

  const line = place(plot, new T.Group(),0,0,1.32);
  const points = [[-3.94,-1.31,0],[-2.32,-.35,.02],[-.71,-.48,.07],[.78,.83,.1],[2.36,.79,.15],[4.24,2.68,.2]];
  const trend = path(line,points,.078,lime);
  const curve = trend.geometry.parameters.path;
  const total = trend.geometry.index.count;
  const tip = mesh(line,new T.ConeGeometry(.3,.74,5),lime);
  const axis = new T.Vector3(0,1,0), tangent = new T.Vector3();
  const dots = points.slice(1,-1).map(point => mesh(line,new T.SphereGeometry(.15,20,16),flat(0xf2ffcd),...point));
  motion.push((t,s)=>{
    const draw = reduced ? 1 : 1-(1-T.MathUtils.clamp((t-.28)/1.25,0,1))**3;
    trend.geometry.setDrawRange(0, Math.floor(draw*total/3)*3);
    tip.visible = draw>.01;
    curve.getPointAt(draw, tip.position);
    curve.getTangentAt(draw,tangent);
    tip.position.addScaledVector(tangent,.23);
    tip.quaternion.setFromUnitVectors(axis,tangent);
    dots.forEach((dot,i)=>dot.visible=draw>(i+1)*.17);
    line.position.z=1.32+s*.94+.1*Math.sin(t*.92);
  });

  const wheel = place(root,new T.Group(), -2.69, 2.26, .86);
  const segments = [[0,.54,cyan],[.54,.82,surface(0x2749ff,.5,.19)],[.82,1,lime]];
  segments.forEach(([a,b,material],i)=>{
    const start = a*PI*2+.025, end = b*PI*2-.025;
    const ring = new T.Shape();
    ring.absarc(0,0,1.28,start,end,false);
    ring.absarc(0,0,.73,end,start,true);
    ring.closePath();
    const slice = mesh(wheel,new T.ExtrudeGeometry(ring,{
      depth:.42,bevelThickness:.045,bevelSize:.035,bevelSegments:3,curveSegments:48,
    }),material);
    const mid=(a+b)*PI;
    motion.push((t,s)=>{
      const gap=.067+s*.34+.037*Math.sin(t*1.24+i);
      slice.position.set(Math.cos(mid)*gap,Math.sin(mid)*gap,i*.042);
    });
  });
  motion.push((t,s)=>{
    wheel.rotation.set(.24+.14*Math.sin(t*.72),-.4+.15*Math.cos(t*.7),.21+t*.135+s*1.2);
    wheel.position.y=2.21+.14*Math.sin(t*.98)+s*.64;
    plot.rotation.set(.39+.038*Math.sin(t*.8)+s*.21,.29+.07*Math.sin(t*.6)-s*.5,-.025);
    plot.position.y=-.06+.083*Math.sin(t*1.3)-s*.36;
  });
}

export async function mount(stage,service,reduced) {
  const renderer = new T.WebGLRenderer({ alpha:true, antialias:true, powerPreference:'high-performance' });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5.95,5.95,5,-5,.1,100);
  camera.position.z = 25;
  const root = place(scene,new T.Group());
  scene.environment = studio();
  scene.environmentIntensity = 1.35;
  scene.add(new T.HemisphereLight(0xffffff,0xd0c7eb,1.55));
  place(scene,new T.DirectionalLight(0xfff7eb,2.15),-4,8,7);
  place(scene,new T.DirectionalLight(0xffe9fc,2.65),5,2,-4);
  const motion = [];
  await ({apps:phones,campaign:speaker,systems:stack,analytics})[service](root,motion,reduced);
  const canvas = renderer.domElement;
  canvas.style.opacity = '0';
  canvas.style.willChange = 'opacity, transform';
  stage.append(canvas);
  const target = new T.Vector2();
  const pointer = new T.Vector2();
  let visible = true, elapsed = 0, last = null, frame = 0, scroll = 0;
  const hero = stage.closest('.sp-hero');
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    // Start the reveal clock on the second painted frame so shader compile
    // time never eats the opening of the 3D entrance.
    const dt = last === null ? 0 : Math.min(.034, Math.max(0, (now - last) / 1000));
    last = now;
    elapsed += dt;
    pointer.lerp(target, 1 - Math.exp(-6 * dt));
    scroll = reduced ? 0 : Math.min(1, window.scrollY / hero.offsetHeight);
    const t = Math.min(elapsed / 1.05, 1);
    const reveal = reduced ? 1 : 1 - Math.pow(1 - t, 3.6);
    root.rotation.set(-pointer.y * .115 + (1 - reveal) * .18, pointer.x * .2 - (1 - reveal) * .42, 0);
    root.scale.setScalar((.88 + .12 * reveal) * (1 - .055 * scroll));
    root.position.y = (reveal - 1) * .62;
    canvas.style.opacity = String(reduced ? 1 : Math.min(1, reveal * 1.15));
    for(const update of motion)update(reduced ? 0 : elapsed,scroll);
    renderer.render(scene,camera);
    if(!reduced) frame=requestAnimationFrame(draw);
  }
  function resume() {
    if(!frame && visible && !document.hidden)frame=requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(()=>{
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6));
    renderer.setSize(stage.clientWidth,stage.clientHeight,false);
    resume();
  });
  const observe = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();});
  function aim(e){
    if (e.pointerType !== 'mouse')return;
    const rect=hero.getBoundingClientRect();
    target.set((e.clientX-rect.left)/rect.width*2-1,(e.clientY-rect.top)/rect.height*2-1);
  }
  function reset(){target.set(0,0);}
  if (!reduced) {
    hero.addEventListener('pointermove',aim,{passive:true});
    hero.addEventListener('pointerleave',reset);
  }
  document.addEventListener('visibilitychange',resume);
  resize.observe(stage);
  observe.observe(stage);
  function dispose(){
    cancelAnimationFrame(frame);
    resize.disconnect();
    observe.disconnect();
    document.removeEventListener('visibilitychange',resume);
    hero.removeEventListener('pointermove',aim);
    hero.removeEventListener('pointerleave',reset);
    root.traverse(node=>{
      node.geometry?.dispose();
      node.material?.map?.dispose();
      node.material?.dispose();
    });
    scene.environment.dispose();
    renderer.dispose();
    canvas.remove();
  }
  canvas.addEventListener('webglcontextlost',()=>{dispose();stage.classList.add('sp-fallback');},{once:true});
  if(import.meta.hot)import.meta.hot.dispose(dispose);
}

// Single shared WebGLRenderer for cycling all 4 service hero sculptures on the homepage.
// Keeps WebGL context count minimal (1 extra context total) with smooth 3D transitions.
const SHOWCASE_BUILDERS = { apps: phones, campaign: speaker, systems: stack, analytics };

export function createServiceShowcase(stage, hero, reduced = false) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5.95, 5.95, 5, -5, 0.1, 100);
  camera.position.z = 25;
  scene.environment = studio();
  scene.environmentIntensity = 1.35;
  scene.add(new T.HemisphereLight(0xffffff, 0xd0c7eb, 1.55));
  place(scene, new T.DirectionalLight(0xfff7eb, 2.15), -4, 8, 7);
  place(scene, new T.DirectionalLight(0xffe9fc, 2.65), 5, 2, -4);

  const canvas = renderer.domElement;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  stage.append(canvas);

  const entries = new Map();
  const pending = new Map();
  const target = new T.Vector2();
  const pointer = new T.Vector2();
  let active = null;
  let running = false;
  let disposed = false;
  let frame = 0;
  let last = null;

  function updateCamera() {
    if (disposed) return;
    const width = Math.max(1, stage.clientWidth);
    const height = Math.max(1, stage.clientHeight);
    const aspect = width / height;
    const halfH = 5.05;
    const halfW = halfH * aspect;
    // Always keep the full 11.9-unit horizontal span framed inside the current .hero-art box.
    const fit = Math.max(1, 6.0 / halfW);
    camera.left = -halfW * fit;
    camera.right = halfW * fit;
    camera.top = halfH * fit;
    camera.bottom = -halfH * fit;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(width, height, false);
  }

  async function ensure(name) {
    if (entries.has(name)) return entries.get(name);
    if (pending.has(name)) return pending.get(name);
    const job = (async () => {
      const builder = SHOWCASE_BUILDERS[name];
      if (!builder) throw new Error('Unknown service art: ' + name);
      const group = new T.Group();
      const motion = [];
      await builder(group, motion, reduced);
      if (disposed) {
        group.traverse((node) => {
          node.geometry?.dispose();
          node.material?.map?.dispose();
          node.material?.dispose();
        });
        return null;
      }
      group.visible = false;
      scene.add(group);
      const entry = { name, group, motion, elapsed: 0 };
      entries.set(name, entry);
      pending.delete(name);
      return entry;
    })();
    pending.set(name, job);
    return job;
  }

  function tick(now) {
    frame = 0;
    if (disposed || !running || !active || document.hidden) return;
    const dt = last === null ? 0 : Math.min(0.034, Math.max(0, (now - last) / 1000));
    last = now;
    active.elapsed += dt;
    pointer.lerp(target, 1 - Math.exp(-6 * dt));
    const scroll = reduced ? 0 : Math.min(1, window.scrollY / Math.max(1, hero?.offsetHeight || 1));
    const root = active.group;
    root.rotation.set(-pointer.y * 0.115, pointer.x * 0.2, 0);
    root.scale.setScalar(1 - 0.055 * scroll);
    root.position.y = 0;
    for (const update of active.motion) update(reduced ? 0 : active.elapsed, scroll);
    renderer.render(scene, camera);
    if (!reduced) frame = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (disposed || !running || !active || document.hidden || frame) return;
    last = null;
    frame = requestAnimationFrame(tick);
  }

  function aim(e) {
    if (e.pointerType !== 'mouse' || !hero) return;
    const rect = hero.getBoundingClientRect();
    target.set((e.clientX - rect.left) / rect.width * 2 - 1, (e.clientY - rect.top) / rect.height * 2 - 1);
  }
  function reset() { target.set(0, 0); }

  const resizeObserver = new ResizeObserver(() => {
    updateCamera();
    if (active && running) renderer.render(scene, camera);
  });

  if (!reduced && hero) {
    hero.addEventListener('pointermove', aim, { passive: true });
    hero.addEventListener('pointerleave', reset);
  }
  document.addEventListener('visibilitychange', startLoop);
  resizeObserver.observe(stage);
  updateCamera();

  async function activate(name) {
    const entry = await ensure(name);
    if (disposed || !entry) return false;
    if (active && active !== entry) active.group.visible = false;
    entry.elapsed = 0;
    entry.group.visible = true;
    active = entry;
    running = true;
    updateCamera();
    for (const update of entry.motion) update(0, 0);
    renderer.render(scene, camera);
    startLoop();
    return true;
  }

  function pause() {
    running = false;
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function resume() {
    if (!active) return;
    running = true;
    startLoop();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    pause();
    resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', startLoop);
    if (hero) {
      hero.removeEventListener('pointermove', aim);
      hero.removeEventListener('pointerleave', reset);
    }
    entries.forEach(({ group }) => {
      group.traverse((node) => {
        node.geometry?.dispose();
        node.material?.map?.dispose();
        node.material?.dispose();
      });
    });
    entries.clear();
    scene.environment?.dispose();
    renderer.dispose();
    canvas.remove();
  }

  return { preload: ensure, activate, pause, resume, dispose };
}
