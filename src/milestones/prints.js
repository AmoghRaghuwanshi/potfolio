// Artwork is shared between the WebGL book and its flat, non-WebGL edition.
const paper = '#faf5e4', gold = '#efd493', pine = '#24392f';
const tau = Math.PI * 2;
const palettes = [
  ['#253e34','#c8d3a9'], ['#813f2d','#edbc8e'], ['#313a30','#e6c174'],
  ['#273f4d','#9ac3c0'], ['#233c34','#a7c49d'], ['#783b26','#ecb194'],
  ['#313e53','#b4c7d0'], ['#2c4637','#bccf89'], ['#573e37','#eebe81'], ['#364636','#c3cd9b'],
];

function surface(background) {
  const c = document.createElement('canvas');
  c.width = 800;
  c.height = 1060;
  const ctx = c.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0,0,800,1060);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  return ctx;
}

function type(ctx, text, y, size, color, serif = false, width = 660) {
  ctx.fillStyle = color;
  ctx.font = serif ? `italic ${size}px "Instrument Serif",serif` : `550 ${size}px "Inter Variable",sans-serif`;
  ctx.letterSpacing = serif ? '0px' : '3px';
  ctx.fillText(text,400,y,width);
}

function orbit(ctx,x,y,rx,ry,angle=0) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,angle,0,tau);
  ctx.stroke();
}

function seal(ctx,x,y,r,points) {
  ctx.beginPath();
  for (let i=0;i<points*2;i++) {
    const a=i*Math.PI/points, s=i%2 ? r*.26 : i%4 ? r*.64 : r;
    ctx.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);
  }
  ctx.closePath();
  ctx.fill();
}

function grain(ctx) {
  const data = ctx.getImageData(0,0,800,1060);
  let seed = 13;
  for (let i=0;i<data.data.length;i+=4) {
    seed = Math.imul(1664525,seed)+1013904223 | 0;
    const n = (seed/2147483648)*10 + (i%8 ? -1 : 1) + (Math.floor(i/3200)%2 ? -2 : 2);
    for(let j=0;j<3;j++) data.data[i+j]+=n;
  }
  ctx.putImageData(data,0,0);
  return ctx.canvas;
}

export function coverArt() {
  const ctx = surface('#314638');
  ctx.strokeStyle = '#c5ac71';
  ctx.lineWidth = 2;
  ctx.strokeRect(66,44,683,972);
  ctx.strokeRect(73,51,669,958);
  type(ctx,'A M O G H   R A G H U W A N S H I',128,17,gold);
  type(ctx,'Field Notes',267,134,gold,true);
  ctx.save();
  ctx.translate(400,594);
  ctx.strokeStyle=gold;
  for (let i=0;i<96;i++) {
    ctx.rotate(tau/96);
    ctx.beginPath();
    ctx.moveTo(0, i%4 ? 186 : 175);
    ctx.lineTo(0, i%4 ? 196 : 207);
    ctx.stroke();
  }
  orbit(ctx,0,0,221,221);
  orbit(ctx,0,0,215,215);
  for(let i=0;i<4;i++) orbit(ctx,0,0,164,74,i*Math.PI/4);
  ctx.fillStyle=gold;
  seal(ctx,0,0,175,8);
  ctx.fillStyle=pine;
  seal(ctx,0,0,108,8);
  ctx.fillStyle=gold;
  seal(ctx,0,0,62,4);
  ctx.restore();
  type(ctx,'VOL.  01     /     2026',929,25,gold);
  return grain(ctx);
}

export function chapterArt(entry, index) {
  const [ink,tint] = palettes[index % palettes.length];
  const ctx = surface(ink);
  ctx.strokeStyle=tint;
  ctx.lineWidth=2;
  ctx.strokeRect(52,52,696,956);
  type(ctx,'C H A P T E R',139,25,tint);
  for (let i=0;i<36;i++) orbit(ctx,400,483,287,155,i*Math.PI/36);
  ctx.fillStyle=ink;
  ctx.beginPath();
  ctx.arc(400,483,150,0,tau);
  ctx.fill();
  type(ctx,String(index+1).padStart(2,'0'),465,208,paper,true);
  type(ctx,entry.event,877,70,paper,true,600);
  type(ctx,entry.location.toUpperCase(),950,23,tint,false,600);
  return grain(ctx);
}

// A different two-colour print for each story, drawn in a 600px square.
function illustration(ctx,id,ink,tint) {
  ctx.save();
  ctx.translate(100,225);
  ctx.fillStyle=ink;
  ctx.strokeStyle=ink;
  ctx.lineWidth=6;
  ctx.lineJoin='round';
  ctx.lineCap='round';
  const path=(d,fill=false)=>fill ? ctx.fill(new Path2D(d)) : ctx.stroke(new Path2D(d));
  const disk=(x,y,r,color)=>{
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
  };
  switch(id){
    case 'techfest-data':
      for(let i=0;i<23;i++) {
        const y=105+i*17;
        path(`M40 ${y} Q130 ${y-165*Math.cos(i*.14)} 300 ${y} T560 ${y}`);
      }
      disk(300,300,107,ink);
      ctx.fillStyle=tint;
      seal(ctx,300,300,85,12);
      break;
    case 'techfest-design':
      for(let i=0;i<3;i++){
        ctx.strokeRect(75+i*150,70,150,150);
        orbit(ctx,150+i*150,145,74,74);
      }
      ctx.fillRect(75,261,450,20);
      ctx.fillRect(75,316,330,20);
      ctx.fillRect(75,371,280,20);
      path('M310 310L530 410L447 433L502 512L459 544L403 459L357 530Z',true);
      break;
    case 'nirmaan':
      path('M169 140H60Q60 332 230 332 M431 140H540Q540 332 370 332');
      path('M140 90H460Q450 342 320 370L320 445L419 480V510H181V480L280 445V370Q150 342 140 90Z',true);
      ctx.fillStyle=tint;
      seal(ctx,300,214,92,8);
      break;
    case 'devfest':
      ctx.lineWidth=62;
      path('M215 147L53 300L215 453 M385 147L547 300L385 453');
      ctx.lineWidth=9;
      for(let i=0;i<8;i++) path(`M${290+i*12} 101l-65 398`);
      break;
    case 'codeforge':
      ctx.fillRect(40,95,520,410);
      for(let i=0;i<3;i++) disk(89+i*32,139,9,tint);
      ctx.fillRect(80,198,203,14);
      ctx.fillRect(110,243,144,14);
      ctx.fillRect(110,288,94,14);
      ctx.fillRect(80,333,132,14);
      ctx.fillRect(80,435,433,6);
      disk(248,438,18,tint);
      path('M359 186L510 274L359 362Z',true);
      break;
    case 'vbyld':
      ctx.lineWidth=12;
      ctx.beginPath();
      ctx.roundRect(225,64,150,263,80);
      ctx.fill();
      path('M153 223C153 463 447 463 447 223 M300 403V512 M203 515H397');
      for(let i=0;i<4;i++){
        ctx.fillRect(80-i*12,151+i*25,75,8);
        ctx.fillRect(445+i*12,151+i*25,75,8);
      }
      break;
    case 'ideathon':
      for(let i=0;i<6;i++){
        const x=300+173*Math.cos(i*tau/6),y=300+173*Math.sin(i*tau/6);
        orbit(ctx,x,y,96,96);
        orbit(ctx,x,y,69,69);
      }
      seal(ctx,300,300,111,12);
      break;
    case 'bgi':
      disk(300,300,200,ink);
      ctx.fillStyle=tint;
      path('M300 460Q415 255 290 170Q165 255 300 460',true);
      break;
    case 'hackfusion':
      for(let i=0;i<13;i++) orbit(ctx,300,300,255,105,i*Math.PI/13);
      disk(300,300,90,ink);
      ctx.fillStyle=tint;
      seal(ctx,300,300,70,4);
      break;
    default:
      for(let i=2;i>=0;i--){
        ctx.fillStyle=i?ink:tint;
        ctx.fillRect(128-i*20,58+i*20,355,434);
        ctx.strokeRect(128-i*20,58+i*20,355,434);
      }
      ctx.fillStyle=ink;
      seal(ctx,305,197,95,12);
      for(let i=0;i<5;i++) ctx.fillRect(176,312+i*28,i===4?128:256,8);
  }
  ctx.restore();
}

export function plateArt(entry,index,image) {
  const [ink,tint]=palettes[index % palettes.length];
  const ctx=surface(paper);
  type(ctx,entry.result,123,76,ink,true);
  ctx.fillStyle=tint;
  ctx.fillRect(62,192,676,676);
  if(image) {
    const scale=Math.min(676/image.width,676/image.height);
    const w=image.width*scale,h=image.height*scale;
    ctx.drawImage(image,400-w/2,530-h/2,w,h);
  } else {
    illustration(ctx,entry.id,ink,tint);
  }
  type(ctx,entry.plate.toUpperCase(),958,24,ink);
  return ctx.canvas;
}
