'use strict';
window.stars = (() => {
  const s=Math.SQRT1_2, root=2*s;
  const square=(x,y,w=1)=>[[x,y],[x+w,y],[x+w,y+w],[x,y+w]];
  const shift=([x,y],[u,v])=>[x+u,y+v];
  const star=(width,across,labels,fabric,build)=>({width,height:width,span:width*across,labels,fabric,build});
  function quarters(add,draw) {
    for(let k=0;k<4;k++) draw((points,g)=>add(points.map(([x,y])=>{
      for(let j=0;j<k;j++) [x,y]=[-y,x];
      return [x,y];
    }),g),k);
  }

  const ohio=star(3,4.4,['Points','Background','Center','Inner triangles'],
    '942b36 fff1d1 233b62 e39749 94b8bc 4f2d38',add=>{
      add(square(-.5,-.5),2);
      quarters(add,put=>{
        put(square(-1.5,-1.5),1);
        const q=square(-.5,-1.5);
        q.forEach((p,i)=>put([p,q[(i+1)%4],[0,-1]],[1,0,3,0][i]));
      });
    });

  const friendship=star(3,5,['First pair','Background','Second pair','Center'],
    '116c67 fbf2da 379c86 f2b34f db6651 254442',add=>{
      add(square(-.5,-.5),3);
      quarters(add,(put,k)=>{
        put(square(-1.5,-1.5),1);
        const [a,b,c,d]=square(-.5,-1.5);
        put([a,b,c],1);
        put([a,c,d],k%2?0:2);
      });
    });

  const martha=star(4,4,['Points','Background','Pinwheel','Inner field','Corners'],
    '683765 fff2de c94365 f99f75 ebd0bd 452844',add=>{
      quarters(add,put=>{
        put(square(-2,-2),4);
        put([[-1,-2],[1,-2],[0,-1]],1);
        put([[-1,-2],[0,-1],[-1,-1]],0);
        put([[1,-2],[1,-1],[0,-1]],0);
        put([[-1,-1],[0,-1],[-1,0]],3);
        put([[-1,0],[-.5,-.5],[0,0]],1);
        put([[-.5,-.5],[0,-1],[0,0]],2);
      });
    });

  // A LeMoyne star uses eight equal 45-degree diamonds. A Lone Star
  // subdivides each diamond along its edges, with colors in concentric rows.
  const axes=[[1,0],[s,s],[0,1],[-s,s],[-1,0],[-s,-s],[0,-1],[s,-s]];
  const ray=i=>axes[(i+8)%8];
  function diamonds(add,n=1,wheel=false){
    for(let i=0;i<8;i++){
      const u=ray(i), v=ray(i+1), w=ray(i-1);
      const at=(a,b)=>[(u[0]*a+v[0]*b)/n,(u[1]*a+v[1]*b)/n];
      for(let a=0;a<n;a++) for(let b=0;b<n;b++)
        add([at(a,b),at(a+1,b),at(a+1,b+1),at(a,b+1)],
          n===1 ? (i%2?2:0) : [3,4,2,0,2,4,3][a+b]);
      const tip=shift(u,v), last=shift(u,w);
      if(!wheel && i%2===0) add([last,tip,u],1);
      else add([u,last,shift(last,v),tip],!wheel && n===1?3:1);
      if(wheel) for(let j=i-1;j<=i+1;j++){
        const left=shift(tip,ray(j)),right=shift(tip,ray(j+1));
        add([tip,left,shift(left,ray(j+1)),right],j===i?3:0);
      }
    }
  }

  const lemoyne=star(2+root,4,['First diamonds','Side triangles','Second diamonds','Corner squares'],
    '234a84 ffeccc c44132 f4bb61 4b978d 372f46',add=>diamonds(add));
  const lone=star(2+root,2.5,['Middle band','Background','Inner bands','Center and tips','Outer bands'],
    'f9b44c 152b50 d75c43 fff0c2 519e9b 182437',add=>diamonds(add,4));
  const carpenter=star(4+2*root,3,['Spokes','Background','Inner diamonds','Rim diamonds','Corners'],
    '31534e fbf0d2 d15c37 e7aa43 8bb9a5 273b36',add=>{
      diamonds(add,1,true);
      const edge=2+root;
      quarters(add,put=>{
        put([[edge,0],[edge,root],[edge-s,s]],1);
        put([[root,edge],[0,edge],[s,edge-s]],1);
        put(square(edge-1,root),1);
        put(square(root,edge-1),1);
        put(square(edge-1,edge-1),4);
      });
    });

  // Each quadrant has two triangles and two trapezoids between the stars.
  const hunter=star(8,3,['Dark field','Light field','Dark points','Light points'],
    '244859 fff2d6 b54934 f6ba5c 8ec2c1 342e3a',add=>{
      quarters(add,put=>{
        for(let i=0;i<2;i++){
          const half=(pts,g)=>put(i?pts.map(([x,y])=>[y,x]).reverse():pts,g);
          half([[1,0],[4,0],[4,3]],i);
          half([[s,s],[1+s,s],[4-s,3-s],[4-s,4-s]],i);
          half([[0,0],[1,0],[1+s,s],[s,s]],3-i);
          half([[4-s,4-s],[4-s,3-s],[4,3],[4,4]],3-i);
        }
      });
    });

  return {ohio,lemoyne,lone,carpenter,friendship,hunter,martha};
})();
