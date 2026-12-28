'use strict';
window.fractals=(()=>{
  const patterns={},r=Math.sqrt(3),pi=Math.PI;
  const mix=([x,y],[u,v],t=.5)=>[x+t*(u-x),y+t*(v-y)];
  const rect=(x,y,w,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const rays=[[1,0],[.5,r/2],[-.5,r/2],[-1,0],[-.5,-r/2],[.5,-r/2]];
  const point=([x,y],i,s)=>[x+s*rays[i%6][0],y+s*rays[i%6][1]];
  const hex=(o,s)=>rays.map((_,i)=>point(o,i,s));

  // The smallest pieces stay fixed in world units. Each root extends past
  // the entire pan range, and only branches touching the viewport are visited.
  function define(name,span,labels,fabric,draw){
    patterns[name]={
      span,labels:labels.split('|'),fabric,fractal:true,
      shapeLabels:['Smallest','Second size','Third size','Fourth size','Larger pieces'],
      visit(left,top,right,bottom,emit){
        const visible=(x,y,w,h=w)=>x<=right&&y<=bottom&&x+w>=left&&y+h>=top;
        function inTriangle([x,y],[u,v],[a,b]){
          return Math.min(x,u,a)<=right&&Math.min(y,v,b)<=bottom&&
            Math.max(x,u,a)>=left&&Math.max(y,v,b)>=top;
        }
        function put(p,g,level,type=''){
          let x=Infinity,y=Infinity,u=-Infinity,v=-Infinity;
          for(const [a,b] of p){x=Math.min(x,a);y=Math.min(y,b);u=Math.max(u,a);v=Math.max(v,b)}
          if(!visible(x,y,u-x,v-y))return;
          // Printing needs a separate template per size, even for similar shapes.
          const key=type+':'+level;
          emit(p,g,key+':'+p[0]+':'+p[1]+':'+p[2],key,Math.min(level,4));
        }
        draw(put,visible,inTriangle,{left,top,right,bottom});
      }
    };
  }

  // Six sectors sharing an apex allow the gasket to grow in all directions.
  function triangular(name,ratio,span,labels,fabric){
    define(name,span,labels,fabric,(put,visible,inTriangle)=>{
      function split(a,b,c,n,g){
        if(!inTriangle(a,b,c))return;
        if(!n)return put([a,b,c],g,0,'triangle');
        const u=mix(a,b,1/ratio),v=mix(b,c,1/ratio),w=mix(c,a,1/ratio);
        const x=mix(b,a,1/ratio),y=mix(c,b,1/ratio),z=mix(a,c,1/ratio);
        if(ratio===2)put([u,v,w],(n+1)%3,n-1,'triangle');
        else put([u,x,v,y,w,z],(n+1)%3,n-1,'hex');
        split(a,u,z,n-1,g);split(x,b,v,n-1,g);split(w,y,c,n-1,g);
      }
      const depth=ratio===2?20:12,o=[0,0],outer=hex(o,ratio**depth);
      outer.forEach((p,i)=>split(o,p,outer[(i+1)%6],depth,3+i%2));
    });
  }
  triangular('sierpinski-triangles',2,26,'Large voids|Middle voids|Small voids|Up triangles|Down triangles',
    '20344c 147878 e38647 ffeaab f8d07c 243247');
  triangular('triadic-honeycomb',3,36,'Outer cells|Middle cells|Inner cells|Light points|Dark points',
    '194865 368d8c fbc766 fdf3d4 e87150 1f4350');

  define('fractal-pinwheels',24,'First slant|Second slant|Third slant|Fourth slant|Fifth slant',
    '683477 c5526c f1ae60 f8ecc9 277e89 45254a',(put,visible,inTriangle)=>{
      function piece(o,a,b,n){
        const angle=Math.atan2(a[1]-o[1],a[0]-o[0]);
        put([o,a,b],(Math.round(angle*5/pi)+5)%5,n);
      }
      // Keep the interior child whole and subdivide the four around it.
      function split(o,a,b,n){
        if(!inTriangle(o,a,b))return;
        if(!n)return piece(o,a,b,0);
        const m=mix(o,a),u=mix(a,b,.8),v=mix(a,b,.4),w=mix(o,u);
        piece(w,m,u,n-1);
        split(w,m,o,n-1);split(u,o,b,n-1);split(v,a,m,n-1);split(v,u,m,n-1);
      }
      const size=5**8;
      for(const x of [-size,size])for(const y of [-size,size])split([0,0],[2*x,0],[0,y],16);
    });

  // Each nine-patch rule leaves different cells intact at each level.
  function squares(name,span,labels,fabric,offset,rule){
    function walk(visible,cell,ground){
      function split(x,y,n){
        const size=3**n;
        if(!visible(x,y,size))return;
        const w=size/3;
        for(let i=0;i<3;i++)for(let j=0;j<3;j++){
          const a=x+i*w,b=y+j*w;
          if(!visible(a,b,w))continue;
          if(!rule(i,j))cell(a,b,w,(n+1)%3,n,i,j);
          else if(n>1)split(a,b,n-1);
          else ground?.(a,b);
        }
      }
      if(name==='vicsek-cross')return split(-(3**12)/2,-(3**12)/2,12);
      for(const x of [0,-(3**12)])for(const y of [0,-(3**12)])split(x-offset,y-offset,12);
    }
    define(name,span,labels,fabric,(put,visible)=>walk(visible,(a,b,w,color,n,i,j)=>{
      if(name==='fractal-stars'&&i!==j){
        const p=rect(a,b,w),k=i===0?1:i===2?3:j===0?2:0;
        const u=p[k],v=p[(k+1)%4],s=p[(k+2)%4],t=p[(k+3)%4],m=mix(s,t);
        put([u,v,m],n%2,n-1,'point');
        put([v,s,m],2,n-1,'wing');put([u,m,t],2,n-1,'wing');
      }else put(rect(a,b,w),name==='fractal-stars'?4:color,n-1);
    },(x,y)=>put(rect(x,y,1),3,0)));
    if(name==='sierpinski-carpet')patterns[name].previewSquares={walk,ground:3};
  }
  squares('sierpinski-carpet',40,'Large squares|Medium squares|Small squares|Ground',
    'f1b349 e45b45 53b9a8 173857 74b6c4 203957',10,(i,j)=>i!==1||j!==1);
  patterns['sierpinski-carpet'].outlines=false;
  squares('vicsek-cross',44,'Outer fields|Middle fields|Inner fields|Crosses',
    '283d61 47878b f5bc57 fcf0d7 bb6349 233352',13.5,(i,j)=>i===1||j===1);
  squares('fractal-stars',42,'Light rays|Dark rays|Ground|Flecks|Star centers',
    'edac48 d7514a f9f1de 74b8ae 214364 352d44',13.5,(i,j)=>i!==1&&j!==1);

  define('hexaflake',34,'Large gaps|Middle gaps|Small gaps|Center hexagons|Outer hexagons',
    '8c324f e66a4e f5ba58 508b93 f8e7bf 422940',(put,visible)=>{
      function split(o,n,g){
        const s=3**n;
        if(!visible(o[0]-s,o[1]-s,2*s))return;
        if(!n)return put(hex(o,1),g,0,'hex');
        const w=s/3;
        split(o,n-1,3);
        for(let i=0;i<6;i++){
          const a=point(o,i,w),b=point(o,i+1,w),c=point(a,i+1,w);
          put([a,b,c],(n+1)%3,n-1,'triangle');
          put([c,point(c,i,w),point(c,i+1,w)],(n+1)%3,n-1,'triangle');
          split(point(o,i,2*w),n-1,4);
        }
      }
      split([0,0],12,3);
    });

  define('tromino-cascade',30,'Large elbows|Medium elbows|Small elbows|Right turns|Left turns',
    '5a3569 ba4b63 f18c52 fde9be 47979a 352f47',(put,visible)=>{
      // The missing quadrant lies opposite (x,y). The signs select its rotation.
      function elbow(x,y,u,v,g,n){
        put([[x,y],[x+2*u,y],[x+2*u,y+v],[x+u,y+v],[x+u,y+2*v],[x,y+2*v]],g,n);
      }
      function split(x,y,a,b,n){
        if(!visible(Math.min(x,x+a),Math.min(y,y+b),Math.abs(a)))return;
        if(!n)return elbow(x,y,a/2,b/2,a*b>0?3:4,0);
        elbow(x+a/4,y+b/4,a/4,b/4,(n+1)%3,n-1);
        split(x,y,a/2,b/2,n-1);
        split(x+a,y,-a/2,b/2,n-1);
        split(x,y+b,a/2,-b/2,n-1);
      }
      for(const x of [-1,1])for(const y of [-1,1])split(0,0,x*2**21,y*2**21,20);
    });

  define('dyadic-diamonds',32,'Large diamonds|Middle diamonds|Small diamonds|Light seams|Dark seams',
    '22365b 298795 96ceb1 f6cb70 fdedd0 1e394c',(put,visible,inTriangle)=>{
      function split(o,a,b,n,g){
        if(!inTriangle(o,a,b))return;
        if(!n)return put([o,a,b],g,0,'triangle');
        const m=mix(a,b),u=mix(o,a),v=mix(o,b);
        put([o,u,m,v],(n+1)%3,n-1,'square');
        split(u,a,m,n-1,g);split(v,m,b,n-1,g);
      }
      const s=2**20/Math.SQRT2;
      for(const x of [s,-s])for(const y of [s,-s]){
        split([x,y],[0,0],[2*x,0],20,3);
        split([x,y],[0,0],[0,2*y],20,4);
      }
    });

  define('cantor-loom',48,'Vertical bands|Horizontal bands|Small checks|Large checks|Crossings',
    '38618e 69af9e f9eac9 e25954 f5ab46 27384f',(put,visible,inTriangle,{left,top,right,bottom})=>{
      function intervals(lo,hi){
        const list=[];
        function split(x,n){
          const size=3**n;
          if(x+size<lo||x>hi)return;
          if(!n)return list.push([x,1,0]);
          const w=size/3;
          split(x,n-1);
          if(x+w<=hi&&x+2*w>=lo)list.push([x+w,w,n-1]);
          split(x+2*w,n-1);
        }
        split(-(3**12),12);split(0,12);
        return list;
      }
      const xs=intervals(left,right),ys=intervals(top,bottom);
      for(const [x,w,i] of xs)for(const [y,h,j] of ys){
        const g=i===j?(i?3:2):i&&j?4:i>j?0:1;
        put(rect(x,y,w,h),g,Math.max(i,j),Math.min(i,j));
      }
    });

  define('fibonacci-squares',34,'North|East|South|West|Seed',
    'f8ca67 da6345 256377 66b0a3 fbf1d4 1d3846',put=>{
      let x=0,y=0,w=1,h=1;
      put(rect(0,0,1),4,0);
      for(let n=0;n<32;n++){
        const side=n%4,s=side%2?h:w;
        const a=side===3?x-s:side===1?x+w:x;
        const b=side===0?y-s:side===2?y+h:y;
        put(rect(a,b,s),side,n);
        x=Math.min(x,a);y=Math.min(y,b);
        if(side%2)w+=s;else h+=s;
      }
    });
  return patterns;
})();
