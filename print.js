'use strict';
(async function mountPrint(source){
  const css=document.createElement('link'),paperStyle=document.createElement('style');
  css.rel='stylesheet';css.href='print.css';
  document.head.append(css,paperStyle);
  const load=src=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=src;script.onload=resolve;script.onerror=reject;
    document.head.append(script);
  });
  await Promise.all(['print-shapes.js','print-layout.js','print-guide.js','print-stl.js','vendor/clipper.min.js'].map(load));

  if(source.pattern?.build)source.setOrientations(PrintShapes.orientations(source.pattern));
  const $=id=>document.getElementById(id);
  // Portrait dimensions in millimeters, shared by layout and the print stylesheet.
  const paperSizes={letter:[215.9,279.4],a4:[210,297],a3:[297,420],a2:[420,594],a1:[594,841],a0:[841,1189]};
  function dimension(side,axis,id){
    return `<div class="dimension ${side}">
      <label title="Edit finished ${axis} in inches">
        <input id="${id}" data-axis="${axis}" type="number" min="0.001" step="any" inputmode="decimal"
          aria-label="Finished ${axis} in inches, ${side}"> in
      </label>
    </div>`;
  }
  const widths=`
    <option value=".125">⅛ in</option>
    <option value=".25" selected>¼ in</option>
    <option value=".375">⅜ in</option>
    <option value=".5">½ in</option>
    <option value=".625">⅝ in</option>`;
  const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1"/></svg>';
  document.body.insertAdjacentHTML('beforeend',`
    <button class="panel" id="printOpen" aria-label="Print" title="Print pattern, templates or 3D stencils">${icon}<span>Print</span></button>
    <dialog id="printOptions" aria-labelledby="printHeading">
      <div id="printTitle">
        <h2 id="printHeading">Print · ${document.title}</h2>
        <button id="printClose" aria-label="Close print options"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </div>
      <div id="printMain">
        <div id="printArea">
          <div class="printRow" id="printTools">
            <div role="group" aria-label="Drag tool">
              <button id="printSelect" aria-pressed="true"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" stroke-dasharray="3 4"/></svg>Select</button>
              <button id="printPan" aria-pressed="false">${$('pan').querySelector('svg').outerHTML}Pan</button>
            </div>
            <div role="group" aria-label="Pattern zoom">
              <button id="printOut" aria-label="Zoom pattern out" title="Zoom out">${$('out').innerHTML}</button>
              <output id="printZoom"></output>
              <button id="printIn" aria-label="Zoom pattern in" title="Zoom in">${$('in').innerHTML}</button>
              <button id="printHome" aria-label="Reset pattern view" title="Reset pattern view">${$('home').innerHTML}</button>
            </div>
            <button class="printLink" id="printFull">Full view</button>
          </div>
          <p id="printDragHint"></p>
          <div id="printStage"><div id="printCrop">
            <canvas id="printImage"></canvas>
            <div id="printMask"><div id="printRect"></div></div>
            <div id="printMeasures">
              ${dimension('top','width','printWidth')}
              ${dimension('bottom','width','printWidthBottom')}
              ${dimension('left','height','printHeight')}
              ${dimension('right','height','printHeightRight')}
            </div>
            <i data-handle="nw"></i><i data-handle="ne"></i><i data-handle="se"></i><i data-handle="sw"></i>
            <i data-handle="move"><svg viewBox="0 0 24 24"><path d="M3 12h18M12 3v18M6 9l-3 3 3 3m12-6 3 3-3 3M9 6l3-3 3 3M9 18l3 3 3-3"/></svg></i>
          </div></div>
          <div id="printSize">
            <label for="pieceScale">Scale</label>
            <input id="pieceScale" type="range" min="-4" max="4" step=".01" value="0">
          </div>
          <div id="pieceSettings" class="printRow">
            <label class="printCheck"><input type="checkbox" id="printAllowance" checked>Seam allowance</label>
            <select id="printSeam" aria-label="Seam allowance width">${widths}</select>
          </div>
          <div class="pieceDimensions" id="pieceDimensions"></div>
          <div id="printShapes" class="piecePreviews" aria-labelledby="pieceDimensions"></div>
        </div>
        <div id="printConfig">
          <section id="paperOptions" aria-labelledby="paperHeading">
            <h3 id="paperHeading">Print</h3>
            <label class="printRow">Paper size<select id="printPaper"></select></label>
            <label class="printCheck"><input type="checkbox" id="printDesign" checked>Selected design</label>
            <div id="printMode" class="printSwitch" role="radiogroup" aria-label="Selected design output">
              <label><input type="radio" name="designMode" id="printToScale">To scale</label>
              <label><input type="radio" name="designMode" id="printAsImage" checked>Image only</label>
            </div>
            <label class="printCheck"><input type="checkbox" id="printGuide" checked>Lettered assembly guide</label>
            <label class="printCheck"><input type="checkbox" id="printTemplates" checked>Tracing templates</label>
            <div class="printRow printAction">
              <output id="printInfo"></output>
              <button id="printNow">${icon} Print</button>
            </div>
          </section>
          <section id="stlOptions" aria-labelledby="stlHeading">
            <h3 id="stlHeading">3D print</h3>
            <label class="printRow">Piece<select id="stlPiece"></select></label>
            <label class="printRow">Thickness (mm)<input id="stlThickness" type="number" value="2" min=".1" step=".1" inputmode="decimal"></label>
            <label class="printRow">Piece labels<select id="stlLabels">
              <option value="raised">Raised</option>
              <option value="inset">Inset</option>
              <option value="off">Off</option>
            </select></label>
            <div class="printRow printAction">
              <output id="stlInfo"></output>
              <button id="stlDownload">Download STL</button>
            </div>
          </section>
        </div>
      </div>
    </dialog>
    <div id="printSheets"></div>`);

  const {Path,shape,intersects}=PrintShapes;
  for(const key of Object.keys(paperSizes))
    $('printPaper').add(new Option(key==='letter'?'US Letter':key.toUpperCase(),key));
  const dialog=$('printOptions'),crop=$('printCrop'),image=$('printImage'),sheets=$('printSheets');
  const slider=$('pieceScale'),measures=$('printMeasures'),sizeInputs=measures.querySelectorAll('input');
  const design=$('printDesign'),guide=$('printGuide'),templates=$('printTemplates'),go=$('printNow');
  const allowance=$('printAllowance'),seamWidth=$('printSeam');
  const pieceChoice=$('stlPiece');
  const thickness=$('stlThickness'),download=$('stlDownload');
  let view,original,rect,area,drag,scale=1,selected=[],cutPieces=[],plan,stlPlan;
  const fixed=n=>String(+n.toFixed(3));

  // Collect one template per shape in the full selection. When lettering a
  // sheet, visit every copy using the same keys, regardless of page order.
  let repeat;
  function shapesIn({x,y,w,h,wholePatch},mark){
    const pattern=source.pattern,found=new Map();
    if(pattern?.build){
      if(!repeat){
        repeat=[];
        pattern.build(Object.assign((points,group)=>repeat.push({...shape(points),group,index:repeat.length}),{Path}));
      }
      const W=pattern.width,H=pattern.height;
      for(const p of repeat){
        if(!p.rings.length || found.has(p.key))continue;
        copies:for(let j=Math.ceil((y-p.y-p.h)/H);j<=(y+h-p.y)/H;j++)
          for(let i=Math.ceil((x-p.x-p.w)/W);i<=(x+w-p.x)/W;i++){
            const u=x-i*W,v=y-j*H;
            if(mark){mark(p.key,p.rings,i*W,j*H,source.pieceColor(p.group,i+':'+j+':'+p.index,(i+j)&1,p.index));continue}
            if(intersects(p,u,v,u+w,v+h)){found.set(p.key,p);break copies}
          }
      }
    }else if(pattern?.visit){
      pattern.visit(x,y,x+w,y+h,(points,g,id,kind,size=kind,minimum)=>{
        if(mark)return mark(kind,[points],0,0,source.pieceColor(g,id,size,points,minimum));
        if(found.has(kind))return;
        const p=shape(points);
        if(intersects(p,x,y,x+w,y+h))found.set(kind,p);
      },wholePatch);
    }else{
      const oriented=new Map();
      HatGeometry.visit(x,y,x+w,y+h,(a,b,c,d,u,v,type,slot)=>{
        const mirror=type==='H1';
        if(found.has(mirror))return;
        const k=[a,b,mirror].join();
        if(!oriented.has(k))oriented.set(k,shape(HatGeometry.vertices.map(([i,j])=>[a*i+c*j,b*i+d*j])));
        if(mark)return mark(mirror,oriented.get(k).rings,u,v,source.pieceColor(a,b,u,v,type,slot));
        if(intersects(oriented.get(k),x-u,y-v,x+w-u,y+h-v))
          found.set(mirror,shape(HatGeometry.vertices.map(([i,j])=>[i,mirror?-j:j])));
      });
    }
    return Array.from(found,([templateKey,p])=>({...p,templateKey}));
  }

  function previewShapes(seam){
    const dimensions=value=>`<b>${fixed(value)} in</b><span>${fixed(value*25.4)} mm</span>`;
    $('pieceDimensions').textContent=seam?'Overall size including seam allowance':'Overall size without seam allowance';
    $('printShapes').replaceChildren(...cutPieces.flatMap((p,i)=>{
      if(!p)return [];
      const figure=document.createElement('figure');
      const letter=PrintLayout.letter(i);
      const shape=`<svg viewBox="0 0 ${p.width} ${p.height}" style="overflow:visible">
        <path d="${PrintStl.preview(p,!!seam)}" stroke-width="1.25" vector-effect="non-scaling-stroke"/>
        </svg>`;
      // Match the measurement guides to the outer cut path, including pointed corners.
      const factor=Math.min(68/p.width,48/p.height);
      figure.innerHTML=`<div class="pieceDiagram">
        <b>${letter}</b>
        <div class="pieceBounds" style="width:${p.width*factor}px;height:${p.height*factor}px">${shape}</div>
      </div>
      <figcaption>
        <span>Width</span>${dimensions(p.width)}
        <span>Height</span>${dimensions(p.height)}
      </figcaption>`;
      return figure;
    }));
  }
  function report(message){
    $('printInfo').textContent=message;
    go.disabled=!plan;
  }
  function reportStencil(message){
    $('stlInfo').textContent=message;
    download.disabled=!stlPlan;
  }
  function measure(){
    if(!scale)return;
    const {l,t,r,b}=rect;
    const width=fixed((r-l)*view.width*scale/view.s),height=fixed((b-t)*view.height*scale/view.s);
    slider.setAttribute('aria-valuetext',width+' by '+height+' inches finished');
    for(const input of sizeInputs){
      if(document.activeElement!==input)input.value=input.dataset.axis==='width'?width:height;
      input.style.width=Math.max(1,input.value.length)+'ch';
    }
  }
  function showScale(){
    measure();
    // Equal slider distances double the physical size of every piece.
    const position=Math.log2(scale);
    slider.min=Math.min(+slider.min,Math.floor(position));
    slider.max=Math.max(+slider.max,Math.ceil(position));
    slider.value=position;
  }
  function stencilLayout(){
    stlPlan=null;
    const all=selected.length>1 && pieceChoice.value==='',first=Number(pieceChoice.value);
    const shapes=all?selected:selected.slice(first,first+1);
    const pieces=all?cutPieces:cutPieces.slice(first,first+1);
    download.textContent=all?'Download ZIP':'Download STL';
    if(!shapes.length)return reportStencil('Select an area containing a piece.');
    if(!Number.isFinite(scale)||scale<=0)return reportStencil('Enter a positive size.');
    if(shapes.some(p=>Math.max(p.w,p.h)*scale>10000))return reportStencil('Choose a smaller stencil size.');
    if(!thickness.validity.valid||!thickness.value)return reportStencil('Enter a thickness in steps of 0.1 mm.');
    const title=source.pattern?.alternate&&$('mode').value==='alternate'?source.pattern.alternate.name:document.title;
    stlPlan={pieces,first,thickness:thickness.valueAsNumber,outline:allowance.checked,labels:$('stlLabels').value,title};
    reportStencil(pieces.length===1?'1 STL file':pieces.length+' STL files in a ZIP');
  }
  function layout(){
    showScale();
    const seam=allowance.checked?Number(seamWidth.value):0;
    seamWidth.disabled=!seam;
    const paper=$('printPaper').value;
    const [pw,ph]=paperSizes[paper].map(mm=>mm/25.4);
    // Both exports use the same cut paths. Skip sizes beyond both output limits.
    const maxSize=Math.max(10000,500*Math.hypot(pw,ph));
    cutPieces=selected.map(p=>Math.max(p.w,p.h)*scale<=maxSize?PrintLayout.piece(p,scale,seam):null);
    previewShapes(seam);
    stencilLayout();
    plan=null;
    const imageOnly=design.checked && $('printAsImage').checked;
    $('printMode').hidden=!design.checked;
    if(!design.checked && !guide.checked && !templates.checked)return report('Choose what to print.');
    const tooLarge='Over 500 sheets. Choose a smaller size or a larger selection.';
    if(templates.checked && selected.some(p=>Math.max(p.w,p.h)*scale>500*Math.hypot(pw,ph)))
      return report(tooLarge);
    const pieces=templates.checked?cutPieces:[];
    function option(landscape){
      // Half-inch margins, a measured header and a little rounding clearance.
      const bw=(landscape?ph:pw)-1.04,bh=(landscape?pw:ph)-2.36;
      const designScale=imageOnly?Math.min(bw/area.w,(bh+1.32)/area.h):scale;
      const w=designScale*area.w,h=designScale*area.h;
      const cols=imageOnly?1:Math.ceil(w/bw-1e-9),rows=imageOnly?1:Math.ceil(h/bh-1e-9);
      const layout=PrintLayout.arrange(pieces,bw,bh);
      const count=(design.checked?cols*rows:0)+Number(guide.checked)+layout.count;
      return {landscape,bw,bh,w,h,cols,rows,designScale,layout,count};
    }
    const preferWide=area.w>area.h;
    let choice=option(preferWide);
    if(choice.layout.count>1||choice.cols*choice.rows>1){
      const other=option(!preferWide);
      if(other.count<choice.count || (other.count===choice.count &&
         other.layout.split.length<choice.layout.split.length))choice=other;
    }
    const {landscape,bw,bh,w,h,cols,rows,designScale,layout:placement,count}=choice;
    if((design.checked && cols*rows>500) || placement.split.some(t=>t.cols*t.rows>500))
      return report(tooLarge);
    if(!count)return report('Select an area containing a piece.');
    const templateNote=seam?
      seamWidth.selectedOptions[0].text+' allowance · Solid cut line · Dashed stitch line · Finished sizes · Print at actual size':
      'Finished size · No seam allowance · Print at actual size';
    plan={paper,landscape,bw,bh,w,h,cols,rows,pieces,placement,count,imageOnly,designScale,templateNote};
    report(count+' sheet'+(count===1?'':'s')+' · '+(landscape?'Landscape':'Portrait'));
  }
  function select(){
    const {cx,cy,s,width,height}=view;
    area={x:cx+(rect.l-.5)*width/s,y:cy+(rect.t-.5)*height/s,
      w:(rect.r-rect.l)*width/s,h:(rect.b-rect.t)*height/s};
    const previous=pieceChoice.value===''?null:selected[Number(pieceChoice.value)];
    selected=shapesIn(area);
    pieceChoice.replaceChildren(...selected.map((p,i)=>new Option('Piece '+PrintLayout.letter(i),i)));
    if(selected.length>1)pieceChoice.add(new Option('All pieces',''),0);
    const index=selected.findIndex(p=>p.templateKey===previous?.templateKey);
    pieceChoice.value=selected.length===1?'0':index<0?'':String(index);
    pieceChoice.disabled=selected.length<2;
    layout();
  }
  function box(){
    const {l,t,r,b}=rect,percent=n=>n*100+'%';
    Object.assign($('printRect').style,{left:percent(l),top:percent(t),width:percent(r-l),height:percent(b-t)});
    for(const [key,value] of Object.entries({l,t,r:1-r,b:1-b}))
      measures.style.setProperty('--'+key,percent(value));
    measure();
    for(const node of crop.querySelectorAll('i')){
      const key=node.dataset.handle,mid=key==='move';
      node.style.left=percent(mid?(l+r)/2:key.includes('w')?l:r);
      node.style.top=percent(mid?(t+b)/2:key.includes('n')?t:b);
      node.hidden=mid && (r-l>.999&&b-t>.999 || (r-l)*crop.clientWidth<58 || (b-t)*crop.clientHeight<58);
    }
  }
  function full(){
    rect={l:0,t:0,r:1,b:1};
    setPan(false);
    box();select();
  }
  function sizeCrop(){
    const ratio=view.width/view.height;
    const maxH=innerWidth<=740 ? innerHeight*.34 : Math.max(190,innerHeight*.94-465);
    crop.style.width=Math.min(crop.parentElement.clientWidth-76,ratio*maxH)+'px';
    crop.style.aspectRatio=String(ratio);
  }
  const clamp=(n,max=1)=>Math.max(0,Math.min(max,n));
  let vertices;
  function snapVertex(u,v,halfW=0,halfH=0){
    const {cx,cy,s,width,height}=view;
    const w=width/s,h=height/s,left=cx-w/2,top=cy-h/2;
    const x=left+u*w,y=top+v*h;
    // A snapped center must leave room for the whole selection.
    const minX=left+w*halfW,maxX=left+w*(1-halfW);
    const minY=top+h*halfH,maxY=top+h*(1-halfH);
    let best=Infinity,point=[u,v];
    function consider(a,b){
      if(a<minX-1e-9||a>maxX+1e-9||b<minY-1e-9||b>maxY+1e-9)return;
      const d=(a-x)**2+(b-y)**2;
      if(d<best){
        best=d;
        point=[clamp((a-left)/w),clamp((b-top)/h)];
      }
    }
    if(repeat){
      // Keep arc endpoints, without the intermediate samples used for printing.
      if(!vertices){
        class Corners extends Path{
          arc(x,y,r,a,b){
            this.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));
            this.lineTo(x+r*Math.cos(b),y+r*Math.sin(b));
          }
        }
        vertices=[];
        source.pattern.build(Object.assign(p=>{
          for(const ring of p.rings||[p])vertices.push(...ring);
        },{Path:Corners}));
      }
      // Only the nearest visible copy of each vertex can win.
      const {width:W,height:H}=source.pattern;
      function copy(value,target,start,end,period){
        const first=Math.ceil((start-value-1e-9)/period);
        const last=Math.floor((end-value+1e-9)/period);
        return value+period*Math.max(first,Math.min(last,Math.round((target-value)/period)));
      }
      for(const [a,b] of vertices)consider(copy(a,x,minX,maxX,W),copy(b,y,minY,maxY,H));
    }else{
      // For nonrepeating patterns, expand locally until no closer vertex
      // can lie outside the search box, even at the widest zoom.
      for(let r=1;;r*=2){
        const l=Math.max(minX,x-r),t=Math.max(minY,y-r);
        shapesIn({x:l,y:t,w:Math.min(maxX,x+r)-l,h:Math.min(maxY,y+r)-t},(_,rings,tx,ty)=>{
          for(const ring of rings)for(const [a,b] of ring)consider(a+tx,b+ty);
        });
        if(best<=r*r||r>=Math.max(maxX-minX,maxY-minY))break;
      }
    }
    return point;
  }
  const fingers=new Map();
  let frame=0,panning=false;
  function setPan(on){
    panning=on;
    crop.classList.toggle('panning',on);
    $('printPan').setAttribute('aria-pressed',on);
    $('printSelect').setAttribute('aria-pressed',!on);
    $('printDragHint').textContent=on?
      'Drag the pattern under the fixed selection. Scroll or pinch to zoom.':
      'Drag to select. Hold Shift while dragging a corner or the center to snap to a vertex.';
  }
  function updateZoom(){
    $('printZoom').value=Number((100*view.s/original.s).toFixed(1))+'%';
    $('printOut').disabled=view.s<=view.minS;
    $('printIn').disabled=view.s>=view.maxS;
  }
  function drawView(){
    frame=0;
    const {cx,cy,s,width}=view;
    source.preview(image.getContext('2d'),cx,cy,s*image.width/width,s);
    updateZoom();
    if(!fingers.size)select();
  }
  function refresh(){
    if(!frame)frame=requestAnimationFrame(drawView);
  }
  // The crop stays in screen coordinates. Anchor the same pattern point under
  // the cursor (or pinch midpoint) as the independent print view moves.
  function navigate(factor,[x,y]=[(rect.l+rect.r)/2,(rect.t+rect.b)/2],[u,v]=[x,y]){
    if(drag)return;
    if(measures.contains(document.activeElement))document.activeElement.blur();
    if(!panning)setPan(true);
    const {s,width,height,limit}=view;
    const next=Math.max(view.minS,Math.min(view.maxS,s*factor));
    const bound=n=>Math.max(-limit,Math.min(limit,n));
    view.cx=bound(view.cx+width*((x-.5)/s-(u-.5)/next));
    view.cy=bound(view.cy+height*((y-.5)/s-(v-.5)/next));
    view.s=next;
    measure();
    refresh();
  }
  $('printSelect').onclick=()=>setPan(false);
  $('printPan').onclick=()=>setPan(true);
  $('printOut').onclick=()=>navigate(.8);
  $('printIn').onclick=()=>navigate(1.25);
  $('printHome').onclick=()=>{
    view={...original};
    refresh();
  };
  function pointer(e){
    const b=crop.getBoundingClientRect();
    return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height];
  }
  crop.addEventListener('wheel',e=>{
    e.preventDefault();
    navigate(Math.exp(-e.deltaY*(e.deltaMode?16:1)*(e.ctrlKey ? .01 : .002)),pointer(e));
  },{passive:false});
  let lastScale;
  crop.addEventListener('gesturestart',e=>{e.preventDefault();lastScale=1});
  crop.addEventListener('gesturechange',e=>{
    e.preventDefault();
    if(fingers.size<2)navigate(e.scale/lastScale,pointer(e));
    lastScale=e.scale;
  });
  function gesture(){
    const [[x,y],[u,v]=[x,y]]=fingers.values();
    return {center:[(x+u)/2,(y+v)/2],distance:Math.hypot((x-u)*view.width,(y-v)*view.height)};
  }
  crop.onpointerdown=e=>{
    if(e.button!==0 || fingers.size>=2 || measures.contains(e.target))return;
    if(measures.contains(document.activeElement))document.activeElement.blur();
    e.preventDefault();
    crop.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,pointer(e));
    if(fingers.size===2){
      if(drag){rect=drag.start;drag=null;box()}
      setPan(true);
    }
    if(panning){crop.classList.add('grabbing');return}
    const key=e.target.closest('[data-handle]')?.dataset.handle;
    let [x,y]=fingers.get(e.pointerId);
    if(key && key!=='move'){
      x=key.includes('w')?rect.r:rect.l;
      y=key.includes('n')?rect.b:rect.t;
    }
    drag={x,y,start:rect,move:key==='move',fresh:!key};
  };
  crop.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    const before=gesture(),point=pointer(e);
    fingers.set(e.pointerId,point);
    if(!drag){
      const after=gesture();
      navigate(before.distance?after.distance/before.distance:1,before.center,after.center);
      return;
    }
    resizeSelection(point,e.shiftKey);
  };
  function resizeSelection(point,shift){
    const {x,y,start,move,fresh}=drag;
    let u=clamp(point[0]),v=clamp(point[1]);
    if(move){
      const w=start.r-start.l,h=start.b-start.t;
      let l=clamp(start.l+u-x,1-w),t=clamp(start.t+v-y,1-h);
      if(shift){
        const [cx,cy]=snapVertex(l+w/2,t+h/2,w/2,h/2);
        l=clamp(cx-w/2,1-w);t=clamp(cy-h/2,1-h);
      }
      rect={l,t,r:l+w,b:t+h};
    }else{
      if(shift&&!fresh)[u,v]=snapVertex(u,v);
      rect={l:Math.min(x,u),t:Math.min(y,v),r:Math.max(x,u),b:Math.max(y,v)};
    }
    box();
  }
  function shiftSnap(e){
    if(e.key==='Shift'&&!e.repeat&&drag&&!drag.fresh)
      resizeSelection(fingers.values().next().value,e.shiftKey);
  }
  window.addEventListener('keydown',shiftSnap,true);
  window.addEventListener('keyup',shiftSnap,true);
  crop.onpointerup=crop.onpointercancel=crop.onlostpointercapture=e=>{
    if(!fingers.delete(e.pointerId) || fingers.size)return;
    crop.classList.remove('grabbing');
    if(!drag){refresh();return}
    if(e.type==='pointercancel'||(rect.r-rect.l)*crop.clientWidth<6||(rect.b-rect.t)*crop.clientHeight<6)rect=drag.start;
    else if(drag.fresh && rect!==drag.start)setPan(true);
    drag=null;box();select();
  };
  for(const input of sizeInputs){
    input.onfocus=()=>input.select();
    input.oninput=()=>{
      if(!input.validity.valid||!input.value){
        plan=stlPlan=null;
        reportStencil('Enter a positive finished size.');
        return report('Enter a positive finished size.');
      }
      scale=input.valueAsNumber/(input.dataset.axis==='width'?area.w:area.h);
      layout();
    };
    input.onblur=()=>{if(!input.validity.valid||!input.value)layout();else measure()};
  }
  slider.oninput=()=>{
    scale=2**slider.valueAsNumber;
    layout();
  };
  for(const input of [$('printPaper'),design,guide,templates,$('printMode'),allowance,seamWidth])
    input.onchange=layout;
  pieceChoice.onchange=$('stlLabels').onchange=stencilLayout;
  thickness.oninput=stencilLayout;
  $('printFull').onclick=full;
  function open(){
    if(dialog.open)return;
    const canvas=$('field');
    original=source.view();
    view={...original};
    updateZoom();
    image.width=canvas.width;image.height=canvas.height;
    image.getContext('2d').drawImage(canvas,0,0);
    dialog.showModal();
    sizeCrop();full();
    $('printMain').scrollTop=$('printArea').scrollTop=$('printConfig').scrollTop=0;
  }
  $('printOpen').onclick=open;
  $('printClose').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    cancelAnimationFrame(frame);frame=0;
    source.closePreview?.();
    fingers.clear();crop.classList.remove('grabbing');
    drag=null;image.width=1;
  };
  window.addEventListener('resize',()=>{if(dialog.open){sizeCrop();box()}});
  window.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='p'){
      e.preventDefault();
      if(dialog.open)go.click();else open();
    }
    if(dialog.open)e.stopImmediatePropagation();
  },true);

  function sheet(body,label,note){
    const page=document.createElement('article');
    page.style.width=plan.bw+'in';
    page.innerHTML=`<div class="paperHead">
      <div><strong>${document.title}</strong>${label}<br><small>${note}</small></div>
      <small>Sheet ${sheets.childElementCount+1} of ${plan.count}</small>
      </div><div class="paperBody" style="height:${plan.bh}in"></div>`;
    page.lastChild.append(body);
    sheets.append(page);
  }
  function designImage(col,row){
    const {cols,rows,w,h}=plan;
    const pw=w/cols,ph=h/rows,dw=area.w/cols,dh=area.h/rows;
    const out=document.createElement('canvas');
    // Bound raster memory on poster sizes. Guides and templates stay vector.
    const dpi=Math.min(240,Math.sqrt(16e6/(pw*ph)));
    out.width=Math.max(1,Math.round(dpi*pw));
    out.height=Math.max(1,Math.round(dpi*ph));
    const context=out.getContext('2d'),p=source.pattern;
    const density=repeat?repeat.length/(p.width*p.height):p?1.4:1/13.856;
    if(dw*dh*density>80000){
      // At very low zoom the viewer already has a cached, antialiased image.
      const sw=(rect.r-rect.l)*image.width/cols,sh=(rect.b-rect.t)*image.height/rows;
      context.drawImage(image,rect.l*image.width+col*sw,rect.t*image.height+row*sh,sw,sh,0,0,out.width,out.height);
    }else{
      source.render(context,area.x+(col+.5)*dw,area.y+(row+.5)*dh,dpi*plan.designScale,view.s);
    }
    const img=new Image();
    img.style.width=pw+'in';img.style.height=ph+'in';
    img.src=out.toDataURL();
    out.width=1;
    return img;
  }
  function cleanup(){
    document.body.classList.remove('printReady');
    sheets.replaceChildren();
    paperStyle.textContent='';
  }
  window.addEventListener('afterprint',cleanup);
  let exporter;
  download.onclick=async()=>{
    if(fingers.size)return;
    if(frame){cancelAnimationFrame(frame);drawView()}
    if(!stlPlan||download.disabled)return;
    const current=stlPlan;
    download.disabled=true;
    try{
      exporter??=Promise.all(['vendor/earcut.min.js','vendor/fflate.min.js','print-labels.js'].map(load));
      await exporter;
      if(!dialog.open||stlPlan!==current)return;
      const {short,missing}=PrintStl.download(current);
      if(short.length||missing.length)reportStencil([
        short.length&&'Shortened labels on '+short.join(', '),
        missing.length&&'Too small to label '+missing.join(', ')
      ].filter(Boolean).join(' · '));
    }catch(error){
      exporter=null;
      reportStencil('Could not export the stencil. Check the size or try a different allowance.');
      console.error(error);
    }finally{if(stlPlan===current)download.disabled=false}
  };
  go.onclick=async()=>{
    if(fingers.size)return;
    if(frame){cancelAnimationFrame(frame);drawView()}
    if(!plan||go.disabled)return;
    go.disabled=true;
    const {paper,landscape,cols,rows,pieces,placement,imageOnly}=plan;
    const [short,long]=paperSizes[paper];
    const [width,height]=landscape?[long,short]:[short,long];
    paperStyle.textContent=`@page{size:${width}mm ${height}mm;margin:.5in}`;
    sheets.replaceChildren();
    const dimensions=fixed(area.w*scale)+' × '+fixed(area.h*scale)+' in';
    try{
      if(imageOnly){
        const page=document.createElement('article');
        page.className='imageOnly';
        page.style.height=(plan.bh+1.32)+'in';
        page.append(designImage(0,0));
        sheets.append(page);
      }else if(design.checked){
        for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
          const note=cols*rows>1?`Row ${r+1}/${rows} · Column ${c+1}/${cols} · Trim at the border and join.`:'';
          sheet(designImage(c,r),'Selected design · '+dimensions,note);
        }
      }
      if(guide.checked){
        const {svg,caption}=PrintGuide.make(source.pattern,repeat,selected,area,shapesIn,plan.bw,plan.bh);
        sheet(svg,'Assembly guide · '+caption,source.pattern?.guideNote||
          'Match each letter to its tracing template. Guide shown for placement only.');
      }
      for(const svg of PrintLayout.pagesFor(pieces,plan.bw,plan.bh,placement))
        sheet(svg,'Tracing templates · '+dimensions+' design',plan.templateNote);
      await Promise.all(Array.from(sheets.querySelectorAll('img'),i=>i.decode()));
      if(!dialog.open){cleanup();return}
      document.body.classList.add('printReady');
      window.print();
    }catch(error){
      cleanup();
      report('Could not prepare these sheets. Try a smaller print size.');
      console.error(error);
    }finally{go.disabled=false}
  };
})(window.quiltOutput);
