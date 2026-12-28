'use strict';
window.PrintStl=(()=>{
  // Use the same integer precision as the cutting line. Flip the SVG Y axis
  // so the stencil viewed from above matches the printed template.
  function footprint(piece,outline){
    const C=ClipperLib,clip=new C.Clipper(),tree=new C.PolyTree();
    function add(rings,type){
      const paths=rings.map(r=>r.map(([x,y])=>({
        X:Math.round(x*1e6),Y:Math.round((piece.height-y)*1e6)
      })));
      clip.AddPaths(C.Clipper.CleanPolygons(paths,2),type,true);
    }
    add(piece.cutRings,C.PolyType.ptSubject);
    if(outline)add(piece.inside,C.PolyType.ptClip);
    clip.StrictlySimple=true;
    clip.Execute(C.ClipType.ctDifference,tree,C.PolyFillType.pftEvenOdd,C.PolyFillType.pftEvenOdd);
    // A self-touching outline would put four walls on the same edge.
    // Bridge just those point contacts with 0.02 mm of material.
    const paths=C.Clipper.PolyTreeToPaths(tree),seen=new Set(),bridges=[];
    for(const path of paths)for(const {X,Y} of path){
      const key=X+','+Y;
      if(seen.has(key))bridges.push([{X:X-400,Y},{X,Y:Y-400},{X:X+400,Y},{X,Y:Y+400}]);
      seen.add(key);
    }
    if(bridges.length){
      clip.Clear();
      clip.AddPaths(paths.concat(bridges),C.PolyType.ptSubject,true);
      clip.Execute(C.ClipType.ctUnion,tree,C.PolyFillType.pftNonZero,C.PolyFillType.pftNonZero);
    }
    return C.JS.PolyTreeToExPolygons(tree);
  }

  function mesh(piece,thickness,outline){
    const faces=[];
    for(const {outer,holes} of footprint(piece,outline)){
      const points=[],starts=[],bottom=[],top=[];
      // Clipper winds holes oppositely, so the same wall order faces out
      // on the cutting edge and into the opening on the stitch line.
      for(const ring of [outer,...holes]){
        const start=top.length;
        if(start)starts.push(start);
        for(const {X,Y} of ring){
          const x=Math.fround(X*25.4e-6),y=Math.fround(Y*25.4e-6);
          points.push(x,y);
          bottom.push([x,y,0]);top.push([x,y,thickness]);
        }
        for(let i=start;i<top.length;i++){
          const j=i+1===top.length?start:i+1;
          faces.push([bottom[i],bottom[j],top[j]],[bottom[i],top[j],top[i]]);
        }
      }
      const cap=earcut.default(points,starts);
      if(cap.length!==3*(top.length+2*holes.length-2))throw Error('Incomplete stencil face');
      for(let k=0;k<cap.length;k+=3){
        const i=cap[k],j=cap[k+1],l=cap[k+2];
        faces.push([top[i],top[j],top[l]],[bottom[l],bottom[j],bottom[i]]);
      }
    }
    if(!faces.length)throw Error('Empty stencil');
    // Binary STL uses millimetres in the slicer. Each facet has a unit
    // normal, three vertices and two unused attribute bytes.
    const data=new DataView(new ArrayBuffer(84+faces.length*50));
    data.setUint32(80,faces.length,true);
    let offset=84;
    for(const [a,b,c] of faces){
      const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
      const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const length=Math.hypot(...normal);
      if(!length||!Number.isFinite(length))throw Error('Invalid stencil facet');
      for(const n of [...normal.map(d=>d/length),...a,...b,...c]){
        data.setFloat32(offset,n,true);
        offset+=4;
      }
      offset+=2;
    }
    return data.buffer;
  }
  function download({pieces,first,thickness,outline}){
    const name=document.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    const base=name+'-'+(outline?'outline':'solid');
    const files={};
    pieces.forEach((piece,i)=>{
      const key=base+'-'+PrintLayout.letter(first+i)+'.stl';
      files[key]=new Uint8Array(mesh(piece,thickness,outline));
    });
    const zip=pieces.length>1;
    const data=zip?fflate.zipSync(files,{level:1}):Object.values(files)[0];
    const link=document.createElement('a');
    link.download=zip?base+'.zip':Object.keys(files)[0];
    link.href=URL.createObjectURL(new Blob([data],{type:zip?'application/zip':'model/stl'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  return {mesh,download};
})();
