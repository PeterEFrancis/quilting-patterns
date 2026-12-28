'use strict';
window.monohedral=(()=>{
  const patterns={};
  function grid(slug,cols,rows,w,h,span,labels,fabric,draw){
    patterns[slug]={width:w*cols,height:h*rows,span,labels:labels.split('|'),fabric,
      build(add){
        for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
          const put=(points,g)=>add(points.map(([x,y])=>[x+i*w,y+j*h]),g);
          draw(put,i,j);
        }
      }
    };
  }

  const h=Math.sqrt(3)/2;
  grid('oblique-pentagons',6,3,1.5,2*h,12,'First facets|Second facets|Third facets|Light facets|Dark facets',
    '298889 e27450 84bd9f ffe3a6 25405b 233648',(put,i,j)=>{
      const k=(i+Math.floor(i/2)-j+3)%3;
      const c=[1,-.5,-.5][k],s=[0,h,-h][k];
      const half=[[.23,-h],[.5,-h],[1,0],[.5,h],[-.23,h]];
      for(const sign of [1,-1]){
        const points=half.map(([x,y])=>[sign*(c*x-s*y),sign*(s*x+c*y)+i%2*h]);
        put(points,sign>0?k:3+k%2);
      }
    });

  // A half-turn around the midpoint of one edge gives the second
  // quadrilateral. The two diagonals generate the translation lattice.
  function pair(put,points,a,b){
    const [[x,y],[u,v]]=points;
    put(points,a);
    put(points.map(([s,t])=>[x+u-s,y+v-t]),b);
  }
  grid('harlequin-kites',4,4,2,3.4,14,'First long points|Second long points|Light points|Shadow points',
    '812858 db5471 ffd488 274173 e88551 362b46',(put,i,j)=>{
      pair(put,[[0,0],[1,2.6],[0,3.4],[-1,2.6]],(i+j)%2,2+(i+Math.floor(j/2))%2);
    });

  grid('thorn-darts',3,4,1.8,2,16,'First thorns|Second thorns|Third thorns|Light gaps|Dark gaps',
    '2f938b a2c67a efa750 fff2cf 153d52 1b3643',(put,i,j)=>{
      pair(put,[[0,0],[3.25,1],[0,2],[1.45,1]],(i+2*j)%3,3+j%2);
    });

  // Matching sides use the same profile read backwards after a half-turn.
  const half=[[0,0],[.4,-2.3],[2,-2.4],[3.5,-1]];
  const side=half.concat(half.slice(1).reverse().map(([x,y])=>[8-x,-y]));
  const key=[];
  for(let k=0;k<4;k++)for(let [x,y] of side){
    for(let n=0;n<k;n++)[x,y]=[8-y,x];
    key.push([x-4,y-4]);
  }
  grid('vortex-keys',4,4,8,8,53,'First keys|Second keys|Third keys|Fourth keys',
    '173955 62b2ad fde6b9 f27152 9e4565 233445',(put,i,j)=>put(key,(i+2*j)%4));
  return patterns;
})();
