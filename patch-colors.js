'use strict';
window.PatchColors=pattern=>{
  let bounds,colors=new Map(),viewer;
  const eps=1e-8;

  // Some substitution seams are shared by unequal pieces with no common
  // vertex. Check a positive length of overlap, in either winding.
  function adjacent(a,b){
    for(const e of a)for(const f of b){
      const x=e[0],y=e[1],u=e[2],v=e[3],X=f[0],Y=f[1],U=f[2],V=f[3];
      if(Math.abs(u*V-v*U)>eps||Math.abs(u*(Y-y)-v*(X-x))>eps)continue;
      const start=u*(X-x)+v*(Y-y),end=start+u*U+v*V;
      if(Math.max(start,end)>eps&&Math.min(start,end)<u*u+v*v-eps)return true;
    }
    return false;
  }
  function graph(bounds){
    const grid=new Map(),ids=[],adj=[];
    pattern.visit(...bounds,(pts,g,id)=>{
      const i=ids.length;
      ids.push(id);adj.push([]);
      let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
      const edges=pts.map(([x,y],k)=>{
        left=Math.min(left,x);right=Math.max(right,x);
        top=Math.min(top,y);bottom=Math.max(bottom,y);
        const [u,v]=pts.at(k-1);
        return [x,y,u-x,v-y];
      });
      const l=Math.floor((left-eps)/2),t=Math.floor((top-eps)/2);
      const piece={i,l,t,edges};
      for(let y=t;y<=(bottom+eps)/2;y++)for(let x=l;x<=(right+eps)/2;x++){
        const key=x+y*1e6,cell=grid.get(key);
        if(!cell){grid.set(key,[piece]);continue}
        for(const q of cell){
          if(x!==Math.max(l,q.l)||y!==Math.max(t,q.t)||!adjacent(q.edges,edges))continue;
          adj[q.i].push(i);adj[i].push(q.i);
        }
        cell.push(piece);
      }
    });
    return {ids,adj};
  }
  // Every visible Sadun patch peels from its boundary. Reverse that order
  // to face at most two already-colored neighbors. A final split contains
  // three pairwise adjacent triangles, so two colors cannot suffice.
  function color(adj,previous){
    const degree=adj.map(row=>row.length),stack=[];
    for(let i=0;i<adj.length;i++)if(degree[i]<3)stack.push(i);
    for(const p of stack)for(const q of adj[p])if(--degree[q]===2)stack.push(q);
    if(stack.length!==adj.length)return colorCore(adj,previous);
    const out=new Int8Array(adj.length).fill(-1);
    while(stack.length){
      const p=stack.pop();
      let mask=7;
      for(const q of adj[p])if(out[q]>=0)mask&=~(1<<out[q]);
      const c=previous[p];
      out[p]=c!=null&&mask&(1<<c)?c:Math.log2(mask&-mask);
    }
    return out;
  }

  // Two triangles sharing an edge force equal colors at their opposite
  // corners. Merge these, and postpone vertices with at most two neighbors.
  function colorCore(adj,previous=[]){
    const g=adj.map(ns=>new Set(ns)),todo=adj.map((_,i)=>i),history=[];
    const pending=new Uint8Array(adj.length).fill(1);
    function enqueue(i){
      if(!pending[i]){pending[i]=1;todo.push(i)}
    }
    while(todo.length){
      const x=todo.pop(),N=g[x];pending[x]=0;if(!N)continue;
      if(N.size<3){
        for(const y of N){g[y].delete(x);enqueue(y)}
        g[x]=null;history.push([x,N]);continue;
      }
      for(const y of N){
        let a;
        for(const b of g[y])if(N.has(b)){
          if(a===undefined){a=b;continue}
          for(const z of g[b]){g[z].delete(b);g[z].add(a);g[a].add(z);enqueue(z)}
          for(const z of g[a])enqueue(z);
          g[b]=null;history.push([b,null,a]);enqueue(a);a=-1;break;
        }
        if(a===-1)break
      }
    }
    const key=[],left=[];
    for(let i=0;i<g.length;i++)if(g[i]){key[i]=left.length;left.push(i)}
    const c=solve(left.map(i=>Array.from(g[i],j=>key[j])),left.map(i=>previous[i]));
    const out=[];left.forEach((i,k)=>out[i]=c[k]);
    for(let i=history.length-1;i>=0;i--){
      const [x,N,a]=history[i];
      if(!N){out[x]=out[a];continue}
      let m=7;for(const y of N)m&=~(1<<out[y]);
      out[x]=(previous[x]!=null&&m&(1<<previous[x]))?previous[x]:Math.log2(m&-m)
    }
    return out;
  }
  // Bits 1, 2 and 4 are the remaining choices. A forced assignment records
  // why the other choices vanished. On a conflict, resolve those reasons
  // into a forbidden combination and jump to the last relevant decision.
  function solve(adj,previous){
    const n=adj.length,mask=new Uint8Array(n).fill(7),stack=[],decisions=[];
    const reason=Array(n),cause=Array(n*8),watch=Array.from({length:8*n},()=>[]);
    const trail=[],levels=new Int32Array(n),seen=new Int32Array(n),last=new Uint8Array(n),score=new Float64Array(n);
    let conflicts=0,head=0,weight=1;
    const active=x=>mask[x>>3]===(x&7);
    const frontier=[],pos=new Int32Array(n);
    function update(i,b){
      if(mask[i]===3||mask[i]===5||mask[i]===6){
        const j=pos[i],v=frontier.pop();
        if(v!==i){frontier[j]=v;pos[v]=j}
      }
      if(b===3||b===5||b===6){pos[i]=frontier.length;frontier.push(i)}
      mask[i]=b;
    }
    function set(i,b,why){
      const old=mask[i];stack.push(i,old);update(i,b);
      if(why)cause[i*8+(b^old)]=why;
      if(!(b&(b-1))){
        const u=b===1?2:1,v=b===4?2:4;
        reason[i]=why?cause[i*8+u].concat(cause[i*8+v]):null;
        levels[i]=decisions.length;trail.push(i*8+b);last[i]=b;
      }
    }
    function propagate(){
      while(head<trail.length){
        const x=trail[head++],c=x&7;
        for(const y of adj[x>>3])if(c&mask[y]){
          if(mask[y]===c)return [x,y*8+c];
          set(y,mask[y]^c,[x]);
        }
        const list=watch[x];
        next:for(let i=list.length-1;i>=0;i--){
          const cls=list[i];if(cls[0]===x){cls[0]=cls[1];cls[1]=x}
          const y=cls[0],v=y>>3,b=y&7;
          if(!(mask[v]&b))continue;
          for(let j=2;j<cls.length;j++)if(!active(cls[j])){
            watch[cls[j]].push(cls);cls[1]=cls[j];cls[j]=x;
            list[i]=list.at(-1);list.pop();continue next;
          }
          if(mask[v]===b)return cls;
          set(v,mask[v]^b,cls.slice(1));
        }
      }
    }
    function learn(q){
      conflicts++;weight*=1.01;
      if(weight>1e100){for(let i=0;i<n;i++)score[i]*=1e-100;weight*=1e-100}
      let depth=decisions.length,k=trail.length,needed=0,x,jump=0;
      const deps=[-1];
      for(;;){
        for(const y of q){
          const v=y>>3;
          if(!levels[v]||seen[v]===conflicts)continue;
          seen[v]=conflicts;score[v]+=weight;
          if(levels[v]===depth)needed++;
          else if(levels[v]>jump){
            jump=levels[v];if(deps.length>1)deps.push(deps[1]);deps[1]=y;
          }else deps.push(y);
        }
        if(!needed)throw Error('impossible');
        do{x=trail[--k]}while(seen[x>>3]!==conflicts);
        if(!--needed)break;
        q=reason[x>>3];
      }
      deps[0]=x;
      if(deps.length>1){watch[x].push(deps);watch[deps[1]].push(deps)}
      const [size,count]=decisions[jump];decisions.length=jump;
      while(stack.length>size){const b=stack.pop();update(stack.pop(),b)}
      head=trail.length=count;
      set(x>>3,mask[x>>3]^(x&7),deps.slice(1));
    }
    for(;;){
      const conflict=propagate();if(conflict){learn(conflict);continue}
      if(trail.length===n)break;
      let best=-1,v;
      if(frontier.length){
        for(const i of frontier){
          const value=(previous[i]!=null?1000:0)+score[i]/weight*5+adj[i].length;
          if(value>best||value===best&&i>v){best=value;v=i}
        }
      }else for(let i=n-1;i>=0;i--){
        const value=(previous[i]!=null?1000:0)+adj[i].length; if(mask[i]===7&&value>best){best=value;v=i}
      }
      const b=mask[v],pref=previous[v]==null?last[v]:1<<previous[v];
      decisions.push([stack.length,trail.length]);
      set(v,b&pref||b&-b,null);
    }
    return Array.from(mask,m=>m===4?2:m===2?1:0);
  }

  function prepare(l,t,r,b,printing){
    if(printing&&!viewer)viewer={bounds,colors};
    if(bounds&&bounds[0]+6<l&&bounds[1]+6<t&&bounds[2]-6>r&&bounds[3]-6>b)return;
    const pad=8+Math.max(r-l,b-t)*.08;
    bounds=[l-pad,t-pad,r+pad,b+pad];
    const {ids,adj}=graph(bounds);
    const result=color(adj,ids.map(id=>colors.get(id)));
    colors=new Map();
    ids.forEach((id,i)=>colors.set(id,result[i]));
  }
  function restore(){
    if(viewer)({bounds,colors}=viewer);
    viewer=null;
  }
  return {count:3,prepare,restore,index:(g,id)=>colors.get(id)};
};
