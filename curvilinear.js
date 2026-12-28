'use strict';
window.curvilinear=(()=>{
  const s=Math.sqrt(3),rad=Math.PI/180;
  const pattern=(width,height,span,labels,fabric,draw)=>({
    width,height,span,labels:labels.split('|'),fabric,
    build(add){
      const Path=add.Path||Path2D;
      draw((color,points,turns)=>{
        const p=new Path();
        p.moveTo(...points[0]);
        points.forEach(([x,y],i)=>{
          const [u,v]=points[(i+1)%points.length];
          const edge=turns[i%turns.length];
          // Two opposite arcs make an S seam, unchanged on reversing direction.
          if(Array.isArray(edge)){
            edge.forEach((turn,j)=>{
              const mid=k=>[x+(u-x)*k/edge.length,y+(v-y)*k/edge.length];
              bow(p,mid(j),mid(j+1),turn);
            });
          }else bow(p,[x,y],[u,v],edge);
        });
        p.closePath();
        add(p,color);
      });
    }
  });
  function bow(p,[x,y],[u,v],turn){
    if(!turn){p.lineTo(u,v);return}
    const a=turn*rad,k=.5/Math.tan(a/2),cx=(x+u)/2-k*(v-y),cy=(y+v)/2+k*(u-x);
    const start=Math.atan2(y-cy,x-cx);
    p.arc(cx,cy,Math.hypot(x-cx,y-cy),start,start+a,a<0);
  }
  const ring=(x,y,r)=>Array.from({length:6},(_,i)=>[x+r*Math.cos(i*Math.PI/3),y+r*Math.sin(i*Math.PI/3)]);
  // Three independent colors on a staggered honeycomb.
  function honeycomb(draw){
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
      const x=1.5*i,y=s*(j+i/2);
      draw(ring(x,y,1),[x,y],(2*j+i)%3);
    }
  }
  function lattice(draw){
    for(let j=0;j<2;j++)for(let i=0;i<3;i++)draw(2*i+j,s*j,(i-j+3)%3);
  }
  return {
    'trefoil-tiling':pattern(3,3*s,14,'First lobes|Second lobes|Third lobes',
      '193c5f f6c561 de5b51 458c8b fcf1d5 272940',put=>{
        honeycomb((hex,center,c)=>put(c,hex,[124,-124]));
      }),
    'whirligig-triangles':pattern(6,2*s,15,'First whorls|Second whorls|Third whorls|Ground',
      '156759 72b692 e8bb52 fff4db e9704a 243d40',put=>{
        const wave=[95,-95];
        lattice((x,y,c)=>{
          const a=[x+2,y],b=[x+1,y+s];
          put(c,[[x,y],a,b],[wave]);
          put(3,[a,[x+3,y+s],b],[wave]);
        });
      }),
    'ogee-lattice':pattern(3,4,11,'Warm spires|Cool spires|Ivory spires|Dark spires',
      'c6483b 329894 fde9bb 174665 e89942 392d42',put=>{
        for(let i=0;i<4;i++)for(let j=0;j<2;j++){
          const x=1.5*j+.75*(i%2);
          put((i+2*j)%4,[[x,i-1],[x+.75,i],[x,i+1],[x-.75,i]],[[72,-72],[-72,72]]);
        }
      }),
    'octagon-locks':pattern(6,6,18,'Raised locks|Recessed locks|Round keys',
      '335075 93c7c0 f6cd6e f9eed3 d95b47 273a51',put=>{
        for(let x of [0,3])for(let y of [0,3]){
          const tooth=(x===y?1:-1)*180;
          put(x===y?0:1,[[1,0],[2,0],[3,1],[3,2],[2,3],[1,3],[0,2],[0,1]]
            .map(([u,v])=>[u+x,v+y]),[[0,tooth,0],-90]);
          put(2,[[x+1,y],[x,y+1],[x-1,y],[x,y-1]],[90]);
        }
      }),
    'ripple-cubes':pattern(3,s,13,'Top facets|Left facets|Right facets',
      'ffd9a1 e27551 712b44 8cc3ac f6f1da 432842',put=>{
        for(let i=0;i<2;i++){
          const x=i*1.5,y=i*s/2,v=ring(x,y,1);
          for(let k=0;k<6;k+=2)put([2,1,0][k/2],[[x,y],v[k],v[k+1],v[(k+2)%6]],[[57,-57]]);
        }
      }),
    'orbital-rosettes':pattern(6,2*s,13,'First disks|Second disks|Third disks|Outer vanes|Ground',
      'c63c55 f49d50 289591 fbe6b9 253851 342d45',put=>{
        lattice((x,y,c)=>{
          const v=ring(x,y,.86);
          for(let k=0;k<6;k++)put(k%2?c:3,[[x,y],v[k],v[(k+1)%6]],[71,60,-71]);
          const u=ring(x+2,y,.86),w=ring(x+1,y+s,.86),z=ring(x+3,y+s,.86);
          put(4,[v[0],u[3],u[2],w[5],w[4],v[1]],[0,-60]);
          put(4,[u[1],z[4],z[3],w[0],w[5],u[2]],[0,-60]);
        });
      }),
    'sixfold-filigree':pattern(6,2*s,14,'Star centers|Star points|Upper tracery|Lower tracery|Accent stars',
      '1c4962 499c9b f5da98 fff2ce be4a51 313855',put=>{
        lattice((x,y,c)=>{
          const v=ring(x,y,1),u=ring(x,y,.5);
          put(c===0?4:0,u,[30]);
          for(let k=0;k<6;k++){
            const j=(k+1)%6;
            put(c===0?0:1,[v[k],v[j],u[j],u[k]],[-64,0,-30,0]);
          }
          put(2,[v[0],[x+1.5,y+s/2],v[1]],[64]);
          put(3,[v[0],v[5],[x+1.5,y-s/2]],[64]);
        });
      }),
    'plaited-waves':pattern(4,4,15,'Light warp|Dark warp|Light weft|Dark weft',
      'fdc776 c45946 91cdbf 20616e fcf2ce 273840',put=>{
        for(let i of [0,2])for(let j of [0,2])for(let k=0;k<2;k++){
          const ribbon=[[0,k],[1,k],[2,k],[2,k+1],[1,k+1],[0,k+1]];
          put(k+(i===j?0:2),ribbon.map(([u,v])=>i===j?[i+u,j+v]:[i+2-v,j+u]),[[102,-102]]);
        }
      }),
    'scallop-braid':pattern(4,4,14,'Pale links|Gold links|Crimson links|Dark links',
      'fff1c8 f6a73a c34351 59274f d3b496 3e273d',put=>{
        // Bow each horizontal and vertical unit edge in a consistent direction.
        for(let x=0;x<4;x++)for(let y=0;y<4;y++){
          const phase=(x+y)%4;
          if(phase%2)continue;
          const link=[[0,0],[1,0],[2,0],[2,1],[1,1],[0,1]];
          put(phase+x%2,link.map(([u,v])=>phase?[x+1-v,y+u]:[x+u,y+v]),
            phase?[-67,-67,-67,67,67,67]:[67,67,-67,-67,-67,67]);
        }
      }),
    'crescent-weave':pattern(3,3*s,12,'Crescents|Centers|First arcs|Second arcs|Third arcs',
      'fff2cf 344054 76bfaf e8a248 d45c51 2c3542',put=>{
        honeycomb((v,center,c)=>{
          put(1,[v[0],v[2],v[4]],[-22]);
          for(let k=0;k<6;k+=2){
            const a=v[k],b=v[k+1],d=v[(k+2)%6];
            put(c+2,[a,d],[36,22]);
            put(0,[a,b,d],[0,0,-36]);
          }
        });
      })
  };
})();
