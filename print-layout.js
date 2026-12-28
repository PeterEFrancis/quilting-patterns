'use strict';
window.PrintLayout=(()=>{
  let clipId=0;
  function element(tag,attrs,parent){
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    if(parent) parent.appendChild(el);
    return el;
  }
  function letter(index){
    let name='';
    for(let n=index+1;n;n=Math.floor((n-1)/26)) name=String.fromCharCode(65+(n-1)%26)+name;
    return name;
  }
  // Keep the lettering upright and inside the finished fabric, even for
  // rotated templates and pieces clipped by a page boundary.
  function mark(svg,text,spot,onDesign=false){
    if(!spot)return;
    const {x,y,r}=spot;
    const size=Math.min(onDesign ? .19 : .2,1.3*r/Math.max(1,.9*text.length));
    const attrs={x,y:y+.35*size,'text-anchor':'middle','font-weight':700,'font-size':size,fill:'#111'};
    if(onDesign)Object.assign(attrs,{stroke:'white','stroke-width':size*.18,'stroke-linejoin':'round','paint-order':'stroke'});
    element('text',attrs,svg).textContent=text;
  }
  // Offset in physical inches. Opposite windings inset holes, and the miter
  // limit squares off very sharp tips without rounding ordinary corners.
  function piece({rings,x,y,w,h},scale,seam){
    const finishedW=w*scale,finishedH=h*scale;
    let left=0,top=0,width=finishedW,height=finishedH;
    const stitch=rings.map(r=>r.map(([u,v])=>[(u-x)*scale,(v-y)*scale]));
    let cut=stitch;
    if(seam){
      const units=1e6,C=ClipperLib,offset=new C.ClipperOffset(4),paths=[];
      offset.AddPaths(stitch.map(r=>r.map(([u,v])=>({
        X:Math.round(u*units),Y:Math.round(v*units)
      }))),C.JoinType.jtMiter,C.EndType.etClosedPolygon);
      offset.Execute(paths,seam*units);
      if(paths.length){
        const bounds=C.Clipper.GetBounds(paths);
        left=bounds.left/units;top=bounds.top/units;
        width=(bounds.right-bounds.left)/units;height=(bounds.bottom-bounds.top)/units;
        cut=paths.map(r=>r.map(p=>[p.X/units,p.Y/units]));
      }
    }
    const path=rs=>rs.map(r=>'M'+r.map(([u,v])=>
      [+(u-left).toFixed(6),+(v-top).toFixed(6)]).join('L')+'Z').join('');
    const cutRings=cut.map(r=>r.map(([u,v])=>[u-left,v-top]));
    const points=cutRings.flat();
    const inside=stitch.map(r=>r.map(([u,v])=>[u-left,v-top]));
    return {width,height,finishedW,finishedH,cut:path(cut),stitch:seam?path(stitch):'',points,inside,cutRings};
  }
  const pad=.12,caption=.25,gap=.06,eps=1e-8;

  // Only the convex hull of the outer cutting line affects the rotated bounds.
  function hull(points){
    const sorted=points.slice().sort(([x,y],[u,v])=>x-u||y-v);
    function chain(pts){
      const out=[];
      for(const p of pts){
        while(out.length>=2){
          const [x,y]=out.at(-2),[u,v]=out.at(-1);
          if((u-x)*(p[1]-y)>(v-y)*(p[0]-x))break;
          out.pop();
        }
        out.push(p);
      }
      out.pop();
      return out;
    }
    return chain(sorted).concat(chain(sorted.reverse()));
  }
  function bounds(points,angle){
    const a=Math.cos(angle),b=Math.sin(angle);
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(const [x,y] of points){
      const u=a*x-b*y,v=b*x+a*y;
      left=Math.min(left,u);right=Math.max(right,u);
      top=Math.min(top,v);bottom=Math.max(bottom,v);
    }
    return {angle,a,b,left,top,width:right-left,height:bottom-top};
  }
  function orientations(item,w,h){
    if(!item.turns){
      const half=Math.PI/2,angles=new Set([0,half,Math.PI]);
      const points=item.hull=hull(item.points);
      points.forEach(([x,y],i)=>{
        const [u,v]=points.at(i-1);
        const angle=(Math.PI-Math.atan2(y-v,x-u))%half;
        angles.add(angle);angles.add(angle+half);
      });
      item.turns=[...angles].sort((a,b)=>a-b).map(angle=>bounds(points,angle));
    }
    const turns=item.turns.slice(0,-1);
    if(turns.some(t=>t.width<=w+eps && t.height<=h+eps))return turns;
    // Between edge alignments, both spans are sinusoidal. A long piece can
    // also fit diagonally where it uses equal fractions of the two page axes.
    const diff=t=>t.width*h-t.height*w;
    for(let i=1;i<item.turns.length;i++){
      const a=item.turns[i-1],b=item.turns[i],d=b.angle-a.angle;
      if(diff(a)*diff(b)>=0)continue;
      const offset=Math.atan(Math.sin(d)/(Math.cos(d)-diff(b)/diff(a)));
      turns.push(bounds(item.hull,a.angle+offset));
    }
    return turns;
  }
  function fitScale(shapes,scale,w,h,seam){
    for(const p of shapes){
      // At a miter limit of four, neither side can grow by more than 4 seams.
      if(p.w*scale+8*seam<=w && p.h*scale+8*seam<=h)continue;
      const ratio=s=>Math.min(...orientations(piece(p,s,seam),w,h).map(t=>Math.max(t.width/w,t.height/h)));
      const factor=ratio(scale);
      if(factor<=1)continue;
      if(!seam){scale/=factor;continue}
      // The allowance stays fixed as the finished piece shrinks.
      let lo=0,hi=Math.min(scale,Math.hypot(w,h)/Math.max(p.w,p.h));
      for(let i=0;i<18;i++){
        const mid=(lo+hi)/2;
        if(ratio(mid)<=1)lo=mid;else hi=mid;
      }
      scale=lo;
    }
    return scale;
  }
  // Keep the maximal empty rectangles so a tall piece can span several rows.
  function occupy(free,{x,y,w,h}){
    const next=[];
    for(const r of free){
      const right=r.x+r.w,bottom=r.y+r.h;
      if(x>=right-eps || y>=bottom-eps || x+w<=r.x+eps || y+h<=r.y+eps){
        next.push(r);continue;
      }
      if(x>r.x+eps)next.push({...r,w:x-r.x});
      if(y>r.y+eps)next.push({...r,h:y-r.y});
      if(right>x+w+eps)next.push({...r,x:x+w,w:right-x-w});
      if(bottom>y+h+eps)next.push({...r,y:y+h,h:bottom-y-h});
    }
    return next.filter((r,i)=>!next.some((s,j)=>i!==j && s.x<=r.x && s.y<=r.y &&
      s.x+s.w>=r.x+r.w && s.y+s.h>=r.y+r.h && (j<i || s.w>r.w || s.h>r.h)));
  }
  function arrange(pieces,pageWidth,pageHeight){
    const W=pageWidth-2*pad,H=pageHeight-2*pad-caption;
    const groups=[],split=[];
    pieces.forEach((item,index)=>{
      const text=item.finishedW.toFixed(2)+' × '+item.finishedH.toFixed(2)+' in';
      const choices=orientations(item,W,H).map(t=>({...t,item,text,code:letter(index),
        w:Math.max(1.48,t.width)+2*pad,h:t.height+caption+2*pad}));
      const fits=choices.filter(t=>t.w<=pageWidth+eps && t.h<=pageHeight+eps);
      if(fits.length){
        groups.push(fits.sort((a,b)=>a.w*a.h-b.w*b.h || a.angle-b.angle));
      }else{
        for(const t of choices){
          t.cols=Math.ceil((t.width+2*gap)/W);
          t.rows=Math.ceil((t.height+2*gap)/H);
        }
        split.push(choices.sort((a,b)=>a.cols*a.rows-b.cols*b.rows || a.angle-b.angle)[0]);
      }
    });
    function pack(order,score){
      const sheets=[];
      for(const choices of groups.slice().sort(([a],[b])=>order(b)-order(a))){
        for(let i=0;i<=sheets.length;i++){
          const sheet=sheets[i]??{pieces:[],free:[{x:0,y:0,w:pageWidth,h:pageHeight}]};
          let best,cost=Infinity;
          for(const r of sheet.free)for(const t of choices){
            if(t.w>r.w+eps || t.h>r.h+eps)continue;
            const value=score(t,r);
            if(value<cost-eps){best={...t,x:r.x,y:r.y};cost=value}
          }
          if(!best)continue;
          sheet.pieces.push(best);
          sheet.free=occupy(sheet.free,best);
          sheets[i]=sheet;
          break;
        }
      }
      return sheets;
    }
    const area=t=>t.w*t.h, snug=(t,r)=>Math.min(r.w-t.w,r.h-t.h);
    // Preserve the original orientation when it fits. Retry with compact,
    // wide and tall placements before committing to extra sheets.
    let sheets=pack(t=>t.h,t=>t.angle?1:0);
    for(const [order,score] of [[area,area],[area,snug],[area,t=>t.h],[area,t=>t.w]]){
      if(sheets.length<=1)break;
      const other=pack(order,score);
      if(other.length<sheets.length)sheets=other;
    }
    return {sheets,split,count:sheets.length+split.reduce((n,t)=>n+t.cols*t.rows,0)};
  }
  function pagesFor(pieces,pageWidth,pageHeight,layout=arrange(pieces,pageWidth,pageHeight)){
    // The viewBox and all drawing coordinates are in physical inches.
    const pages=[];
    function page(){
      const svg=element('svg',{xmlns:'http://www.w3.org/2000/svg',width:pageWidth+'in',height:pageHeight+'in',
        viewBox:'0 0 '+pageWidth+' '+pageHeight,'font-family':'Arial, sans-serif','font-size':.14});
      svg.style.display='block';
      pages.push(svg);
      return svg;
    }
    function label(svg,x,y,text){
      element('text',{x,y,'text-anchor':'middle',fill:'black'},svg).textContent=text;
    }
    function outline(target,{item,a,b,left,top,code},x,y,frame){
      // Apply the same rigid motion to both lines. Labels stay upright.
      const group=element('g',{transform:`matrix(${a} ${b} ${-b} ${a} ${x-left} ${y-top})`,
        fill:'none',stroke:'black','stroke-width':.01,'stroke-linejoin':'round'},target);
      element('path',{d:item.cut},group);
      if(item.stitch)element('path',{d:item.stitch,'stroke-dasharray':'.06 .04'},group);
      const rings=item.inside.map(r=>r.map(([u,v])=>[a*u-b*v+x-left,b*u+a*v+y-top]));
      const crop=frame?[frame.x,frame.y,frame.x+frame.width,frame.y+frame.height]:[];
      mark(target,code,PrintShapes.labelPoint(rings,...crop));
    }
    for(const sheet of layout.sheets){
      const svg=page();
      const dx=(pageWidth-Math.max(...sheet.pieces.map(p=>p.x+p.w)))/2;
      const dy=(pageHeight-Math.max(...sheet.pieces.map(p=>p.y+p.h)))/2;
      for(const item of sheet.pieces){
        const mid=dx+item.x+item.w/2,y=dy+item.y+pad;
        label(svg,mid,y+.14,item.text);
        outline(svg,item,mid-item.width/2,y+caption);
      }
    }

    // Equal trim frames join edge to edge only for pieces too big in every orientation.
    for(const item of layout.split){
      const {cols,rows}=item;
      const w=(item.width+2*gap)/cols,h=(item.height+2*gap)/rows;
      const x=(pageWidth-w)/2,y=(pageHeight-h+caption)/2;
      for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
        const svg=page(),id='trace-clip-'+(++clipId);
        label(svg,pageWidth/2,y-.12,item.text+'  ·  Row '+(r+1)+'/'+rows+'  ·  Column '+(c+1)+'/'+cols);
        const frame={x,y,width:w,height:h};
        element('rect',frame,element('clipPath',{id},svg));
        element('rect',{...frame,fill:'none',stroke:'#999','stroke-width':.007,'stroke-dasharray':'.06 .04'},svg);
        const crop=element('g',{'clip-path':'url(#'+id+')'},svg);
        outline(crop,item,x+gap-c*w,y+gap-r*h,frame);
      }
    }
    return pages;
  }
  return {piece,fitScale,arrange,pagesFor,letter,mark};
})();
