'use strict';
window.tessellations=(()=>{
  const tiles={},r=Math.sqrt(3),h=r/2,step=Math.PI/3;
  const hex=[[1,0],[.5,h],[-.5,h],[-1,0],[-.5,-h],[.5,-h]];
  const mix=([x,y],[u,v],t=.5)=>[x+(u-x)*t,y+(v-y)*t];
  const ring=(n,R,a=0)=>Array.from({length:n},(_,k)=>[R*Math.cos(a+k*2*Math.PI/n),R*Math.sin(a+k*2*Math.PI/n)]);
  function define(id,width,height,span,labels,fabric,build){
    tiles[id]={width,height,span,labels:labels.split('|'),fabric,build};
  }
  function place(add,x,y,k=0){
    const c=Math.cos(k*step),s=Math.sin(k*step);
    return (p,g)=>add(p.map(([a,b])=>[x+c*a-s*b,y+s*a+c*b]),g);
  }
  function cells(add,draw,rows=1){
    for(let i=0;i<2;i++)for(let j=0;j<rows;j++)
      draw(place(add,1.5*i,h*(2*j+i)),(2*j+i)%3,i);
  }
  function triangles(add,draw){
    for(let j=0;j<2;j++)for(let k=0;k<2;k++){
      const x=j/2,y=j*h;
      draw(place(add,x,y),[[0,0],[1,0],[.5,(k?-1:1)*h]],k);
    }
  }

  define('accordion-folds',6,3*r,14,'Highlights|Bright folds|Middle folds|Deep folds|Shadows',
    'fff6d6 f6c74d e86e54 943965 302647 392741',add=>{
      for(let j=0;j<6;j++)for(let i=0;i<6;i++){
        const x=i+j%2/2,y=j*h,k=(i+[0,1,2,2,1,0][j])%6;
        add([[x,y],[x+1,y],[x+.5,y+h]],[0,1,3,4,3,2][k]);
        add([[x,y],[x-.5,y+h],[x+.5,y+h]],[1,2,3,4,2,0][k]);
      }
    });

  define('triangle-spirals',1,r,5.6,'First spiral|Second spiral|Bright facets|Pale facets|Centers',
    '246665 26384e 9dd7b5 fff1c2 e65b39 193344',add=>{
      triangles(add,(put,p,k)=>{
        for(let n=0;n<5;n++){
          const q=p.map((a,i)=>mix(a,p[(i+1)%3],.27));
          p.forEach((a,i)=>{
            const b=q[(i+2)%3],c=q[i],g=n%2?2+k:k;
            put(n===4?[a,b,c]:[a,b,mix(b,c,.27),c],g);
          });
          p=q;
        }
        put(p,4);
      });
    });

  define('faceted-triangles',1,r,6.2,'Top facets|Right facets|Left facets|Upper table|Lower table',
    'f8e0b1 e28165 853358 364779 41a4a1 362d4a',add=>{
      triangles(add,(put,p,k)=>{
        const inner=[];
        p.forEach((a,i)=>{
          const b=mix(a,p[(i+1)%3],.24),c=mix(a,p[(i+2)%3],.24);
          put([a,b,c],(k+2*i)%3);
          inner.push(b,mix(p[(i+1)%3],a,.24));
        });
        put(inner,3+k);
      });
    });

  define('sphinx-tiles',6,r,15,'Rising sphinxes|Falling sphinxes|Turned sphinxes|Reversed sphinxes',
    'ce583c ffd27d 226e7c b3dcca fef0cf 362f43',add=>{
      const piece=[[0,0],[1,0],[2,0],[3,0],[2.5,h],[1.5,h],[1,r],[.5,h]];
      [[0,0,0],[5.5,h,1],[4,0,3],[4.5,h,4]].forEach((pos,i)=>place(add,...pos)(piece,i));
    });

  define('triskelion',3,3*r,11,'First arms|Second arms|Third arms',
    '195975 7eb79d f9d784 b44c43 f6c181 29374a',add=>{
      // Opposite edges have the same tooth translated by a lattice vector.
      const p=[];
      hex.forEach((a,i)=>{
        const b=hex[(i+1)%6],v=mix(a,b,i%2?.65:.35),d=i%2?-.42:.42;
        p.push(a,[v[0]+d*(b[1]-a[1]),v[1]-d*(b[0]-a[0])]);
      });
      cells(add,(put,g)=>put(p,g),3);
    });

  define('stars-and-lozenges',9,3*r,18,'First stars|Second stars|Third stars|Upright links|Slanted links',
    '95425b df7557 15475c f6c666 fff0c9 442a42',add=>{
      const star=hex.flatMap((p,i)=>[p,[p[0]+hex[(i+1)%6][0],p[1]+hex[(i+1)%6][1]]]);
      for(let i=0;i<6;i++){
        const x=1.5*i,y=3*h*(i%2);
        place(add,x,y)(star,i%3);
        for(let k=0;k<3;k++)place(add,x,y,k)([[1,0],[1.5,h],[2,0],[1.5,-h]],k?4:3);
      }
    });

  define('honeycomb-wells',3,r,8,'Lip|Lit slopes|Middle slopes|Shaded slopes|Depths',
    'fff0d3 8bd6c8 298e98 265a78 14283f 1e3343',add=>{
      cells(add,(put,g,i)=>{
        let outer=hex;
        for(const scale of [.8,.56,.32]){
          const inner=hex.map(a=>mix([i?.38:-.38,.23],a,scale));
          outer.forEach((a,k)=>{
            const j=(k+1)%6;
            put([a,outer[j],inner[j],inner[k]],scale===.8?0:[2,1,1,2,3,3][k]);
          });
          outer=inner;
        }
        put(outer,4);
      });
    });

  define('crystal-coronas',3,3*r,7.4,'First rays|Second rays|Third rays|Gleams|Shadows',
    '923566 db5053 e88644 fff2bd 28284d 372640',add=>{
      cells(add,(put,g)=>{
        const inner=ring(6,.43,step/2);
        put(inner,3);
        hex.forEach((a,i)=>{
          const b=hex[(i+1)%6],c=inner[i],m=mix(a,b);
          put([a,c,inner[(i+5)%6]],g);
          put([a,m,c],4);put([m,b,c],3);
        });
      },3);
    });

  define('terraced-cubes',4*r,12,15,'Terraces|Sunlit steps|Shaded steps|Top accents|Shadow accents',
    'ffeab0 d66442 294562 f5ac41 3c8093 253541',add=>{
      // A stepped surface in a 4 × 4 × 4 box projects to a hexagon of lozenges.
      const point=(i,j,k)=>[(i-j)*h,(i+j)/2-k];
      const height=(i,j)=>i<0||j<0?4:i>=4||j>=4?0:4-Math.floor((i+j+1)/2);
      for(const [x,y] of [[0,0],[2*r,6]]){
        const put=place(add,x,y);
        for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
          const z=height(i,j);
          if(i<4&&j<4)put([point(i,j,z),point(i+1,j,z),point(i+1,j+1,z),point(i,j+1,z)],z%2?3:0);
          if(j<4)for(let k=z;k<height(i-1,j);k++)
            put([point(i,j,k),point(i,j+1,k),point(i,j+1,k+1),point(i,j,k+1)],1);
          if(i<4)for(let k=z;k<height(i,j-1);k++)
            put([point(i,j,k),point(i+1,j,k),point(i+1,j,k+1),point(i,j,k+1)],k%2?2:4);
        }
      }
    });

  define('twelve-ray-stars',2,2*r,9,'Sunlit rays|Shaded rays|Centers|Borders|Gaps',
    'ef8953 ba4056 f9ca64 fff2d1 265569 462b40',add=>{
      const t=Math.tan(step/4),outer=ring(12,Math.hypot(1,t),-step/4),base=ring(12,.63);
      for(let i=0;i<2;i++){
        const put=place(add,i,i*r);
        outer.forEach((a,k)=>{
          const p=base[k],b=outer[(k+1)%12];
          put([a,b,p],3);
          put([a,p,[0,0]],k%2?2:0);
          put([p,b,[0,0]],k%2?1:2);
        });
        for(const s of [-1,1])put([[1,s*t],[1-t,s*(1-t)],[1+t,s*(1-t)]],4);
      }
    });

  define('hexagon-rails',6,2*(1+r),15,'First hexagons|Second hexagons|Third hexagons|Small triangles|Rails',
    '2d667e 62998a 9bc292 ffe8b4 e4643e 254058',add=>{
      for(let j=0;j<2;j++)for(let i=0;i<3;i++){
        const put=place(add,2*i+j,j*(r+1));
        put(hex,(i+j)%3);
        for(const s of [-1,1]){
          put([[1,0],[.5,s*h],[1.5,s*h]],3);
          const x=s/2;
          put([[x,h],[x+1,h],[x+1,h+1],[x,h+1]],s<0?4:(i+j+1)%3);
        }
      }
    });

  define('folded-chevrons',4,4*h,12,'Light pleat|Deep pleat|Light reverse|Deep reverse',
    'f8d871 d86a49 7dc8b7 215d78 e0e9d4 263c4b',add=>{
      const p=[[0,0],[1,0],[1.5,h],[1,r],[0,r],[.5,h]];
      for(let j=0;j<2;j++)for(let i=0;i<4;i++){
        const put=place(add,i,j*r);
        put(j?p.map(([x,y])=>[1-x,y]):p,(i+j)%4);
      }
    });

  define('basalt-columns',r,4,9,'High tops|Low tops|Light faces|Deep faces|Short faces',
    'ffefbb f2b047 35a694 1d4166 32738b 1f3444',add=>{
      // Alternating column heights change the silhouette of each course.
      for(const [x,y,d,g] of [[0,0,2.25,0],[h,2.75,.75,1]]){
        const put=place(add,x,y);
        put([[0,-1],[h,-.5],[0,0],[-h,-.5]],g);
        for(const s of [-1,1])put([[0,0],[s*h,-.5],[s*h,d-.5],[0,d]],s>0?3:g?4:2);
      }
    });

  define('hexagon-spokes',3,3*r,8,'First blades|Second blades|Third blades|Hubs|Spacers',
    '28758a 892953 e46d4e ffbd50 fff2d7 302b41',add=>{
      const inner=ring(6,.32);
      cells(add,(put,g)=>{
        put(inner,3);
        hex.forEach((a,i)=>{
          const b=hex[(i+1)%6],p=inner[i],q=inner[(i+1)%6],m=mix(a,b);
          put([a,m,p],4);put([m,b,q,p],g);
        });
      },3);
    });

  define('bias-waves',8,4,17,'Crests|First wave|Second wave|Third wave|Troughs',
    'fee5ab f7a465 e45757 853968 43355e 322640',add=>{
      function p(i,j){
        return [i+j%2/2,j+.58*Math.sin((i+j%2/2)*Math.PI/4)];
      }
      for(let i=0;i<8;i++)for(let j=0;j<4;j++){
        const a=p(i,j),b=p(i+1,j),c=p(i+j%2,j+1);
        add([a,b,c],[0,1,3,4][j]);
        add([a,c,p(i+j%2-1,j+1)],[1,2,4,3][j]);
      }
    });

  return tiles;
})();
