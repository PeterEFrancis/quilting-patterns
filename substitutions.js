'use strict';
window.substitutions=(()=>{
  const source=(publisher,slug)=>({publisher,url:'https://tilings.math.uni-bielefeld.de/substitution/'+slug+'/'});
  const mix=([x,y],[u,v],t)=>[x+t*(u-x),y+t*(v-y)];
  const opposite=(a,b,c)=>[a[0]+b[0]-c[0],a[1]+b[1]-c[1]];

  // Baake–Frettlöh. Split a pair of pinwheel triangles twice, then
  // reunite all 50 descendants at their hypotenuses. The operation closes
  // inside either parent. Build these two lists only once, in local units.
  function rule(domino){
    const children=[],waiting=new Map();
    function split(o,a,b,n){
      if(!n){
        const key=a.map((v,i)=>Math.round(25*(v+b[i]))).join();
        if(!waiting.has(key)){waiting.set(key,o);return}
        const d=waiting.get(key);
        waiting.delete(key);
        const kind=Number(Math.hypot(d[0]-a[0],d[1]-a[1])<.3);
        children.push({kind,points:[o,a,b,d]});
        return;
      }
      const m=mix(o,a,.5),u=mix(a,b,.8),v=mix(a,b,.4),w=mix(o,u,.5);
      split(w,m,o,n-1);split(u,o,b,n-1);split(v,a,m,n-1);
      split(w,m,u,n-1);split(v,u,m,n-1);
    }
    const a=[2,0],b=[0,1];
    split([0,0],a,b,2);
    if(domino)split([2,1],b,a,2);
    else split([.8,1.6],a,b,2);
    return children;
  }
  const rules=[rule(false),rule(true)];
  const kiteDomino={
    minimum:{patch:true},
    source:source('Baake & Frettlöh','kite-domino'),span:19,
    labels:['First kites','Second kites','Light dominoes','Dark dominoes'],
    shapeLabels:['Kite','Domino'],fabric:'f4a847 e36349 f6e7bf 267885 284d65 273a44',
    visit(left,top,right,bottom,emit){
      function split([o,a,b,d],kind,n,id){
        if(Math.max(o[0],a[0],b[0],d[0])<left||Math.min(o[0],a[0],b[0],d[0])>right||
           Math.max(o[1],a[1],b[1],d[1])<top||Math.min(o[1],a[1],b[1],d[1])>bottom)return;
        const x=(a[0]-o[0])/2,y=(a[1]-o[1])/2,u=b[0]-o[0],v=b[1]-o[1];
        if(!n){
          const group=kind?2+Number(Math.abs(x)>Math.abs(y)):Number(a[1]>b[1]);
          emit([o,a,d,b],group,String(id),kind);
          return;
        }
        const map=([s,t])=>[o[0]+s*x+t*u,o[1]+s*y+t*v];
        rules[kind].forEach((child,i)=>split(child.points.map(map),child.kind,n-1,id*25+i));
      }
      const L=5**9;
      split([[-L,-L/2],[L,-L/2],[-L,L/2],[L,L/2]],1,9,0);
    }
  };

  // Danzer's three isosceles triangles have apex angles pi/7, 3pi/7 and
  // 5pi/7. The published corner dot marks a for the first two and b for
  // the obtuse one. Keep this ordering as each triangle is reflected.
  const t=Math.PI/7,scale=1+2*Math.cos(t),c=1/(2*Math.sin(t/2)),f=c+scale-1;
  // Relative colors for each child, in the order of the substitutions below.
  const shifts=[[1,2,2,1,1],[2,2,1,1,0,2,1,0,1],[1,2,1,1,2,0,2,1]];
  const danzer={
    minimum:{count:3},
    source:source('Ludwig Danzer','danzers-7-fold'),span:25,
    labels:['Needles','First fans','Second fans','First wings','Second wings'],
    shapeLabels:['Narrow triangle','Broad triangle','Obtuse triangle'],
    fabric:'fbba52 83c3ba 377f88 314269 652e56 222c44',
    visit(left,top,right,bottom,emit){
      function split(o,a,b,kind,n,id,color=0){
        if(Math.max(o[0],a[0],b[0])<left||Math.min(o[0],a[0],b[0])>right||
           Math.max(o[1],a[1],b[1])<top||Math.min(o[1],a[1],b[1])>bottom)return;
        if(!n){
          const hand=(a[0]-o[0])*(b[1]-o[1])>(a[1]-o[1])*(b[0]-o[0]);
          emit([o,a,b],kind?2*kind-1+Number(hand):0,String(id),kind,kind,color);
          return;
        }
        let i=0;
        const put=(child,o,a,b)=>split(o,a,b,child,n-1,id*10+i,(color+shifts[kind][i++])%3);
        if(kind===0){
          const p=mix(o,a,1/scale),q=mix(o,b,1/scale),m=opposite(p,q,o);
          put(0,o,q,p);put(0,m,q,p);put(1,m,a,b);
          put(2,m,a,p);put(2,m,b,q);
        }else if(kind===1){
          const p=mix(a,o,1/scale),q=mix(b,o,1/scale);
          const r=mix(a,b,1/scale),s=mix(b,a,1/scale);
          const u=mix(o,r,c/(1+f)),v=mix(o,s,c/(1+f)),m=mix(o,s,f/(1+f));
          put(2,u,o,p);put(2,v,o,q);put(2,u,o,m);
          put(1,p,a,r);put(1,p,r,u);put(1,m,r,u);
          put(0,r,s,m);put(1,q,s,v);put(1,q,b,s);
        }else{
          const p=mix(a,o,1/scale),q=mix(o,b,1/scale);
          const r=mix(a,b,c/(scale*f)),s=mix(b,a,c/(scale*f));
          const u=opposite(p,r,a),v=mix(r,s,f/(scale+f));
          put(0,a,r,p);put(0,u,r,p);put(2,u,v,r);put(2,u,o,p);
          put(1,u,o,v);put(1,q,o,v);put(1,q,v,s);put(2,s,b,q);
        }
      }
      const L=scale**13,x=L*scale/2,y=L*c*Math.cos(3*t/2);
      split([0,-2*y/3],[-x,y/3],[x,y/3],1,13,0);
    }
  };
  return {'kite-domino':kiteDomino,'danzer-sevenfold':danzer};
})();
