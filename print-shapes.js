'use strict';
window.PrintShapes=(()=>{
  const tau=2*Math.PI;
  class Path {
    constructor(){ this.rings=[]; }
    moveTo(x,y){ this.rings.push(this.current=[[x,y]]); }
    lineTo(x,y){
      if(!this.current) this.moveTo(x,y);
      else this.current.push([x,y]);
    }
    closePath(){
      if(this.current?.length>1) this.current.push(this.current[0]);
    }
    rect(x,y,w,h){
      this.moveTo(x,y); this.lineTo(x+w,y); this.lineTo(x+w,y+h); this.lineTo(x,y+h);
      this.closePath();
    }
    arc(x,y,r,a,b,ccw=false){
      const sign=ccw?-1:1, sweep=(b-a)*sign;
      const angle=sign*(sweep>=tau-1e-12?tau:sweep<0?(sweep%tau+tau)%tau:sweep);
      const n=Math.max(1,Math.ceil(Math.abs(angle)*180/tau-1e-10));
      for(let i=0;i<=n;i++){
        const t=a+angle*i/n;
        this.lineTo(x+r*Math.cos(t),y+r*Math.sin(t));
      }
    }
    addPath(path,{a=1,b=0,c=0,d=1,e=0,f=0}={}){
      for(const ring of path.rings)
        this.rings.push(this.current=ring.map(([x,y])=>[a*x+c*y+e,b*x+d*y+f]));
    }
  }

  const cross=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x);
  function area(ring){
    let sum=0;
    for(let i=2;i<ring.length;i++) sum+=cross(ring[0],ring[i-1],ring[i]);
    return sum/2;
  }
  function clean(points){
    const same=([x,y],[u,v])=>Math.abs(u-x)+Math.abs(v-y)<1e-10;
    const ring=points.filter((p,i)=>!i||!same(p,points[i-1]));
    if(ring.length>1&&same(ring[0],ring.at(-1))) ring.pop();
    return ring.filter((p,i)=>Math.abs(cross(ring.at(i-1),p,ring[(i+1)%ring.length]))>1e-14);
  }
  function contains(ring,[x,y]){
    let inside=false, [a,b]=ring.at(-1);
    for(const [u,v] of ring){
      if((v>y)!==(b>y)&&x<u+(y-v)*(a-u)/(b-v)) inside=!inside;
      a=u; b=v;
    }
    return inside;
  }

  // Fix an oriented longest edge as the axis. Ties are resolved over the
  // whole piece so holes retain their positions and handedness is preserved.
  const quant=x=>Math.round(x*1e7+1e-5);
  function keyFor(rings){
    // A full circle has no preferred first sample, even as a hole.
    const circles=[];
    rings=rings.filter(r=>{
      if(r.length<180) return true;
      let x=0,y=0;
      for(const [u,v] of r){ x+=u; y+=v; }
      x/=r.length; y/=r.length;
      const radius=([u,v])=>Math.hypot(u-x,v-y), size=radius(r[0]);
      if(r.some(p=>Math.abs(radius(p)-size)>1e-9)) return true;
      circles.push([x,y,quant(size)]);
      return false;
    });
    let longest=0,axes=[];
    function axis([u,v],[x,y]){
      const dx=x-u, dy=y-v, len=Math.hypot(dx,dy), d=quant(len);
      if(d>longest){ longest=d; axes=[]; }
      if(d===longest) axes.push([u,v,d?dx/len:1,d?dy/len:0]);
    }
    for(const r of rings) r.forEach((p,i)=>axis(r.at(i-1),p));
    if(!rings.length) for(const a of circles) for(const b of circles) axis(a,b);
    let best,axisAngle,order;
    for(const [u,v,c,s] of axes){
      const point=([x,y])=>quant((x-u)*c+(y-v)*s)+','+quant((y-v)*c-(x-u)*s);
      const key=rings.map(ring=>{
        let start=0;
        const pts=ring.map(point);
        for(let i=1;i<pts.length;i++) if(pts[i]<pts[start]) start=i;
        return pts.slice(start).concat(pts.slice(0,start)).join(';');
      }).concat(circles.map(p=>'C'+point(p)+','+p[2])).sort().join('|');
      if(best===undefined||key<best){
        best=key;
        axisAngle=Math.atan2(s,c);
        order=1;
      }else if(key===best){
        // Each matching axis is a rotation that leaves the outline unchanged.
        order++;
      }
    }
    return {key:best,axisAngle,order};
  }
  function shape(input){
    const rings=(input.rings||[input]).map(clean).filter(r=>r.length>=3);
    let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;
    for(const r of rings){
      let hole=false;
      for(const other of rings) if(r!==other&&contains(other,r[0])) hole=!hole;
      if((area(r)<0)!==hole) r.reverse();
      for(const [a,b] of r){
        x=Math.min(x,a); y=Math.min(y,b);
        right=Math.max(right,a); bottom=Math.max(bottom,b);
      }
    }
    return {rings,...keyFor(rings),x,y,w:right-x,h:bottom-y};
  }

  // Compare the whole outline so starting vertex and path direction don't matter.
  // Use the first piece as zero and its vertical flip as the mirror reference.
  function orientations(pattern){
    let base,flipped,eligible=true;
    const turns=[];
    pattern.build(Object.assign(input=>{
      if(!eligible)return;
      const p=shape(input);
      if(p.axisAngle==null){eligible=false;return}
      base??=p;
      const mirror=p.key!==base.key;
      if(mirror){
        flipped??=shape({rings:base.rings.map(r=>r.map(([x,y])=>[x,-y]))});
        if(p.key!==flipped.key){eligible=false;return}
      }
      const angle=p.axisAngle-(mirror?flipped:base).axisAngle;
      const period=tau/base.order;
      const turn=((angle%period)+period)%period;
      const degrees=Math.round((period-turn<1e-8?0:turn)*1800/Math.PI)/10;
      turns.push(degrees+(mirror?360:0));
    },{Path}));
    if(!eligible||!turns.length)return;
    const unique=[...new Set(turns)].sort((a,b)=>a-b);
    if(unique.length<2)return;
    return {turns:unique,indices:turns.map(t=>unique.indexOf(t))};
  }

  function clip(ring,axis,edge,sign){
    const out=[];
    let a=ring.at(-1);
    for(const b of ring){
      const p=a[axis]-edge, q=b[axis]-edge;
      if(p*q<0){
        const t=p/(p-q);
        out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
      }
      if(sign*q>=0) out.push(b);
      a=b;
    }
    return out;
  }
  function intersects({rings,x,y,w,h},left,top,right,bottom){
    const dx=Math.min(x+w,right)-Math.max(x,left),dy=Math.min(y+h,bottom)-Math.max(y,top);
    if(dx<=0||dy<=0) return false;
    if(left<=x&&top<=y&&right>=x+w&&bottom>=y+h) return true;
    let sum=0;
    for(const r of rings){
      const strip=clip(clip(r,0,left,1),0,right,-1);
      sum+=area(clip(clip(strip,1,top,1),1,bottom,-1));
    }
    return sum>1e-10*dx*dy;
  }

  // Find a disk inside the visible part of a piece. Cropping first keeps the
  // search local and treats the edge of the page like any other boundary.
  function labelPoint(rings,left=-Infinity,top=-Infinity,right=Infinity,bottom=Infinity){
    if(left>=right||top>=bottom)return null;
    for(const [axis,edge,sign] of [[0,left,1],[1,top,1],[0,right,-1],[1,bottom,-1]])
      if(Number.isFinite(edge))rings=rings.map(r=>clip(r,axis,edge,sign));
    rings=rings.filter(r=>r.length>=3);
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(const ring of rings)for(const [x,y] of ring){
      x0=Math.min(x0,x); x1=Math.max(x1,x);
      y0=Math.min(y0,y); y1=Math.max(y1,y);
    }
    const w=(x1-x0)/2,h=(y1-y0)/2,limit=Math.min(w,h);
    if(!(limit>0))return null;
    let best=null;
    function sample(x,y,cuts){
      let inside=false,d2=Infinity;
      for(const ring of rings){
        let [a,b]=ring.at(-1);
        for(const [u,v] of ring){
          const dx=u-a,dy=v-b;
          if((b>y)!==(v>y)){
            const cut=a+dx*(y-b)/dy;
            if(x<cut)inside=!inside;
            cuts?.push(cut);
          }
          const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
          d2=Math.min(d2,(x-a-t*dx)**2+(y-b-t*dy)**2);
          a=u;b=v;
        }
      }
      const r=(inside?1:-1)*Math.sqrt(d2);
      if(r>(best?.r||0)+limit*1e-10)best={x,y,r};
      return r;
    }
    if(rings.length===1&&rings[0].length===3){
      const [a,b,c]=rings[0],len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
      const u=len(b,c),v=len(a,c),s=len(a,b);
      sample(...a.map((n,i)=>(n*u+b[i]*v+c[i]*s)/(u+v+s)));
      return best;
    }
    // A cell can improve on its center's signed clearance by at most its
    // half-diagonal. Bound the work even on a long strip with many equal fits.
    const queue=[];
    function cell(x,y,a,b,cuts){
      const upper=sample(x,y,cuts)+Math.hypot(a,b);
      if(upper>0)queue.push({x,y,a,b,upper});
    }
    const xs=[];
    cell(x0+w,y0+h,w,h,xs);
    // Seed thin bands and rings that a grid of sample points can miss.
    if(!best){
      xs.sort((a,b)=>a-b);
      let span=0,x;
      for(let i=1;i<xs.length;i+=2)if(xs[i]-xs[i-1]>span){
        span=xs[i]-xs[i-1];x=xs[i-1]+span/2;
      }
      if(span)sample(x,y0+h);
    }
    for(let i=0;i<40&&queue.length;i++){
      let k=0;
      for(let j=1;j<queue.length;j++)if(queue[j].upper>queue[k].upper)k=j;
      const {x,y,a,b,upper}=queue.splice(k,1)[0];
      if(best&&Math.min(limit,upper)<=best.r+limit*.01)break;
      for(const u of [-a/2,a/2])for(const v of [-b/2,b/2])cell(x+u,y+v,a/2,b/2);
    }
    return best;
  }
  return {Path,shape,intersects,labelPoint,orientations};
})();
