'use strict';
window.MinimumColors=(()=>{
  const tau=2*Math.PI,eps=1e-7;

  // Record circular arcs exactly. Independently tessellating the two sides
  // of a curved seam would lose neighbors along subdivided arcs.
  class Path{
    edges=[];
    moveTo(x,y){this.closePath();this.first=this.last=[x,y]}
    lineTo(x,y){
      if(!this.last)this.moveTo(x,y);
      else this.edges.push({a:this.last,b:this.last=[x,y]});
    }
    closePath(){
      if(this.last)this.edges.push({a:this.last,b:this.first});
      this.last=null;
    }
    rect(x,y,w,h){
      this.moveTo(x,y);this.lineTo(x+w,y);this.lineTo(x+w,y+h);this.lineTo(x,y+h);this.closePath();
    }
    arc(x,y,r,a,b,ccw=false){
      const sweep=ccw?a-b:b-a;
      this.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));
      this.edges.push({center:[x,y],r,start:ccw?b:a,span:sweep>=tau-eps?tau:(sweep%tau+tau)%tau});
      this.last=[x+r*Math.cos(b),y+r*Math.sin(b)];
    }
    addPath(path,{a,b,c,d,e,f}){
      const map=([x,y])=>[a*x+c*y+e,b*x+d*y+f];
      path.closePath();
      for(const edge of path.edges){
        if(!edge.center)this.edges.push({a:map(edge.a),b:map(edge.b)});
        else this.edges.push({...edge,center:map(edge.center),
          start:Math.atan2(b,a)+(a*d>b*c?edge.start:-edge.start-edge.span)});
      }
    }
  }

  // An edge (a,b,i,j) joins piece a to piece b in the repeat (i,j).
  // Intersect intervals along each supporting line or circle. A single
  // point of contact has zero length and does not constrain the colors.
  function graph(pattern){
    const pieces=[],lines=new Map(),edges=new Map();
    pattern.build(Object.assign(input=>{
      if(input instanceof Path){
        input.closePath();
        pieces.push(input.edges);
      }else pieces.push(input.map((b,i)=>({a:input.at(i-1),b})));
    },{Path}));
    const key=(a,b,c)=>[a,b,c].map(x=>Math.round(x*1e6)).join();
    function scan(i,j){
      const dx=i*pattern.width,dy=j*pattern.height;
      function interval(k,l,h,p){
        if(h-l<eps)return;
        const previous=lines.get(k);
        if(previous)for(const [u,v,q] of previous){
          if(!i&&!j&&p===q||Math.min(h,v)-Math.max(l,u)<eps)continue;
          const edge=[q,p,i,j];
          edges.set(edge.join(),edge);
        }
        if(!i&&!j){
          if(previous)previous.push([l,h,p]);
          else lines.set(k,[[l,h,p]]);
        }
      }
      pieces.forEach((path,p)=>{
        for(const edge of path){
          if(edge.center){
            const [x,y]=edge.center,k='c'+key(x+dx,y+dy,edge.r);
            const t=(edge.start%tau+tau)%tau;
            interval(k,t,Math.min(tau,t+edge.span),p);
            interval(k,0,t+edge.span-tau,p);
          }else{
            const [x,y]=edge.a,[u,v]=edge.b,len=Math.hypot(x-u,y-v);
            if(len<eps)continue;
            const sign=u<x-eps||Math.abs(u-x)<eps&&v<y?-1:1;
            const a=(u-x)*sign/len,b=(v-y)*sign/len;
            const t=a*(x+dx)+b*(y+dy);
            interval(key(a,b,b*(x+dx)-a*(y+dy)),Math.min(t,t+sign*len),Math.max(t,t+sign*len),p);
          }
        }
      });
    }
    // Some repeats place their end pieces on opposite sides of the origin.
    for(let i=0;i<=2;i++)for(let j=i?-2:0;j<=2;j++)scan(i,j);
    return {n:pieces.length,edges:[...edges.values()]};
  }

  // Translations may permute colors. This allows stripes, checkerboards
  // and three-color cycles even when the geometric repeat has odd length.
  function powers(perm){
    const rows=[[...perm].map((_,i)=>i)];
    let row=[...perm].map(Number);
    while(row.some((v,i)=>v!==i)){
      rows.push(row);
      row=row.map(v=>Number(perm[v]));
    }
    return rows;
  }
  const mod=(i,n)=>(i%n+n)%n;
  function solve({n,edges},x,y){
    const count=x.length,cols=powers(x),rows=powers(y);
    const shift=(i,j,c)=>cols[mod(i,cols.length)][rows[mod(j,rows.length)][c]];
    const adj=Array.from({length:n},()=>[]);
    const allowed=new Uint8Array(n).fill((1<<count)-1),color=new Uint8Array(n);
    for(const [a,b,i,j] of edges){
      const forward=[],back=[];
      for(let c=0;c<count;c++){
        const d=shift(i,j,c);
        if(a===b&&c===d)allowed[a]&=~(1<<c);
        forward[c]=1<<d;
        back[d]=1<<c;
      }
      if(a!==b){
        adj[b].push([a,forward]);
        adj[a].push([b,back]);
      }
    }
    // Exact search, choosing the most constrained uncolored piece first.
    const pop=[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4],stack=[];
    function search(){
      let p=-1,best=-Infinity;
      for(let i=0;i<n;i++)if(!color[i]){
        const score=adj[i].length-pop[allowed[i]]*1024;
        if(score>best){p=i;best=score}
      }
      if(p<0)return true;
      const start=stack.length;
      for(let mask=allowed[p];mask;mask&=mask-1){
        const c=Math.log2(mask&-mask);
        color[p]=c+1;
        let ok=true;
        for(const [q,map] of adj[p]){
          if(color[q]||!(allowed[q]&map[c]))continue;
          stack.push(q,allowed[q]);
          if(!(allowed[q]&=~map[c])){ok=false;break}
        }
        if(ok&&search())return true;
        while(stack.length>start){const old=stack.pop();allowed[stack.pop()]=old}
      }
      color[p]=0;
      return false;
    }
    if(!search())return;
    return {count,cols:cols.length,rows:rows.length,index(group,id,other,p){
      if(cols.length===1&&rows.length===1)return color[p]-1;
      const [i,j]=id.split(':');
      return shift(+i,+j,color[p]-1);
    }};
  }

  return pattern=>{
    const g=graph(pattern);
    for(const [id,swap,turn,back] of [['01','10'],['012','021','120','201'],['0123','0132','0231']]){
      const translations=[[id,id],[id,swap],[swap,id],[swap,swap]];
      if(turn)translations.push([turn,id],[id,turn],[turn,turn]);
      if(back)translations.push([turn,back]);
      for(const [x,y] of translations){
        const result=solve(g,x,y);
        if(result)return result;
      }
    }
  };
})();
