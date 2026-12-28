'use strict';
window.PrintGuide=(()=>{
  const round=v=>Math.round(v*1e6);
  // Many patterns repeat the same piecing in several colors. Find the
  // shortest horizontal and vertical periods of the seams alone.
  function unit(pattern,pieces){
    const shapes=pieces.map(p=>p.rings.map(r=>r.map(([x,y])=>
      [round(x-p.x),round(y-p.y)].join()).sort().join(';')).sort().join('|'));
    function period(axis,length){
      const other=axis==='x'?'y':'x';
      const copies=pieces.filter((p,i)=>shapes[i]===shapes[0]&&
        round(p[other]-pieces[0][other])===0).length;
      for(let n=copies;n>1;n--){
        if(pieces.length%n)continue;
        const positions=new Set(pieces.map((p,i)=>[
          shapes[i],round(p[other]),(round(p[axis]*n/length)%1000000+1000000)%1000000
        ].join(':')));
        if(positions.size===pieces.length/n)return length/n;
      }
      return length;
    }
    let w=period('x',pattern.width),h=period('y',pattern.height);
    const count=pieces.length*w*h/(pattern.width*pattern.height);
    // A lone shape says little about its neighbors. Include several joins.
    if(count<3.99){
      const n=Math.ceil(Math.sqrt(9/count));
      w*=n;h*=n;
    }
    return {w,h,caption:count<3.99?'Sample section':'One repeat'};
  }

  function touches(t,{x,y,w,h}){
    const {rings,tx,ty,left,right,top,bottom}=t;
    return PrintShapes.intersects({rings,x:left-tx,y:top-ty,w:right-left,h:bottom-top},
      x-tx,y-ty,x+w-tx,y+h-ty);
  }

  // Trim the less useful edges of a sample while retaining every size and
  // shape in the neighborhood. Leave enough neighbors to show the joins.
  function compact(tiles,box){
    const count=list=>new Set(list.map(t=>t.code)).size;
    const kinds=count(tiles);
    for(const fraction of [.28,.12]){
      while(tiles.length>24){
        let best;
        for(const side of ['left','right','top','bottom']){
          const dx=['left','right'].includes(side)?box.w*fraction:0;
          const dy=dx?0:box.h*fraction;
          const next={x:box.x+(side==='left'?dx:0),y:box.y+(side==='top'?dy:0),w:box.w-dx,h:box.h-dy};
          if(Math.max(next.w,next.h)>3*Math.min(next.w,next.h))continue;
          const sample=tiles.filter(t=>touches(t,next));
          if(sample.length<(best?.sample.length??tiles.length)&&count(sample)===kinds)best={sample,next};
        }
        if(!best)break;
        tiles=best.sample;box=best.next;
      }
    }
    return tiles;
  }

  function make(pattern,repeat,selected,area,scan,width,height){
    const codes=new Map(selected.map((p,i)=>[p.templateKey,PrintLayout.letter(i)]));
    const cx=area.x+area.w/2,cy=area.y+area.h/2;
    const full=repeat&&repeat.every(p=>codes.has(p.key));
    let box,caption='Sample section';
    if(pattern?.guideKinds===codes.size){
      box={x:cx,y:cy,w:0,h:0,wholePatch:true};
      caption='One supertile';
    }else if(full){
      const unitBox=unit(pattern,repeat),{w,h}=unitBox;
      caption=unitBox.caption;
      const align=(axis,size,center)=>{
        const start=Math.min(...repeat.map(p=>p[axis]));
        return start+Math.round((center-size/2-start)/size)*size;
      };
      box={x:align('x',w,cx),y:align('y',h,cy),w,h};
    }else{
      // Nonperiodic designs and partial selections use a neighborhood at
      // the center of the user's crop, sized for legible individual letters.
      const small=Math.sqrt(Math.min(...selected.map(p=>p.w*p.h)));
      const span=small*(pattern?.fractal?56:6);
      const w=Math.min(area.w,span),h=Math.min(area.h,span);
      box={x:cx-w/2,y:cy-h/2,w,h};
    }
    let tiles=[];
    function collect(key,rings,tx,ty,color){
      const code=codes.get(key);
      if(!code)return;
      const points=rings.flat();
      const xs=points.map(p=>p[0]+tx),ys=points.map(p=>p[1]+ty);
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      if(full){
        // Pick exactly one whole copy at each seam, including interlocking edges.
        const x=round((left+right)/2-box.x),y=round((top+bottom)/2-box.y);
        if(x<0||x>=round(box.w)||y<0||y>=round(box.h))return;
      }
      const tile={code,rings,tx,ty,color,left,right,top,bottom};
      if(full||box.wholePatch||touches(tile,box))tiles.push(tile);
    }
    scan(box,collect);
    if(!full&&!box.wholePatch)tiles=compact(tiles,box);
    const x=Math.min(...tiles.map(t=>t.left)),y=Math.min(...tiles.map(t=>t.top));
    const w=Math.max(...tiles.map(t=>t.right))-x,h=Math.max(...tiles.map(t=>t.bottom))-y;
    const scale=Math.min((width-.24)/w,(height-.24)/h);
    const dx=(width-w*scale)/2,dy=(height-h*scale)/2;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    svg.setAttribute('font-family','Arial,sans-serif');
    for(const {code,rings,tx,ty,color} of tiles){
      const outlines=rings.map(r=>r.map(([a,b])=>[(a+tx-x)*scale+dx,(b+ty-y)*scale+dy]));
      const path=document.createElementNS(svg.namespaceURI,'path');
      path.setAttribute('d',outlines.map(r=>'M'+r.map(([u,v])=>[+u.toFixed(5),+v.toFixed(5)]).join('L')+'Z').join(''));
      path.setAttribute('fill',color);
      path.setAttribute('fill-rule','evenodd');
      path.setAttribute('stroke','#222');
      path.setAttribute('stroke-width','.009');
      path.setAttribute('stroke-linejoin','round');
      svg.append(path);
      PrintLayout.mark(svg,code,PrintShapes.labelPoint(outlines),true);
    }
    return {svg,caption};
  }
  return {make};
})();
