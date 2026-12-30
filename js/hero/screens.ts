import { CanvasTexture, SRGBColorSpace } from 'three';

type Ink = string | CanvasGradient;

function surface(width: number, height: number, scale: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  const rect = (x: number, y: number, w: number, h: number, radius: number, ink: Ink) => {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  };
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  function menu(x: number, y: number, w: number, color: string) {
    for (let i = 0; i < 3; i++) rect(x, y+i*w*.31, w, w*.09, 1, color);
  }
  function title(x: number, y: number, size: number, color: string) {
    ctx.fillStyle = color;
    ctx.font = 'italic bold ' + size + 'px Arial, sans-serif';
    ctx.letterSpacing = '-' + size * .067 + 'px';
    ctx.fillText('Forma', x, y);
  }
  function arrow(x: number, y: number, s: number, ink: string) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(6, -6);
    ctx.lineTo(-6, -6);
    ctx.moveTo(6, -6);
    ctx.lineTo(6, 6);
    ctx.stroke();
    ctx.restore();
  }
  return { ctx, texture, rect, title, menu, arrow };
}

export function browserSurface(night: boolean, small: boolean) {
  const { ctx, texture, rect, title, menu, arrow } = surface(784, 495, small ? 1 : 2);
  const paper = ctx.createLinearGradient(0, 0, 620, 560);
  paper.addColorStop(0, night ? '#312448' : '#fcf3ff');
  paper.addColorStop(.32, night ? '#191328' : '#fffafd');
  paper.addColorStop(.68, night ? '#231337' : '#e8d7ee');
  paper.addColorStop(1, night ? '#100a1c' : '#fcf7ff');
  rect(0, 0, 784, 495, 0, paper);
  const ink = night ? '#ffffff' : '#0c0810';
  const muted = night ? '#a79bb9' : '#908496';
  const glass = ctx.createLinearGradient(0, 0, 0, 68);
  glass.addColorStop(0, '#9b45ee55');
  glass.addColorStop(.65, '#c29ff331');
  glass.addColorStop(.9, '#ffffff59');
  glass.addColorStop(1, '#6f428f87');
  rect(0, 0, 784, 68, 0, glass);
  rect(0, 68, 784, 2, 0, '#ffffff9c');
  for (let i = 0; i < 3; i++) {
    const x = 31 + 27*i;
    const dot = ctx.createLinearGradient(x, 21, x+20, 41);
    dot.addColorStop(0, '#42008f');
    dot.addColorStop(.56, '#8302e8');
    dot.addColorStop(1, '#c466ff');
    rect(x, 24, 19, 19, 10, dot);
  }
  rect(128, 15, 550, 37, 20, '#80529c77');
  rect(129.5, 16.5, 547, 34, 20, night ? '#39304d' : '#fffaff');
  menu(724, 23, 27, ink);
  title(30, 163, 55, ink);
  [108, 91, 70].forEach((w, i) => rect(47, 199 + 20*i, w, 5, 2, muted));
  rect(45, 277, 44, 44, 22, ink);
  arrow(67, 299, 1.04, night ? '#150726' : '#ffffff');
  rect(58, 392, 110, 2, 1, muted);

  // Diffuse reflected light on the browser surface.
  const bounce = ctx.createRadialGradient(432, 365, 2, 432, 365, 335);
  bounce.addColorStop(0, night ? '#a763ffcf' : '#bb73ffac');
  bounce.addColorStop(1, '#8300ff00');
  rect(0, 0, 784, 495, 0, bounce);
  return texture;
}

// Fade in the soft shadow as the knot grows out of the screen.
export function sculptureShadow(night: boolean) {
  const { ctx, texture } = surface(784, 495, 1);
  ctx.filter = 'blur(22px)';
  ctx.lineWidth = 80;
  ctx.strokeStyle = night ? '#0c001ecc' : '#4a127c96';
  ctx.beginPath();
  ctx.moveTo(465, 35);
  ctx.bezierCurveTo(331, 54, 398, 458, 586, 381);
  ctx.bezierCurveTo(735, 315, 536, 94, 286, 219);
  ctx.bezierCurveTo(104, 374, 309, 499, 479, 299);
  ctx.bezierCurveTo(607, 147, 580, 60, 465, 35);
  ctx.stroke();
  return texture;
}

export function phoneSurface() {
  const { ctx, texture, rect, title, menu, arrow } = surface(172, 377, 3);
  const bg = ctx.createLinearGradient(0, 0, 173, 345);
  bg.addColorStop(0, '#44384f');
  bg.addColorStop(.35, '#17141d');
  bg.addColorStop(1, '#21182c');
  rect(0, 0, 172, 377, 0, bg);
  menu(131, 21, 20, '#ffffff');
  title(14, 74, 35, '#ffffff');
  rect(17, 288, 97, 3, 1, '#e7dfee');
  rect(17, 300, 66, 3, 1, '#ab9cb6');
  rect(17, 327, 62, 26, 14, '#ffffff');
  arrow(48, 340, .83, '#080511');
  return texture;
}
