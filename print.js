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
  await Promise.all(['print-shapes.js','print-layout.js','print-guide.js','vendor/clipper.min.js'].map(load));

  if(source.pattern?.build)source.setOrientations(PrintShapes.orientations(source.pattern));
  const $=id=>document.getElementById(id);
  // Portrait dimensions in millimeters, shared by layout and the print stylesheet.
  const paperSizes={letter:[215.9,279.4],a4:[210,297],a3:[297,420],a2:[420,594],a1:[594,841],a0:[841,1189]};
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
          <div class="printRow"><h3>Print area</h3><button class="printLink" id="printFull">Full view</button></div>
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
          </div>
          <p id="printDragHint"></p>
          <div id="printCrop">
            <canvas id="printImage"></canvas>
            <div id="printMask"><div id="printRect"></div></div>
            <i data-handle="nw"></i><i data-handle="ne"></i><i data-handle="se"></i><i data-handle="sw"></i>
            <i data-handle="move"><svg viewBox="0 0 24 24"><path d="M3 12h18M12 3v18M6 9l-3 3 3 3m12-6 3 3-3 3M9 6l3-3 3 3M9 18l3 3 3-3"/></svg></i>
          </div>
          <div id="printTray"><h3 id="printShapeCount"></h3><div id="printShapes"></div></div>
        </div>
        <div id="printConfig">
          <div class="printSwitch" id="printFormat" role="radiogroup" aria-label="Output">
            <label><input type="radio" name="format" id="printSheetsMode" checked>Paper</label>
            <label><input type="radio" name="format" id="printStl">3D print · STL</label>
          </div>
          <div id="paperOptions">
            <h3>Include</h3>
            <label class="printCheck"><input type="checkbox" id="printDesign" checked>Selected design</label>
            <div id="printMode" class="printSwitch" role="radiogroup" aria-label="Selected design output">
              <label><input type="radio" name="designMode" id="printToScale" checked>To scale</label>
              <label><input type="radio" name="designMode" id="printAsImage">Image only</label>
            </div>
            <label class="printCheck"><input type="checkbox" id="printGuide" checked>Lettered assembly guide</label>
            <label class="printCheck"><input type="checkbox" id="printTemplates" checked>Tracing templates</label>
          </div>
          <div id="stlOptions" hidden>
            <h3>Stencil style</h3>
            <div id="stlStyle" class="printSwitch" role="radiogroup" aria-label="Stencil style">
              <label><input type="radio" name="stencil" id="stlSolid">Solid</label>
              <label><input type="radio" name="stencil" id="stlOutline" checked>Outline</label>
            </div>
            <label class="printRow">Piece<select id="stlPiece"></select></label>
            <label class="printRow">Thickness (mm)<input id="stlThickness" type="number" value="2" min=".1" step=".1" inputmode="decimal"></label>
          </div>
          <div id="printTraceOptions">
            <div class="printRow">
              <label class="printCheck"><input type="checkbox" id="printAllowance">Seam allowance</label>
              <label class="printCheck" hidden><input type="checkbox" id="stlAllowance" checked>Seam allowance</label>
              <span id="stlWidthLabel" hidden>Seam allowance</span>
              <select id="printSeam" aria-label="Seam allowance width" disabled>
                <option value=".125">⅛ in</option>
                <option value=".25" selected>¼ in</option>
                <option value=".375">⅜ in</option>
                <option value=".5">½ in</option>
                <option value=".625">⅝ in</option>
              </select>
            </div>
            <p id="printTraceHint"></p>
          </div>
          <hr>
          <div class="printRow" id="printSizeHeading"><h3 id="printSizeLabel">Finished size</h3><button id="printFit" class="printLink">Fit to page</button></div>
          <div id="printSize">
            <label>Width (in)<input id="printWidth" type="number" min=".01" step="any" inputmode="decimal"></label>
            <label>Height (in)<input id="printHeight" type="number" min=".01" step="any" inputmode="decimal"></label>
          </div>
          <label class="printRow" id="paperChoice">Paper<select id="printPaper"></select></label>
          <p id="printHint"></p>
        </div>
      </div>
      <div id="printFoot">
        <output id="printInfo"></output>
        <button id="printCancel">Cancel</button><button id="printNow">${icon} Print</button>
        <button id="stlDownload" hidden>Download STL</button>
      </div>
    </dialog>
    <div id="printSheets"></div>`);

  const {Path,shape,intersects}=PrintShapes;
  for(const key of Object.keys(paperSizes))
    $('printPaper').add(new Option(key==='letter'?'US Letter':key.toUpperCase(),key));
  const dialog=$('printOptions'),crop=$('printCrop'),image=$('printImage'),sheets=$('printSheets');
  const widthInput=$('printWidth'),heightInput=$('printHeight');
  const design=$('printDesign'),guide=$('printGuide'),templates=$('printTemplates'),go=$('printNow');
  const allowance=$('printAllowance'),seamWidth=$('printSeam');
  const stencil=$('printStl'),outline=$('stlOutline'),pieceChoice=$('stlPiece');
  const thickness=$('stlThickness'),download=$('stlDownload');
  let view,original,rect,area,drag,scale,fit=true,selected=[],plan;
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

  function previewShapes(pieces,first=0){
    const stl=stencil.checked;
    $('printShapeCount').textContent=pieces.length+(stl?' stencil':' tracing template')+(pieces.length===1?'':'s')+(stl?' · Outside dimensions':'');
    $('printShapes').replaceChildren(...pieces.map((p,i)=>{
      const figure=document.createElement('figure');
      const size=stl?fixed(p.width*25.4)+' × '+fixed(p.height*25.4)+' mm':
        fixed(p.finishedW)+' × '+fixed(p.finishedH)+' in';
      const opening=stl&&outline.checked?p.stitch:'';
      figure.innerHTML=`<svg viewBox="0 0 ${p.width} ${p.height}" style="overflow:visible">
        <path d="${p.cut}${opening}" stroke-width="1.25" vector-effect="non-scaling-stroke"/>
        ${!stl&&p.stitch?`<path d="${p.stitch}" fill="white" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"/>`:''}
        </svg><figcaption><b>${PrintLayout.letter(first+i)}</b> · ${size}</figcaption>`;
      return figure;
    }));
  }
  function report(message){
    $('printInfo').textContent=message;
    go.disabled=!plan||stencil.checked;
    download.disabled=!plan||!stencil.checked;
  }
  function sizeTarget(){
    return stencil.checked && pieceChoice.value!=='' ? selected[Number(pieceChoice.value)] : area;
  }
  function sizeInputs(){
    const target=sizeTarget();
    if(document.activeElement!==widthInput)widthInput.value=fixed(target.w*scale);
    if(document.activeElement!==heightInput)heightInput.value=fixed(target.h*scale);
  }
  function stencilLayout(){
    const seam=outline.checked||$('stlAllowance').checked?Number(seamWidth.value):0;
    seamWidth.disabled=!seam;
    $('stlWidthLabel').hidden=!outline.checked;
    $('stlAllowance').parentElement.hidden=outline.checked;
    $('printTraceHint').textContent=outline.checked?
      'Cut along the outside edge. Trace the inside edge to mark the stitch line.':
      seam?'Cut along the outside edge, including the seam allowance.':'Trace the finished piece without a seam allowance.';
    const all=selected.length>1 && pieceChoice.value==='',first=Number(pieceChoice.value);
    const shapes=all?selected:selected.slice(first,first+1);
    $('printSizeLabel').textContent=all?'Finished design size':'Piece '+PrintLayout.letter(first)+' · finished size';
    $('printHint').textContent='Changing either dimension scales all pieces together. Import the STL in millimeters at 100%.';
    download.textContent=all?'Download ZIP':'Download STL';
    $('printTray').hidden=true;
    if(!shapes.length)return report('Select an area containing a piece.');
    if(!Number.isFinite(scale)||scale<=0)return report('Enter a positive size.');
    sizeInputs();
    if(shapes.some(p=>Math.max(p.w,p.h)*scale>10000))return report('Choose a smaller stencil size.');
    const pieces=shapes.map(p=>PrintLayout.piece(p,scale,seam));
    $('printTray').hidden=false;
    previewShapes(pieces,first);
    if(!thickness.validity.valid||!thickness.value)return report('Enter a thickness in steps of 0.1 mm.');
    plan={pieces,first,thickness:thickness.valueAsNumber,outline:outline.checked};
    report(pieces.length===1?'1 STL file':pieces.length+' STL files in a ZIP');
  }
  function layout(){
    plan=null;
    const stl=stencil.checked;
    $('paperOptions').hidden=$('paperChoice').hidden=$('printFit').hidden=go.hidden=stl;
    $('stlOptions').hidden=download.hidden=!stl;
    allowance.parentElement.hidden=stl;
    $('printTraceOptions').hidden=$('printTray').hidden=!stl&&!templates.checked;
    const imageOnly=design.checked && $('printAsImage').checked;
    const sized=stl||templates.checked || (design.checked && !imageOnly);
    $('printSize').hidden=$('printSizeHeading').hidden=!sized;
    if(stl)return stencilLayout();
    $('printSizeLabel').textContent='Finished size';
    $('stlWidthLabel').hidden=$('stlAllowance').parentElement.hidden=true;
    const seam=templates.checked && allowance.checked?Number(seamWidth.value):0;
    seamWidth.disabled=!seam;
    $('printMode').hidden=!design.checked;
    $('printTraceHint').textContent=seam?
      'Cut on the solid line. Stitch on the dashed line. Labels show finished sizes.':
      'One full outline per distinct piece, including pieces along the edges.';
    $('printHint').textContent=[
      imageOnly?'The image fits one sheet without scale marks.':'',
      guide.checked?'The guide shows how the lettered pieces fit together.':'',
      imageOnly && templates.checked?'Finished size applies to templates only.':'',
      !imageOnly && design.checked && templates.checked?'Design and templates share one scale.':'',
      templates.checked?'Pieces rotate to fit the paper.':'',
      sized?'Large prints span multiple sheets. Print at 100% and check the 1-inch square.':''
    ].filter(Boolean).join(' ');
    const paper=$('printPaper').value;
    const [pw,ph]=paperSizes[paper].map(mm=>mm/25.4);
    // Keep a full template on one page even when the crop clips most of it.
    function fitScale(w,h){
      const size=Math.min((w-1.04)/area.w,(h-2.36)/area.h);
      return templates.checked?PrintLayout.fitScale(selected,size,w-1.29,h-2.86,seam):size;
    }
    const portraitScale=sized && fitScale(pw,ph),landscapeScale=sized && fitScale(ph,pw);
    const preferWide=sized?landscapeScale>portraitScale:area.w>area.h;
    if(fit && sized)scale=Math.max(landscapeScale,portraitScale);
    if(!design.checked && !guide.checked && !templates.checked)return report('Choose what to print.');
    if(sized && (!Number.isFinite(scale)||scale<=0))return report('Enter a positive size.');
    if(sized)sizeInputs();
    const tooLarge='Over 500 sheets. Choose a smaller size or a larger selection.';
    if(templates.checked && selected.some(p=>Math.max(p.w,p.h)*scale>500*Math.hypot(pw,ph)))
      return report(tooLarge);
    const pieces=templates.checked?selected.map(p=>PrintLayout.piece(p,scale,seam)):[];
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
    let choice=option(preferWide);
    if(choice.layout.count>1){
      const other=option(!preferWide);
      // Keep the requested scale and avoid adding sheets to the design.
      if((!design.checked || other.cols*other.rows<=choice.cols*choice.rows) &&
         (other.layout.split.length<choice.layout.split.length ||
          (other.layout.split.length===choice.layout.split.length && other.count<choice.count)))choice=other;
    }
    const {landscape,bw,bh,w,h,cols,rows,designScale,layout:placement,count}=choice;
    if((design.checked && cols*rows>500) || placement.split.some(t=>t.cols*t.rows>500))
      return report(tooLarge);
    if(!count)return report('Select an area containing a piece.');
    if(templates.checked)previewShapes(pieces);
    const pages=PrintLayout.pagesFor(pieces,bw,bh,placement);
    const templateNote=seam?
      seamWidth.selectedOptions[0].text+' allowance · Solid cut line · Dashed stitch line · Finished sizes · Print at 100%':
      'Finished size · No seam allowance · Print at 100%';
    plan={paper,landscape,bw,bh,w,h,cols,rows,pages,count,imageOnly,designScale,templateNote};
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
    if(!stencil.checked)fit=true;
    box();select();
  }
  function sizeCrop(){
    const ratio=view.width/view.height;
    const maxH=innerWidth<=740 ? innerHeight*.43 : Math.max(185,innerHeight*.94-419);
    crop.style.width=Math.min(crop.parentElement.clientWidth-44,ratio*maxH)+'px';
    crop.style.aspectRatio=String(ratio);
  }
  const clamp=(n,max=1)=>Math.max(0,Math.min(max,n));
  let vertices;
  function snapCorner(u,v){
    const {cx,cy,s,width,height}=view;
    const w=width/s,h=height/s,left=cx-w/2,top=cy-h/2;
    const x=left+u*w,y=top+v*h;
    let best=Infinity,point=[u,v];
    function consider(a,b){
      if(a<left-1e-9||a>left+w+1e-9||b<top-1e-9||b>top+h+1e-9)return;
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
      function copy(value,target,start,length,period){
        const first=Math.ceil((start-value-1e-9)/period);
        const last=Math.floor((start+length-value+1e-9)/period);
        return value+period*Math.max(first,Math.min(last,Math.round((target-value)/period)));
      }
      for(const [a,b] of vertices)consider(copy(a,x,left,w,W),copy(b,y,top,h,H));
    }else{
      // For nonrepeating patterns, expand locally until no closer vertex
      // can lie outside the search box, even at the widest zoom.
      for(let r=1;;r*=2){
        shapesIn({x:x-r,y:y-r,w:2*r,h:2*r},(_,rings,tx,ty)=>{
          for(const ring of rings)for(const [a,b] of ring)consider(a+tx,b+ty);
        });
        if(best<=r*r||r>=Math.max(w,h))break;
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
      'Drag to select or move the center. Hold Shift while dragging a corner to snap to a vertex.';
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
    if(!panning)setPan(true);
    const {s,width,height,limit}=view;
    const next=Math.max(view.minS,Math.min(view.maxS,s*factor));
    const bound=n=>Math.max(-limit,Math.min(limit,n));
    view.cx=bound(view.cx+width*((x-.5)/s-(u-.5)/next));
    view.cy=bound(view.cy+height*((y-.5)/s-(v-.5)/next));
    if(!fit)scale*=next/s;
    view.s=next;
    refresh();
  }
  $('printSelect').onclick=()=>setPan(false);
  $('printPan').onclick=()=>setPan(true);
  $('printOut').onclick=()=>navigate(.8);
  $('printIn').onclick=()=>navigate(1.25);
  $('printHome').onclick=()=>{
    if(!fit)scale*=original.s/view.s;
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
    if(e.button!==0 || fingers.size>=2)return;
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
    if(shift&&!move&&!fresh)[u,v]=snapCorner(u,v);
    if(move){
      const w=start.r-start.l,h=start.b-start.t;
      const l=clamp(start.l+u-x,1-w),t=clamp(start.t+v-y,1-h);
      rect={l,t,r:l+w,b:t+h};
    }else rect={l:Math.min(x,u),t:Math.min(y,v),r:Math.max(x,u),b:Math.max(y,v)};
    box();
  }
  function shiftCorner(e){
    if(e.key==='Shift'&&!e.repeat&&drag&&!drag.move&&!drag.fresh)
      resizeSelection(fingers.values().next().value,e.shiftKey);
  }
  window.addEventListener('keydown',shiftCorner,true);
  window.addEventListener('keyup',shiftCorner,true);
  crop.onpointerup=crop.onpointercancel=crop.onlostpointercapture=e=>{
    if(!fingers.delete(e.pointerId) || fingers.size)return;
    crop.classList.remove('grabbing');
    if(!drag){refresh();return}
    if(e.type==='pointercancel'||(rect.r-rect.l)*crop.clientWidth<6||(rect.b-rect.t)*crop.clientHeight<6)rect=drag.start;
    else if(drag.fresh && rect!==drag.start)setPan(true);
    drag=null;box();select();
  };
  for(const input of [widthInput,heightInput])input.oninput=()=>{
    const target=sizeTarget();
    fit=false;scale=input.valueAsNumber/(input===widthInput?target.w:target.h);layout();
  };
  $('printFit').onclick=()=>{fit=true;layout()};
  for(const input of [$('printPaper'),design,guide,templates,$('printMode'),allowance,seamWidth,
    $('stlStyle'),$('stlAllowance'),pieceChoice])input.onchange=layout;
  thickness.oninput=layout;
  $('printFormat').onchange=()=>{
    if(stencil.checked)fit=false;
    layout();
  };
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
    sizeCrop();full();$('printMain').scrollTop=0;
  }
  $('printOpen').onclick=open;
  $('printClose').onclick=$('printCancel').onclick=()=>dialog.close();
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
      if(dialog.open){
        if(stencil.checked)$('printSheetsMode').click();
        else go.click();
      }else open();
    }
    if(dialog.open)e.stopImmediatePropagation();
  },true);

  function sheet(body,label,note){
    const page=document.createElement('article');
    page.style.width=plan.bw+'in';
    page.innerHTML=`<div class="paperHead">
      <div><strong>${document.title}</strong>${label}<br><small>${note}</small></div>
      <small>Sheet ${sheets.childElementCount+1} of ${plan.count}</small>
      <svg viewBox="0 0 102 102"><rect x="3" y="3" width="96" height="96" stroke="#111" stroke-width="1"/>
        <text x="51" y="56" text-anchor="middle" fill="#111" font-size="14" font-weight="bold">1 inch</text></svg>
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
    if(!plan||download.disabled)return;
    const current=plan;
    download.disabled=true;
    try{
      exporter??=Promise.all(['vendor/earcut.min.js','vendor/fflate.min.js','print-stl.js'].map(load));
      await exporter;
      if(!dialog.open||plan!==current)return;
      PrintStl.download(current);
    }catch(error){
      exporter=null;
      report('Could not export the stencil. Check the size or try a different allowance.');
      console.error(error);
    }finally{if(plan===current)download.disabled=false}
  };
  go.onclick=async()=>{
    if(fingers.size)return;
    if(frame){cancelAnimationFrame(frame);drawView()}
    if(!plan||go.disabled)return;
    go.disabled=true;
    const {paper,landscape,cols,rows,pages,imageOnly}=plan;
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
          const note=cols*rows>1?`Row ${r+1}/${rows} · Column ${c+1}/${cols} · Trim at the border and join.`:'Print at 100% and verify the test square.';
          sheet(designImage(c,r),'Selected design · '+dimensions,note);
        }
      }
      if(guide.checked){
        const {svg,caption}=PrintGuide.make(source.pattern,repeat,selected,area,shapesIn,plan.bw,plan.bh);
        sheet(svg,'Assembly guide · '+caption,source.pattern?.guideNote||
          'Match each letter to its tracing template. Guide shown for placement only.');
      }
      for(const svg of pages)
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
