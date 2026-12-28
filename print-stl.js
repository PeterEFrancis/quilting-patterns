'use strict';
window.PrintStl=(()=>{
  // The shortest gap between polygons runs from a vertex to an edge.
  // Also try midpoints first so parallel sides join away from their corners.
  function nearest(from,to,best){
    for(const ring of from)for(const edge of to){
      let a=edge.at(-1);
      for(const b of edge){
        const x=b.X-a.X,y=b.Y-a.Y,len=x*x+y*y;
        function test(X,Y){
          const t=Math.min(1,Math.max(0,((X-a.X)*x+(Y-a.Y)*y)/len));
          const dx=a.X+t*x-X,dy=a.Y+t*y-Y,d=dx*dx+dy*dy;
          if(!best||d<best.d)best={X,Y,dx,dy,d};
        }
        let prev=ring.at(-1);
        for(const p of ring){
          test((p.X+prev.X)/2,(p.Y+prev.Y)/2);
          test(p.X,p.Y);
          prev=p;
        }
        a=b;
      }
    }
    return best;
  }

  // Grow a minimum spanning tree of the separate stencil parts. Overlap
  // each end of a 1.6 mm arm with the material before extruding the union.
  function arms(parts){
    const remaining=parts.map(({outer,holes})=>({rings:[outer,...holes]}));
    const paths=[],r=.8e6/25.4;
    let current=remaining.pop();
    while(remaining.length){
      let next;
      for(const part of remaining){
        const best=nearest(current.rings,part.rings,part.best);
        part.best=nearest(part.rings,current.rings,best);
        if(!next||part.best.d<next.best.d)next=part;
      }
      const {X,Y,dx,dy,d}=next.best;
      const u=d?dx/Math.sqrt(d):1,v=d?dy/Math.sqrt(d):0;
      const point=(s,t)=>({X:Math.round(X+s*u-t*v),Y:Math.round(Y+s*v+t*u)});
      const end=Math.sqrt(d)+r;
      paths.push([point(-r,-r),point(end,-r),point(end,r),point(-r,r)]);
      current=remaining.splice(remaining.indexOf(next),1)[0];
    }
    return paths;
  }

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
    function join(extra){
      clip.Clear();
      clip.AddPaths(C.Clipper.PolyTreeToPaths(tree).concat(extra),C.PolyType.ptSubject,true);
      clip.Execute(C.ClipType.ctUnion,tree,C.PolyFillType.pftNonZero,C.PolyFillType.pftNonZero);
    }
    const parts=C.JS.PolyTreeToExPolygons(tree);
    if(parts.length>1)join(arms(parts));
    // A self-touching outline would put four walls on the same edge.
    // Bridge just those point contacts with 0.02 mm of material.
    const paths=C.Clipper.PolyTreeToPaths(tree),seen=new Set(),bridges=[];
    for(const path of paths)for(const {X,Y} of path){
      const key=X+','+Y;
      if(seen.has(key))bridges.push([{X:X-400,Y},{X,Y:Y-400},{X:X+400,Y},{X,Y:Y+400}]);
      seen.add(key);
    }
    if(bridges.length)join(bridges);
    return C.JS.PolyTreeToExPolygons(tree);
  }

  function preview(piece,outline){
    if(piece.cutRings.length===1&&piece.inside.length===1)return piece.cut+piece.stitch;
    return footprint(piece,outline).flatMap(({outer,holes})=>[outer,...holes])
      .map(ring=>'M'+ring.map(({X,Y})=>[X/1e6,piece.height-Y/1e6]).join('L')+'Z').join('');
  }

  function mesh(piece,thickness,outline,letter,labels='raised',title='',onShort){
    const faces=[];
    const point=({X,Y},z)=>[Math.fround(X*25.4e-6),Math.fround(Y*25.4e-6),z];
    function walls({outer,holes},low,high){
      for(const ring of [outer,...holes]){
        const bottom=ring.map(p=>point(p,low)),top=ring.map(p=>point(p,high));
        for(let i=0;i<ring.length;i++){
          const j=(i+1)%ring.length;
          faces.push([bottom[i],bottom[j],top[j]],[bottom[i],top[j],top[i]]);
        }
      }
    }
    function cap({outer,holes},z){
      const points=[],starts=[],vertices=[];
      for(const ring of [outer,...holes]){
        if(vertices.length)starts.push(vertices.length);
        for(const p of ring){
          const v=point(p,z);
          points.push(v[0],v[1]);vertices.push(v);
        }
      }
      // Aligned glyphs can cause skipped vertices or flat triangles.
      // Retry in rotated coordinates, keeping the original STL vertices.
      const expected=3*(vertices.length+2*holes.length-2);
      function valid(indices){
        if(indices.length!==expected)return false;
        for(let k=0;k<indices.length;k+=3){
          const a=vertices[indices[k]],b=vertices[indices[k+1]],c=vertices[indices[k+2]];
          if((b[0]-a[0])*(c[1]-a[1])<=(c[0]-a[0])*(b[1]-a[1]))return false;
        }
        return true;
      }
      let indices;
      for(const [u,v] of [[1,0],[0,1],[1,.37],[1,-.61],[1,1.7]]){
        const coords=v?vertices.flatMap(([x,y])=>[u*x-v*y,u*y+v*x]):points;
        indices=earcut.default(coords,starts);
        if(valid(indices))break;
        indices=null;
      }
      if(!indices)throw Error('Incomplete stencil face');
      for(let k=0;k<indices.length;k+=3){
        const a=vertices[indices[k]],b=vertices[indices[k+1]],c=vertices[indices[k+2]];
        faces.push(z?[a,b,c]:[a,c,b]);
      }
    }
    for(const shell of footprint(piece,outline)){
      walls(shell,0,thickness);
      cap(shell,0);
      const text=letter&&labels!=='off'?PrintLabels.make(shell,piece,letter,title,labels,onShort):[];
      // Share the glyph edges with the top face. Reversing the wall height
      // cuts the letters into the surface while leaving a solid floor.
      const z=labels==='inset'?thickness-Math.min(.4,thickness/2):thickness+.4;
      cap({outer:shell.outer,holes:shell.holes.concat(text.map(t=>t.outer))},thickness);
      for(const glyph of text){
        walls(glyph,thickness,z);
        cap(glyph,z);
        for(const outer of glyph.holes)cap({outer,holes:[]},thickness);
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
  function download({pieces,first,thickness,outline,labels,title=document.title}){
    const name=document.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    const base=name+'-'+(outline?'outline':'solid');
    const files={},short=[],missing=[];
    const onShort=(letter,marked)=>(marked?short:missing).push(letter);
    pieces.forEach((piece,i)=>{
      const letter=PrintLayout.letter(first+i),key=base+'-'+letter+'.stl';
      files[key]=new Uint8Array(mesh(piece,thickness,outline,letter,labels,title,onShort));
    });
    const zip=pieces.length>1;
    const data=zip?fflate.zipSync(files,{level:1}):Object.values(files)[0];
    const link=document.createElement('a');
    link.download=zip?base+'.zip':Object.keys(files)[0];
    link.href=URL.createObjectURL(new Blob([data],{type:zip?'application/zip':'model/stl'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    return {short,missing};
  }
  return {mesh,download,preview};
})();
