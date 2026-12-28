'use strict';
window.studioTiles=(()=>{
  const tiles={},r=Math.sqrt(3),h=r/2,pi=Math.PI;
  const define=(slug,width,height,span,labels,fabric,build)=>{
    tiles[slug]={width,height,span,labels:labels.split('|'),fabric,build};
  };
  const repeat=(w,h,fn)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)fn(i,j)};
  const rect=(x,y,w=1,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const shift=(pts,x,y)=>pts.map(([u,v])=>[x+u,y+v]);
  function place(add,x=0,y=0,a=0){
    const c=Math.cos(a),s=Math.sin(a);
    return (pts,g)=>add(pts.map(([u,v])=>[x+u*c-v*s,y+u*s+v*c]),g);
  }
  const hex=[[1,0],[.5,h],[-.5,h],[-1,0],[-.5,-h],[.5,-h]];
  const regular=(n,R,offset=0)=>Array.from({length:n},(_,i)=>{
    const a=2*pi*i/n+offset;
    return [R*Math.cos(a),R*Math.sin(a)];
  });

  define('elongated-triangles',6,2+2*h,13,'First squares|Second squares|Third squares|Upper teeth|Lower teeth',
    '163b65 348e97 e26540 ffd173 fff0d3 173553',add=>{
      repeat(6,2,(i,j)=>{
        const put=place(add,i+j/2,j*(1+h));
        put(rect(0,0),[0,1,2,1,0,0][(i+3*j)%6]);
        put([[0,1],[1,1],[.5,1+h]],3+j);
        put([[.5,1+h],[1,1],[1.5,1+h]],4-j);
      });
    });

  // The dual of the snub hexagonal grid. Two sectors at each vertex
  // belong to one hexagon, and the remaining four are triangles.
  define('floret-pentagons',7,7*r,11,'First petals|Second petals|Third petals|Fourth petals|Fifth petals',
    '473451 8b4066 d75351 f79753 ffe3a8 382b45',add=>{
      const residues=[1,3,2,6,4,5];
      repeat(7,14,(i,j)=>{
        const x=i+j%2/2,t=(i-Math.floor(j/2)+3*j)%7;
        if(!t)return;
        const k=residues.indexOf(7-t),points=[hex[k]];
        for(let m=1;m<=4;m++){
          const [a,b]=hex[(k+m)%6],[u,v]=hex[(k+m+1)%6];
          points.push([(a+u)/3,(b+v)/3]);
        }
        add(shift(points,x,j*h),[0,1,2,3,4,2][k]);
      });
    });

  define('prismatic-pentagons',6,2+2*h,10,'First peaks|Second peaks|Third peaks|Light peaks|Shadow peaks',
    'f07455 237c84 72b89a fff0bd 183b56 244148',add=>{
      repeat(6,2,(i,j)=>{
        for(const sign of [-1,1]){
          const points=[[-.5,.5],[.5,.5],[.5,-h/3],[0,-2*h/3],[-.5,-h/3]];
          const x=i+j/2,y=j*(1+h)+(sign<0?1:0);
          add(points.map(([u,v])=>[x+u,y+sign*v]),sign<0?3+(i+j)%2:(i+j)%3);
        }
      });
    });

  define('dart-wheels',3,r,9,'First darts|Second darts|Third darts|Fourth darts|Links',
    '642d60 d85d70 257883 50adac fce3a1 3b2740',add=>{
      const a=[1,0],b=[.5,h],notch=[.45,h*.18];
      for(let j=0;j<2;j++)for(let i=0;i<6;i++){
        const piece=place(add,1.5*j,h*j,i*pi/3);
        piece([[0,0],a,notch,b],2*j+i%2);
        if(i<3)piece([a,[1.5-notch[0],h-notch[1]],b,notch],4);
      }
    });

  define('interlocking-arrows',5,4,12,'Forward|Reverse|Accent forward|Accent reverse',
    'e76339 ffc755 244366 70bfbb fbf1bb 26384d',add=>{
      const arrow=[[0,0],[1.5,0],[1.5,-.5],[2.5,.5],[1.5,1.5],[1.5,1],[0,1]];
      repeat(2,2,(i,j)=>{
        const x=2.5*i,y=2*j,g=(i^j)*2;
        add(shift(arrow,x,y),g);
        add(shift(arrow.map(([u,v])=>[1.5-u,v]),x,y+1),g+1);
      });
    });

  define('hexagon-whirls',9,3*r,11,'Aqua whirls|Gold whirls|Coral whirls',
    '117580 ffcc72 cb4c42 f4eadb 53afbd 193344',add=>{
      // The second half of each edge is a half-turn of the first.
      const points=[];
      hex.forEach(([x,y],i)=>{
        const [u,v]=hex[(i+1)%6];
        for(const [t,z] of [[0,0],[.24,0],[.24,.19],[.5,.19],[.5,-.19],[.76,-.19],[.76,0]])
          points.push([x+t*(u-x)+z*(v-y),y+t*(v-y)-z*(u-x)]);
      });
      repeat(6,3,(i,j)=>add(shift(points,1.5*i,r*(j+i%2/2)),(j+2*i-Math.floor(i/2))%3));
    });

  define('tetromino-maze',8,8,17,'First hooks|Second hooks|Third hooks|Fourth hooks|Highlights',
    '36325c 446a96 76b798 ffe09c ec7050 242346',add=>{
      const tee=[[0,0],[3,0],[3,1],[2,1],[2,2],[1,2],[1,1],[0,1]];
      repeat(2,2,(i,j)=>{
        for(let k=0;k<4;k++){
          const put=place(add,4*i,4*j,k*pi/2);
          put(shift(tee,-2,-2).map(([x,y])=>[(i^j)?-x:x,y]),(k+2*i+j)%5);
        }
      });
    });

  define('tangrams',8,8,16,'First triangles|Medium triangles|Small triangles|Squares|Second triangles and slants',
    '1c5760 f6b557 cf5551 f8e8bd 63aa93 273843',add=>{
      repeat(2,2,(i,j)=>{
        const put=place(add,4*i,4*j,(i+3*j+2*i*j)*pi/2);
        put([[-2,-2],[2,-2],[0,0]],0);
        put([[-2,-2],[0,0],[-2,2]],4);
        put([[2,2],[0,2],[2,0]],1);
        put([[-2,2],[-1,1],[0,2]],2);
        put([[0,0],[1,-1],[1,1]],2);
        put([[0,0],[1,1],[0,2],[-1,1]],3);
        put([[1,-1],[2,-2],[2,0],[1,1]],4);
      });
    });

  // Three sets of bands on a triangular grid. Each passes above the next
  // and below the previous, leaving one small hexagonal opening per crossing.
  define('triaxial-weave',1,r,8,'Horizontal bands|Rising bands|Falling bands|Binding|Openings',
    'bf4742 278789 e7a34b fce4aa 152f4b 212d3c',add=>{
      for(const [x,y] of [[0,0],[.5,h]]){
        add(shift(regular(6,1/3),x,y),4);
        for(let i=0;i<3;i++){
          const put=place(add,x,y,2*i*pi/3);
          const band=(a,b,g)=>put(rect(-1/3,a,2/3,b-a).map(([u,v])=>[u+v/2,h*v]),g);
          band(1/3,.60,i);
          band(.60,2/3,3);
        }
      }
    });

  define('basket-twill',4,4,18,'Warp|Weft|Light warp|Light weft|Turnbacks',
    '2c425d b7654b 7396a9 f2ca87 f8ead5 362e31',add=>{
      repeat(4,4,(i,j)=>{
        const k=(i+j)%4;
        if(k%2)return;
        const put=place(add,i+(k?1:0),j,k*pi/4);
        put(rect(0,0,1.75,1),(k?0:1)+2*(i%2));
        put(rect(1.75,0,.25,1),4);
      });
    });

  define('linked-squares',10,10,34,'First links|Second links|Ground',
    '256674 e26f43 fceeca 20354a 5a9587 28283a',add=>{
      // The horizontal sides pass over the adjacent upright sides.
      for(let i=0;i<2;i++){
        const put=place(add,5*i,5*i);
        for(const sign of [-1,1]){
          const x=3.5*sign-.5;
          put(rect(-4,x,8,1),i);
          put(rect(x,-1,1,2),i);
          put(rect(x,-3),i);
          put(rect(x,2),i);
          put(rect(2*sign-1,-1,2),2);
          put(rect(2.5*sign-.5,2),2);
        }
        put(rect(-1,-3,2,6),2);
        put(rect(4,-1,2),2);
      }
    });

  define('running-braid',6,6,14,'First strand|Second strand|Third strand|Left turn|Right turn',
    '284c68 f3bb4e d05844 538b93 ffecc5 272f3f',add=>{
      for(let k=0;k<2;k++){
        const strands=[0,1,2];
        for(let j=0;j<6;j++){
          const i=j%2,put=place(add,3*k+i,j);
          const over=i^k;
          const cross=(p,g)=>put(p.map(([x,y])=>[over?2-x:x,y]),g);
          cross([[0,0],[1,0],[2,1],[1,1]],strands[i+over]);
          cross([[1,0],[2,0],[2,1]],strands[i+1-over]);
          cross([[0,0],[1,1],[0,1]],strands[i+1-over]);
          const a=i?-1:2;
          put([[a,0],[a+1,0],[a+i,1]],strands[i?0:2]);
          put([[a+i,1],[a+1-i,0],[a+1-i,1]],3+k);
          [strands[i],strands[i+1]]=[strands[i+1],strands[i]];
        }
      }
    });

  define('argyle',8,12,24,'First diamonds|Second diamonds|Third diamonds|Fourth diamonds|Overcheck',
    '163854 558597 317670 b85446 f9dfa5 263950',add=>{
      const grid=[0,.456,.544,1];
      repeat(2,4,(i,j)=>{
        const x=4*i+2*(j%2),y=3*j;
        repeat(3,3,(a,b)=>{
          const cell=rect(grid[a],grid[b],grid[a+1]-grid[a],grid[b+1]-grid[b]);
          add(cell.map(([u,v])=>[x+2*(u-v),y+3*(u+v-1)]),
            a===1||b===1?4:2*(j%2)+(i+Math.floor(j/2))%2);
        });
      });
    });

  // Clip a periodic field of Voronoi cells at each pair's perpendicular bisector.
  define('terrazzo',8,8,16,'First stones|Second stones|Third stones|Fourth stones|Fifth stones',
    '163956 509d9c e2a044 e16853 f6eed6 24324a',add=>{
      const seeds=[[.3,.8,2],[2.3,.4,1],[3.6,1,3],[5.7,.5,0],[7.4,1.9,4],[1.4,2.6,0],
        [3,2.3,4],[4.8,2.8,2],[6,2.1,1],[.1,4.5,1],[2.3,4.2,3],[4.2,4.7,0],
        [6.2,4.2,4],[7.2,5.5,3],[1.4,6.2,4],[3.4,6.4,2],[5.3,6,1],[6.1,7.6,3],[7.6,7,0]];
      for(const [x,y,g] of seeds){
        let pts=rect(-4,-4,8);
        for(const [u,v] of seeds)repeat(3,3,(i,j)=>{
          const a=u-x+8*(i-1),b=v-y+8*(j-1),d=a*a+b*b;
          if(!d||d>36)return;
          const next=[];
          pts.forEach(([p,q],index)=>{
            const [s,t]=pts[(index+1)%pts.length],m=a*p+b*q-d/2,n=a*s+b*t-d/2;
            if(m<=0)next.push([p,q]);
            if(m*n<0)next.push([p+(s-p)*m/(m-n),q+(t-q)*m/(m-n)]);
          });
          pts=next;
        });
        add(shift(pts,x,y),g);
      }
    });

  define('diamond-chains',12,4,19,'Outer links|Inner links|Rising stripes|Falling stripes|Highlights',
    '26435c fdf0d0 388c83 8dc9ad e87547 223745',add=>{
      repeat(3,4,(i,j)=>{
        const put=place(add,4*i+2*(j%2),j);
        for(let n=-1;n<=1;n++)
          put([[4*n-2,0],[4*n,-1],[4*n+2,0],[4*n,1]].map(([x,y])=>[x/3,y/3]),n?0:(i+j)%3?1:4);
        for(const a of [-1,1])for(const b of [-1,1])
          put([[4,1],[0,3],[0,1],[2,0]].map(([x,y])=>[a*x/3,b*y/3]),a*b>0?2:3);
      });
    });

  define('persian-lattice',6,6,18,'Petals|Ground|Lattice|Center|Inlay',
    '267f7f 133852 f5d499 e88542 fff7da 182c42',add=>{
      // Eight kites around a small central octagon and four corner inlays.
      const outer=[[3,0],[3,3],[0,3],[-3,3],[-3,0],[-3,-3],[0,-3],[3,-3]];
      const ring=regular(8,.68,pi/8),notch=regular(8,1.4,pi/8),tips=regular(8,2.6);
      add(ring,3);
      for(let i=0;i<8;i++){
        const j=(i+1)%8,k=(i+7)%8;
        add([ring[k],notch[k],tips[i],notch[i],ring[i]],i%2?2:0);
        const p=outer[i],q=outer[j],a=tips[i],b=tips[j],c=notch[i];
        add([a,c,b],1);
        const apex=[(p[0]+q[0])/2,(p[1]+q[1])/2];
        add([a,b,apex],4);
        add([p,a,apex],i%2?0:1);
        add([q,b,apex],j%2?0:1);
      }
    });

  define('pyramid-field',8,8,19,'Sunlit slopes|North slopes|Side slopes|Dark slopes|Shadow',
    'fff3c1 efab50 d7653f 923f43 47314a 522e36',add=>{
      repeat(2,2,(i,j)=>{
        const put=place(add,4*i,4*j),p=rect(-2,-2,3);
        const apex=(i^j)?[-1.25,-1.25]:[.25,.25];
        p.forEach((v,k)=>put([v,p[(k+1)%4],apex],[1,3,2,0][k]));
        put([[1,-2],[2,-1],[2,2],[1,1]],4);
        put([[-2,1],[1,1],[2,2],[-1,2]],4);
        put([[1,-2],[2,-2],[2,-1]],0);
        put([[-2,1],[-1,2],[-2,2]],0);
      });
    });

  define('cube-steps',9,9,15,'Treads|Light treads|Risers|Dark risers|Accent steps',
    '5bc2b9 fff0bd 256183 183858 f5a34b 19334c',add=>{
      // One isometric tread and its riser. The next row climbs half a unit.
      repeat(9,6,(x,j)=>{
        const i=x+j,y=(x/2+j*1.5)%9,put=place(add,x,y);
        const accent=i%3===0;
        put([[0,0],[1,.5],[0,1],[-1,.5]],accent?4:j%3===1?1:0);
        put([[-1,.5],[0,1],[0,1.5],[-1,1]],accent?3:2);
      });
    });

  define('twisted-grid',14,14,28,'Light checks|Dark checks|Center highlights|Center shadows',
    'fff2d5 193652 83d2bf 137988 f9b147 102946',add=>{
      function twist([x,y]){
        const t=1.48*Math.max(0,1-(x*x+y*y)/49)**2;
        return [x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];
      }
      repeat(14,14,(i,j)=>{
        const x=i-7,y=j-7;
        add(rect(x,y).map(twist),(i+j)%2+(Math.hypot(x+.5,y+.5)<4?2:0));
      });
    });

  define('pleated-fans',8,8,17,'First pleats|First shadows|Second pleats|Second shadows|Fold ends',
    'efad65 a33952 b9dbd4 275075 522b55 35273e',add=>{
      repeat(2,2,(i,j)=>{
        const put=place(add,4*i,4*j,(i-j)*pi/2);
        const edge=t=>t<=4?[t-2,-2]:[2,t-6];
        for(let k=0;k<8;k++){
          const a=edge(k),b=edge(k+1),tip=[-2,2],shade=k%2+2*(i^j);
          const c=a.map((v,n)=>.8*v+.2*tip[n]);
          put([tip,c,b],shade);
          put([a,b,c],k%2?4:shade+1);
        }
      });
    });

  const mid=([x,y],[u,v])=>[(x+u)/2,(y+v)/2];
  define('sierpinski-triangles',8,8*r,20,'Large voids|Middle voids|Small voids|Up triangles|Down triangles',
    '20344c 147878 e38647 ffeaab f8d07c 243247',add=>{
      function divide(a,b,c,n,g){
        if(n===3)return add([a,b,c],g);
        const u=mid(a,b),v=mid(b,c),w=mid(c,a);
        add([u,v,w],n);
        divide(a,u,w,n+1,g); divide(u,b,v,n+1,g); divide(w,v,c,n+1,g);
      }
      for(let j=0;j<2;j++){
        const x=4*j,y=8*h*j;
        divide([x,y],[x+8,y],[x+4,y+8*h],0,3);
        divide([x+4,y+8*h],[x+8,y],[x+12,y+8*h],0,4);
      }
    });

  define('sierpinski-carpet',27,27,57,'Large squares|Medium squares|Small squares|Ground',
    'f1b349 e45b45 53b9a8 173857 74b6c4 203957',add=>{
      function divide(x,y,size,n){
        if(size===1)return add(rect(x,y),3);
        const w=size/3;
        repeat(3,3,(i,j)=>{
          if(i===1&&j===1)add(rect(x+w,y+w,w),n);
          else divide(x+i*w,y+j*w,w,n+1);
        });
      }
      divide(-13.5,-13.5,27,0);
    });
  tiles['sierpinski-carpet'].outlines=false;

  define('fractal-pinwheels',2,1,4.4,'First slant|Second slant|Third slant|Fourth slant|Fifth slant',
    '683477 c5526c f1ae60 f8ecc9 277e89 45254a',add=>{
      // Subdivide a 2:1 right triangle into five similar triangles.
      function split(o,a,b,n){
        if(!n){
          const angle=Math.atan2(a[1]-o[1],a[0]-o[0]);
          return add([o,a,b],(Math.round(angle*5/pi)+5)%5);
        }
        const along=t=>a.map((x,i)=>x+t*(b[i]-x));
        const m=mid(o,a),u=along(.8),v=along(.4),w=mid(o,u);
        split(w,m,o,n-1); split(u,o,b,n-1); split(v,a,m,n-1);
        split(w,m,u,n-1); split(v,u,m,n-1);
      }
      split([0,0],[2,0],[0,1],3);
      split([2,1],[0,1],[2,0],3);
    });

  define('compass-roses',8,8,25,'Bright rays|Dark rays|Short rays|Sky|Corner stones',
    'ffbd46 c64c36 31877d fff1ca 1d3b59 2e3547',add=>{
      for(let k=0;k<4;k++){
        const put=place(add,0,0,k*pi/2);
        const tip=[0,-4],peak=[2.25,-2.25],c=[.7,-1.15],b=[1.15,-.7],right=[4,0];
        put([[0,0],tip,c],0);
        put([[0,0],c,peak],2);
        put([[0,0],peak,b],4);
        put([[0,0],b,right],1);
        put([tip,peak,c],3);
        put([right,b,peak],3);
        put([tip,[2.5,-4],peak],4);
        put([right,peak,[4,-2.5]],4);
        put([[2.5,-4],[4,-4],[4,-2.5],peak],2);
      }
    });
  return tiles;
})();
