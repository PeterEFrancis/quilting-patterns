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
    return {width,height,finishedW,finishedH,cut:path(cut),stitch:seam?path(stitch):''};
  }
  function fitScale(shapes,scale,w,h,seam){
    for(const p of shapes){
      scale=Math.min(scale,w/p.w,h/p.h);
      // At a miter limit of four, neither side can grow by more than 4 seams.
      if(!seam || (p.w*scale+8*seam<=w && p.h*scale+8*seam<=h))continue;
      const fits=s=>{
        const item=piece(p,s,seam);
        return item.width<=w && item.height<=h;
      };
      if(fits(scale))continue;
      // The allowance stays fixed as the finished piece shrinks.
      let lo=0,hi=scale;
      for(let i=0;i<18;i++){
        const mid=(lo+hi)/2;
        if(fits(mid))lo=mid;else hi=mid;
      }
      scale=lo;
    }
    return scale;
  }
  function pagesFor(pieces,pageWidth,pageHeight){
    // The viewBox and all drawing coordinates are in physical inches.
    const pages=[],sheets=[],pad=.12,caption=.25;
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
    function outline(target,item,x,y){
      const group=element('g',{transform:'translate('+x+' '+y+')',fill:'none',
        stroke:'black','stroke-width':.01,'stroke-linejoin':'round'},target);
      element('path',{d:item.cut},group);
      if(item.stitch)element('path',{d:item.stitch,'stroke-dasharray':'.06 .04'},group);
    }
    const items=pieces.map((item,index)=>{
      const text=letter(index)+'   '+item.finishedW.toFixed(2)+' × '+item.finishedH.toFixed(2)+' in';
      return {...item,text,w:Math.max(1.48,item.width)+2*pad,h:item.height+caption+2*pad};
    });

    // Pack tallest first into horizontal rows, preserving the piece orientation.
    for(const item of items.slice().sort((a,b)=>b.h-a.h)){
      if(item.w>pageWidth || item.h>pageHeight) continue;
      let row;
      for(const sheet of sheets){
        row=sheet.rows.find(r=>r.w+item.w<=pageWidth);
        if(row) break;
      }
      if(!row){
        let sheet=sheets.find(s=>s.h+item.h<=pageHeight);
        if(!sheet) sheets.push(sheet={rows:[],h:0});
        sheet.rows.push(row={pieces:[],w:0});
        sheet.h+=item.h;
      }
      row.pieces.push(item);
      row.w+=item.w;
    }
    for(const sheet of sheets){
      const svg=page();
      let y=(pageHeight-sheet.h)/2+pad;
      for(const row of sheet.rows){
        let x=(pageWidth-row.w)/2;
        for(const item of row.pieces){
          const mid=x+item.w/2;
          label(svg,mid,y+.14,item.text);
          outline(svg,item,mid-item.width/2,y+caption);
          x+=item.w;
        }
        y+=row.pieces[0].h;
      }
    }

    // Equal trim frames join edge to edge. The outer margin inside the
    // frames keeps the perimeter stroke clear of the clipping boundary.
    for(const item of items){
      if(item.w<=pageWidth && item.h<=pageHeight) continue;
      const gap=.06;
      const cols=Math.ceil((item.width+2*gap)/(pageWidth-2*pad));
      const rows=Math.ceil((item.height+2*gap)/(pageHeight-2*pad-caption));
      const w=(item.width+2*gap)/cols,h=(item.height+2*gap)/rows;
      const x=(pageWidth-w)/2,y=(pageHeight-h+caption)/2;
      for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
        const svg=page(),id='trace-clip-'+(++clipId);
        label(svg,pageWidth/2,y-.12,item.text+'  ·  Row '+(r+1)+'/'+rows+'  ·  Column '+(c+1)+'/'+cols);
        const frame={x,y,width:w,height:h};
        element('rect',frame,element('clipPath',{id},svg));
        element('rect',{...frame,fill:'none',stroke:'#999','stroke-width':.007,'stroke-dasharray':'.06 .04'},svg);
        const crop=element('g',{'clip-path':'url(#'+id+')'},svg);
        outline(crop,item,x+gap-c*w,y+gap-r*h);
      }
    }
    return pages;
  }
  return {piece,fitScale,pagesFor};
})();
