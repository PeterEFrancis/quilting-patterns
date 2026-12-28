'use strict';
window.relief = (() => {
  const box=(x,y,w)=>[[x,y],[x+w,y],[x+w,y+w],[x,y+w]];
  const ribbons={
    width:20,height:20,span:88,
    labels:['Warp','Warp shadow','Weft','Weft shadow','Background'],
    fabric:'f6bc52 a64a2a 67d3c7 146477 14253d 182737',
    build(add){
      // Each strip spans one crossing and dips beneath both neighbors.
      for(const dir of [0,1]){
        const piece=(pts,shade)=>add(pts.map(([u,v])=>[10*dir+(dir?-1:1)*(u-v),10*dir+u+v]),2*dir+shade);
        piece([[-7,-3],[-4.6,-3],[-5.6,3],[-7,3]],1);
        piece([[6,-3],[7,-3],[7,3],[5,3]],1);
        piece([[-4.6,-3],[6,-3],[5.1,2.4],[-5.5,2.4]],0);
        piece([[-5.5,2.4],[5.1,2.4],[5,3],[-5.6,3]],1);
      }
      for(const [x,y] of [[0,10],[10,0]])
        add([[x-4,y],[x,y-4],[x+4,y],[x,y+4]],4);
    }
  };

  const wells={
    width:10,height:10,span:38,
    labels:['Ledges','Left walls','Back walls','Lit walls','Deep center'],
    fabric:'ffdeb1 7c5147 432d3e c5835a 1b1a30 322432',
    build(add){
      let rim=box(-5,-5,10);
      function ring(next,groups){
        rim.forEach((p,i)=>{
          const j=(i+1)%4;
          add([p,rim[j],next[j],next[i]],groups[i]);
        });
        rim=next;
      }
      // Vertical edges converge toward a point below and right of center.
      for(let size=10;size>1.6;size*=.69){
        const [x,y]=rim[0], lip=.045*size;
        ring(box(x+lip,y+lip,size-2*lip),[0,0,0,0]);
        ring(box(x+.31*(.85-x),y+.31*(1.25-y),.69*size),[2,3,3,1]);
      }
      add(rim,4);
    }
  };

  const hollow={
    width:Math.sqrt(3),height:3,span:7.4,
    labels:['Tops','Left faces','Right faces','Recesses','Openings'],
    fabric:'ecf8ee 75c9d2 3572a9 454781 11172f 142847',
    build(add){
      const w=Math.sqrt(3)/2,axes=[[w,-.5],[-w,-.5],[0,1]];
      for(const [x,y] of [[0,0],[w,1.5]])for(let i=0;i<3;i++){
        // The projected third axis runs back along both face coordinates.
        const [a,b]=axes[i],[c,d]=axes[(i+1)%3];
        const face=(pts,g)=>add(pts.map(([u,v])=>[x+a*u+c*v,y+b*u+d*v]),g);
        const t=.17, h=1-t, r=h-t;
        const outer=box(0,0,1), inner=box(t,t,h-t);
        outer.forEach((p,k)=>{
          const j=(k+1)%4;
          face([p,outer[j],inner[j],inner[k]],i);
        });
        face([[h,t],[h,h],[r,r],[r,t]],(i+1)%3);
        face([[h,h],[t,h],[t,r],[r,r]],(i+2)%3);
        face([[t,t],[2*t,t],[r,r-t],[r,r],[r-t,r],[t,2*t]],3);
        face([[2*t,t],[r,t],[r,r-t]],4);
        face([[t,2*t],[r-t,r],[t,r]],4);
      }
    }
  };

  const attic={
    width:50,height:30,span:55,
    labels:['Sky','Far peaks','Near peaks','Jambs','Sills and sun'],
    fabric:'ffb35b e46b46 783857 172c45 ffe4af 38253c',
    build(add){
      // Three bands of a continuous landscape, clipped to the open panes.
      const far=[15,3,13,3,9,15], near=[19,24,14,25,12,19];
      for(let i=0;i<5;i++)for(let j=0;j<3;j++){
        const x=10*i-23,y=10*j-15;
        const piece=(pts,g)=>add(pts.map(([u,v])=>[x+u,y+v]),g);
        piece([[-2,0],[0,0],[0,8],[-2,10]],3);
        piece([[-2,10],[0,8],[8,8],[8,10]],4);
        if(i===4 && j===0){
          // A pieced octagonal sun in the clear pane.
          const sun=[[3,1.5],[5,1.5],[6.5,3],[6.5,5],[5,6.5],[3,6.5],[1.5,5],[1.5,3]];
          piece(sun,4);
          const pane=box(0,0,8);
          pane.forEach((p,n)=>{
            piece([p,pane[(n+1)%4],sun[2*n+1],sun[2*n]],0);
            piece([p,sun[2*n],sun[(2*n+7)%8]],0);
          });
          continue;
        }
        const heights=profile=>[.2,1].map(t=>profile[i]*(1-t)+profile[i+1]*t-j*10);
        const lines=[[0,0],heights(far),heights(near),[8,8]];
        for(let k=0;k<3;k++){
          const [a,b]=lines[k],[c,d]=lines[k+1];
          let poly=[[0,a],[8,b],[8,d],[0,c]];
          for(const edge of [0,8])poly=poly.flatMap(([u,v],idx)=>{
            const [p,q]=poly[(idx+1)%poly.length], keep=edge? v<=edge : v>=edge;
            const out=keep?[[u,v]]:[];
            if((v-edge)*(q-edge)<0)out.push([u+(p-u)*(edge-v)/(q-v),edge]);
            return out;
          });
          if(poly.length>2)piece(poly,k);
        }
      }
    }
  };

  const pleats={
    width:10,height:8,span:48,
    labels:['Lit folds','Valleys','Soft folds','Shadows'],
    fabric:'ffdf86 301f48 f37943 733058 ffaa51 502441',
    build(add){
      const corner=(i,j)=>[5*i+2.2*(j%2),4*j+2.5*(i%2)];
      for(let i=0;i<2;i++)for(let j=0;j<2;j++)
        add([corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1)],i+2*j);
    }
  };
  return {ribbons,wells,hollow,attic,pleats};
})();
