'use strict';
function quilt(pattern, fabric=pattern.fabric){
document.head.insertAdjacentHTML('beforeend','<link rel="icon" type="image/svg+xml" href="favicon.svg">');
document.body.insertAdjacentHTML('afterbegin',`<canvas id="field" aria-label="${document.title}. Drag to pan and scroll or pinch to zoom."></canvas>
<section class="panel" id="settings">
  <header>
    <a href="index.html" title="All patterns" aria-label="All patterns" data-icon="back"></a>
    <h1>${document.title}</h1>
    <button id="fold" data-icon="up" aria-label="Toggle color controls" aria-expanded="true" aria-controls="controls"></button>
  </header>
  <div id="controls">
    <label class="row"><span>Color by</span><span class="select" data-icon="down">
      <select id="mode">
        <option value="type">${pattern.alternate?document.title:'Pattern'}</option>
        ${pattern.alternate?`<option value="alternate">${pattern.alternate.name}</option>`:''}
        ${pattern.orientation?'<option value="angle">Orientation</option>':''}
        ${pattern.visit?`<option value="shape">${pattern.shapeMode||(pattern.fractal?'Size':'Shape')}</option>`:'<option value="repeat">Repeat</option>'}
        <option value="random">Random</option><option value="single">Solid color</option>
      </select>
    </span></label>
    <label class="row"><span>Palette</span><span class="select" data-icon="down"><select id="palette"></select></span></label>
    <div id="swatches"></div>
    <div class="buttons">
      <button id="shuffle" data-icon="shuffle" title="Shuffle the colors">Shuffle</button>
      <button id="reset" data-icon="reset" title="Restore this palette and its outlines">Reset</button>
    </div>
    <div class="row outlines">
      <span>Piece outlines</span>
      <input id="ink" type="color" aria-label="Outline color" title="Outline color">
      <input id="edges" type="checkbox" role="switch" aria-label="Show piece outlines" checked>
    </div>
    ${pattern.source?`<a class="patternSource" href="${pattern.source.url}" target="_blank" rel="noopener noreferrer">
      <span><small>Pattern source</small>${pattern.source.publisher}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H5v14h14v-5M12 12l8-8M13 4h7v7"/></svg>
    </a>`:''}
  </div>
</section>
<div class="panel bar" id="tools">
  <button id="pan" data-icon="hand" title="Pan (H)" aria-label="Pan" aria-pressed="true"><span>Pan</span></button>
  <button id="paint" data-icon="brush" title="Paint individual pieces (B)" aria-label="Paint" aria-pressed="false"><span>Paint</span></button>
  <div id="brushes" hidden>
    <div class="sep"></div>
    <input id="brush" type="color" value="#ffba32" title="Paint color" aria-label="Paint color">
    <button id="undo" data-icon="undo" title="Undo painting" aria-label="Undo painting" disabled></button>
    <button id="clear" data-icon="eraser" title="Clear all painted tiles" aria-label="Clear all painted tiles" disabled></button>
  </div>
</div>
<div class="panel bar" id="zoom">
  <button id="out" data-icon="minus" title="Zoom out" aria-label="Zoom out"></button>
  <output id="level">100%</output>
  <button id="in" data-icon="plus" title="Zoom in" aria-label="Zoom in"></button>
  <div class="sep"></div>
  <button id="home" data-icon="center" title="Reset view (0)" aria-label="Reset view"></button>
</div>
`);
const $=id=>document.getElementById(id);
const icons={
  back:'M20 12H4m7-7-7 7 7 7',
  up:'M6 15l6-6 6 6', down:'M6 9l6 6 6-6',
  minus:'M5 12h14', plus:'M5 12h14M12 5v14',
  center:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-2.5m6-8Q16 6 18 6h3m-3-3 3 3-3 3',
  reset:'M3 5v6h6M3.3 11a9 9 0 1 1 2.3 7',
  hand:'M8 12V5a1.65 1.65 0 0 1 3.3 0v5-6.5a1.65 1.65 0 0 1 3.3 0V10 5a1.65 1.65 0 0 1 3.3 0v6-3.5a1.65 1.65 0 0 1 3.3 0V14a8 8 0 0 1-8 8c-3.3 0-4.8-1-6.6-3.5L2.8 13c-1.3-2 1-4 2.7-2.1L8 14z',
  brush:'M9 13 18.6 3.4a2.1 2.1 0 1 1 3 3L12 16m-9 5c3-1.5 1-5 4-7a3.6 3.6 0 0 1 5 5c-2 3-6 2-9 2Z',
  undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',
  eraser:'M7 20 3 16a2 2 0 0 1 0-3L13 3a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-9 9H7Zm0-11 9 9m-5 2h11'
};
for(const el of document.querySelectorAll('[data-icon]'))
  el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[el.dataset.icon]+'"/></svg>');

const palettes={
  Original: fabric,
  Riviera:   '2458c6 83c6ef fff6e2 ffb83f f57243 173776 5db6aa 152f55',
  Porcelain: '3978b7 b9d9ef fbf9f1 78a7cf 153b78 e4edf4 6085ae 132d50',
  Orchard:   '246556 8dbc8b f5e5ae f7b047 e25937 c7cf71 367f78 1d423b',
  Sunset:    'c74649 f38c57 ffcd78 ffe7bb 733353 ef6774 b15672 502338',
  Lavender:  '7657ba b1a1eb f4daec ffc176 473577 ed95af 6673c9 352453',
  Earth:     '985031 d0986f f5e9ce e6b74d 485744 b7ab86 713c2b 402c23',
  Classic:   'eeeeee 99ccff ffffff fbfafa 0088cc 75acd4 185178 1d2734',
  Graphite:  '707477 b8bcbe f5f3eb d8d9d7 24282c 969a9d 515357 17191a'
};
const mode=$('mode'),palette=$('palette'),edges=$('edges'),ink=$('ink');
const labels={
  type:pattern.labels,shape:pattern.shapeLabels||['Thick rhomb','Thin rhomb'],
  angle:['0°','72°','144°','216°','288°'],
  repeat:['Even repeats','Odd repeats'],
  random:['Color 1','Color 2','Color 3','Color 4','Color 5'],single:['All pieces']
};
let colors=[];
const angleColors=new Map();
let orientations;
let minimum=pattern.minimum;
function offerMinimum(){
  mode.add(new Option('Minimum colors','minimum'),mode.length-2);
}
if(minimum?.patch||pattern.build){
  const script=document.createElement('script');
  script.src=pattern.build?'minimum-colors.js':'patch-colors.js';
  script.onload=offerMinimum;
  document.head.append(script);
}else if(minimum)offerMinimum();
function setOrientations(data){
  if(!data)return;
  orientations=data.indices;
  labels.angle=data.turns.map(t=>(t>=360?'↕ ':'')+Number((t%360).toFixed(1))+'°');
  mode.add(new Option('Orientation','angle'),pattern.alternate?2:1);
  extendPalette();
}
function extendPalette(){
  if(!orientations)return;
  // A repeat can have more distinct directions than the original fabric palette.
  const extra=['#9666aa','#449cd3','#9ebf64'];
  for(let i=0;colors.length<labels.angle.length;i++)colors.push(extra[i%extra.length]);
}
for(const name in palettes) palette.add(new Option(name,name));
function swatches(){
  angleColors.clear();
  const angle=mode.value==='angle';
  const minimal=mode.value==='minimum';
  $('paint').disabled=minimal;
  if(minimal){
    if(painting)setTool(false);
    minimum??=MinimumColors(pattern);
    if(minimum.patch)minimum=PatchColors(pattern);
    labels.minimum=labels.random.slice(0,minimum.count);
    const available=palettes[palette.value].split(' ').map(hex=>'#'+hex);
    for(let i=1;i<minimum.count;i++)if(colors.indexOf(colors[i])<i)
      colors[i]=available.find(c=>!colors.slice(0,minimum.count).includes(c));
  }
  $('swatches').classList.toggle('twoRows',angle&&labels.angle.length>6);
  $('swatches').replaceChildren(...labels[mode.value].map((label,i)=>{
    const input=document.createElement('input');
    input.type='color';
    input.title=angle?label.replace('↕ ','Flipped vertically, ')+(pattern.orientation?
      ' clockwise from right, along the longer leg':' clockwise from the reference piece'):label;
    input.setAttribute('aria-label',input.title);
    input.value=colors[i];
    input.oninput=()=>{
      const j=colors.indexOf(input.value);
      if(minimal&&j>=0&&j<minimum.count&&j!==i)$('swatches').children[j].value=colors[j]=colors[i];
      colors[i]=input.value;angleColors.clear();drawSoon();
    };
    if(!angle)return input;
    const swatch=document.createElement('label');
    swatch.append(input,label);
    return swatch;
  }));
  $('shuffle').disabled=mode.value==='single';
  drawSoon();
}
function loadPalette(){
  colors=palettes[palette.value].split(' ').map(hex=>'#'+hex);
  ink.value=colors.pop();
  extendPalette();
  swatches();
}
palette.onchange=loadPalette;
edges.checked=pattern.outlines ?? true;
$('reset').onclick=()=>{edges.checked=pattern.outlines ?? true; loadPalette()};
mode.onchange=swatches;
if(pattern.alternate){
  const alt=pattern.alternate;
  labels.alternate=alt.labels;
  if(location.hash==='#'+alt.id){
    mode.value='alternate';
    palettes.Original=alt.fabric;
  }
  const original={};
  let active=mode.value;
  mode.onchange=()=>{
    if(['type','alternate'].includes(mode.value)&&mode.value!==active){
      if(palette.value==='Original')original[active]={colors,ink:ink.value};
      active=mode.value;
      palettes.Original=active==='alternate'?alt.fabric:fabric;
      if(palette.value==='Original'){
        if(!original[active])return loadPalette();
        colors=original[active].colors;
        ink.value=original[active].ink;
      }
    }
    swatches();
  };
}
$('shuffle').onclick=()=>{
  const n=labels[mode.value].length;
  for(let i=n-1;i>0;i--){
    const j=Math.floor(Math.random()*i);
    [colors[i],colors[j]]=[colors[j],colors[i]];
  }
  swatches();
};
edges.onchange=drawSoon;
ink.oninput=()=>{edges.checked=true;drawSoon()};
$('fold').onclick=()=>{
  $('controls').hidden=!$('controls').hidden;
  $('fold').setAttribute('aria-expanded',!$('controls').hidden);
};

const canvas=$('field'), ctx=canvas.getContext('2d',{alpha:false});
const painted=new Map(),historyStack=[];
let cx=0,cy=0,zoom=1,width,height,dpr,base,frame;
const minZoom=pattern.fractal ? .04 : pattern.visit ? .08 : .05;
const W=pattern.width,H=pattern.height,pieces=[];
function polygon(points){
  if(points instanceof Path2D) return points;
  const path=new Path2D();
  for(const [x,y] of points) path.lineTo(x,y);
  path.closePath();
  return path;
}
pattern.build?.((points,group)=>pieces.push({path:polygon(points),group}));

// The same world coordinates identify pieces while painting, panning or zooming.
function visit(left,top,right,bottom,emit){
  if(pattern.visit){
    pattern.visit(left,top,right,bottom,(points,group,id,shape,size=shape,assigned)=>
      emit(polygon(points),group,id,0,0,size,points,assigned));
    return;
  }
  for(let j=Math.floor(top/H)-1;j<=Math.floor(bottom/H)+1;j++){
    for(let i=Math.floor(left/W)-1;i<=Math.floor(right/W)+1;i++){
      const prefix=i+':'+j+':';
      for(let k=0;k<pieces.length;k++){
        const p=pieces[k];
        emit(p.path,p.group,prefix+k,i*W,j*H,(i+j)&1,k);
      }
    }
  }
}
function colorIndex(group,id,other,points,assigned){
  switch(mode.value){
    case 'type':case 'alternate':return pattern.alternate?group[mode.value]:group;
    case 'minimum':return minimum.index?minimum.index(group,id,other,points,assigned):assigned;
    case 'angle':return orientations?orientations[points]:
      ((pattern.orientation(points)/(2*Math.PI)+1)%1)*labels.angle.length;
    case 'single':return 0;
    case 'random':{
      let h=0;
      for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619);
      return ((h^(h>>>16))>>>0)%5;
    }
    default:return other;
  }
}
function pieceColor(group,id,other,points,assigned){
  if(mode.value!=='minimum'&&painted.has(id))return painted.get(id);
  const index=colorIndex(group,id,other,points,assigned);
  if(mode.value!=='angle'||orientations)return colors[index];
  // Blend adjacent palette stops around the circle, including the last-to-first seam.
  const key=Math.round(index*1e6);
  if(!angleColors.has(key)){
    const i=Math.floor(index),t=index-i;
    const a=parseInt(colors[i].slice(1),16),b=parseInt(colors[(i+1)%labels.angle.length].slice(1),16);
    const rgb=[16,8,0].map(s=>Math.round((a>>s&255)*(1-t)+(b>>s&255)*t));
    angleColors.set(key,'#'+rgb.map(c=>c.toString(16).padStart(2,'0')).join(''));
  }
  return angleColors.get(key);
}
function drawSoon(){
  if(!frame) frame=requestAnimationFrame(draw);
}
function render(c,x0,y0,sx,sy,pixelRatio,z){
  const ox=c.canvas.width/2,oy=c.canvas.height/2;
  if(mode.value==='minimum')minimum.prepare?.(x0-ox/sx,y0-oy/sy,x0+ox/sx,y0+oy/sy,c!==ctx);
  c.lineJoin='round';
  c.strokeStyle=ink.value;
  c.lineWidth=edges.checked?Math.min(2,Math.sqrt(z)*.85)*pixelRatio/sx:1.3/sx;
  visit(x0-ox/sx,y0-oy/sy,x0+ox/sx,y0+oy/sy,(path,g,id,x,y,other,points,assigned)=>{
    c.setTransform(sx,0,0,sy,ox+(x-x0)*sx,oy+(y-y0)*sy);
    c.fillStyle=pieceColor(g,id,other,points,assigned);
    if(!edges.checked)c.strokeStyle=c.fillStyle;
    c.fill(path);
    c.stroke(path);
  });
  c.resetTransform();
}
function preview(ctx,cx,cy,s,viewScale){
  const canvas=ctx.canvas,z=viewScale/base,ratio=s/viewScale;
  // At small scales the unpainted ground needs only one fill behind the squares.
  if(pattern.previewSquares && z<.32 && !edges.checked && !painted.size && mode.value==='type'){
    const {walk,ground}=pattern.previewSquares;
    const dx=canvas.width/(2*s),dy=canvas.height/(2*s);
    ctx.fillStyle=colors[ground];
    ctx.fillRect(0,0,canvas.width,canvas.height);
    walk((x,y,w)=>x<=cx+dx && y<=cy+dy && x+w>=cx-dx && y+w>=cy-dy,(x,y,w,g)=>{
      ctx.fillStyle=colors[g];
      ctx.fillRect((x-cx+dx)*s,(y-cy+dy)*s,w*s,w*s);
    });
    return;
  }
  ctx.fillStyle=colors[0];
  ctx.fillRect(0,0,canvas.width,canvas.height);
  // Rasterize one repeat for dense views without individual color overrides.
  const minimal=mode.value==='minimum';
  if(pieces.length && z<.32 && (minimal||!painted.size) && !['random','repeat'].includes(mode.value)){
    const w=minimal?W*minimum.cols:W,h=minimal?H*minimum.rows:H;
    const tile=document.createElement('canvas');
    tile.width=Math.ceil(w*s);tile.height=Math.ceil(h*s);
    render(tile.getContext('2d'),w/2,h/2,tile.width/w,tile.height/h,ratio,z);
    const fill=ctx.createPattern(tile,'repeat');
    fill.setTransform(new DOMMatrix([w*s/tile.width,0,0,h*s/tile.height,canvas.width/2-cx*s,canvas.height/2-cy*s]));
    ctx.fillStyle=fill;
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }else render(ctx,cx,cy,s,s,ratio,z);
}
function draw(){
  frame=0;
  highlight();
  preview(ctx,cx,cy,base*zoom*dpr,base*zoom);
  $('level').value=Math.round(zoom*100)+'%';
  $('out').disabled=zoom<=minZoom;
  $('in').disabled=zoom>=16;
}
function resize(){
  width=innerWidth; height=innerHeight;
  base=Math.max(650,Math.min(width,1600))/pattern.span;
  dpr=devicePixelRatio;
  canvas.width=Math.round(width*dpr);
  canvas.height=Math.round(height*dpr);
  drawSoon();
}
function move(x,y){
  cx=Math.min(1e5,Math.max(-1e5,x));
  cy=Math.min(1e5,Math.max(-1e5,y));
  drawSoon();
}
function magnify(factor,x=width/2,y=height/2){
  const next=Math.min(16,Math.max(minZoom,zoom*factor));
  const delta=(1/zoom-1/next)/base;
  zoom=next;
  move(cx+(x-width/2)*delta,cy+(y-height/2)*delta);
}
$('in').onclick=()=>magnify(1.25);
$('out').onclick=()=>magnify(.8);
$('home').onclick=()=>{zoom=1;move(0,0)};
canvas.addEventListener('wheel',event=>{
  event.preventDefault();
  const delta=event.deltaY*(event.deltaMode?16:1);
  magnify(Math.exp(-delta*(event.ctrlKey ? .01 : .002)),event.clientX,event.clientY);
},{passive:false});
// Safari reports trackpad pinches as gestures instead of wheel events.
let lastScale=1;
canvas.addEventListener('gesturestart',e=>{e.preventDefault();lastScale=1});
canvas.addEventListener('gesturechange',e=>{
  e.preventDefault();
  if(fingers.size<2) magnify(e.scale/lastScale,e.clientX,e.clientY);
  lastScale=e.scale;
});

// Painting is a separate layer, so changing a palette preserves hand-painted hats.
let painting=false,space=false,stroke=null;
function setTool(on){
  painting=on;
  $('pan').setAttribute('aria-pressed',!on);
  $('paint').setAttribute('aria-pressed',on);
  $('brushes').hidden=!on;
  canvas.classList.toggle('paint',on);
}
$('pan').onclick=()=>setTool(false);
$('paint').onclick=()=>setTool(true);
function tileAt(px,py){
  const x=cx+(px-width/2)/(base*zoom),y=cy+(py-height/2)/(base*zoom);
  let tile;
  visit(x,y,x,y,(path,g,id,tx,ty,other,points,assigned)=>{
    if(ctx.isPointInPath(path,x-tx,y-ty)){
      const index=colorIndex(g,id,other,points,assigned);
      tile={id,index:mode.value==='angle'?Math.round(index)%labels.angle.length:index};
    }
  });
  return tile;
}
function dab(px,py){
  const color=$('brush').value,id=tileAt(px,py)?.id;
  if(id===undefined||painted.get(id)===color) return;
  if(!stroke.has(id)) stroke.set(id,painted.get(id));
  painted.set(id,color);
  drawSoon();
}
function remember(changes){
  if(changes.size) historyStack.push(changes);
  if(historyStack.length>100) historyStack.shift();
  $('undo').disabled=!historyStack.length;
  $('clear').disabled=!painted.size;
}
function restore(changes){
  for(const [id,color] of changes) color?painted.set(id,color):painted.delete(id);
  drawSoon();
}
$('undo').onclick=()=>{
  restore(historyStack.pop());
  remember(new Map());
};
$('clear').onclick=()=>{
  const old=new Map(painted);
  painted.clear();
  remember(old);
  drawSoon();
};
const fingers=new Map();
function gesture(){
  const [p,q]=fingers.values();
  if(!q) return [p.x,p.y,0];
  return [(p.x+q.x)/2,(p.y+q.y)/2,Math.hypot(p.x-q.x,p.y-q.y)];
}
function finishStroke(cancel=false){
  if(!stroke) return;
  if(cancel) restore(stroke);
  else remember(stroke);
  stroke=null;
}
canvas.onpointerdown=e=>{
  if(e.button>1) return;
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(fingers.size===1 && painting && !space && e.button===0){
    stroke=new Map();
    dab(e.clientX,e.clientY);
  }else{
    finishStroke(true);
    canvas.classList.add('drag');
  }
};
let current;
function highlight(swatch){
  if(current===swatch) return;
  current?.classList.remove('current');
  current=swatch;
  current?.classList.add('current');
}
canvas.onpointerleave=()=>highlight();
canvas.onpointermove=e=>{
  if(!fingers.has(e.pointerId)){
    const tile=tileAt(e.clientX,e.clientY);
    const swatch=tile&&(mode.value==='minimum'||!painted.has(tile.id))?$('swatches').children[tile.index]:undefined;
    highlight(swatch?.control||swatch);
    return;
  }
  highlight();
  const [ox,oy,oldDist]=gesture();
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const [x,y,dist]=gesture(),dx=x-ox,dy=y-oy;
  if(stroke){
    const n=Math.ceil(Math.hypot(dx,dy)/Math.max(2,base*zoom*.2));
    for(let i=1;i<=n;i++) dab(ox+dx*i/n,oy+dy*i/n);
  }else{
    move(cx-dx/(base*zoom),cy-dy/(base*zoom));
    if(oldDist && dist) magnify(dist/oldDist,x,y);
  }
};
canvas.onlostpointercapture=e=>{
  fingers.delete(e.pointerId);
  finishStroke();
  if(!fingers.size) canvas.classList.remove('drag');
};
window.onkeydown=e=>{
  if(e.metaKey||e.ctrlKey){
    if(e.key==='z' && mode.value!=='minimum' && historyStack.length){e.preventDefault();$('undo').click()}
    return;
  }
  if(e.target.matches('input,select')) return;
  switch(e.key.toLowerCase()){
    case 'h':setTool(false);break;
    case 'b':setTool(true);break;
    case '=':case '+':magnify(1.25);break;
    case '-':magnify(.8);break;
    case '0':$('home').click();break;
    case ' ':space=true;break;
  }
};
window.onkeyup=e=>{if(e.key===' ') space=false};
window.onblur=()=>{space=false};
window.onresize=resize;
resize();
loadPalette();
window.quiltOutput={
  pattern,preview,pieceColor,setOrientations,
  closePreview:()=>minimum?.restore?.(),
  view:()=>({cx,cy,s:base*zoom,width,height,minS:base*minZoom,maxS:base*16,limit:1e5}),
  render:(c,x,y,scale,s=base*zoom)=>render(c,x,y,scale,scale,scale/s,s/base)
};
const printUI=document.createElement('script');
printUI.src='print.js';
document.head.append(printUI);
}
