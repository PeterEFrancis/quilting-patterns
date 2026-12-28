'use strict';
window.archiveStars=(()=>{
  const square=(x,y)=>[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];
  function rotate(points,a,x=0,y=0){
    const c=Math.cos(a),s=Math.sin(a);
    return points.map(([u,v])=>[x+c*u-s*v,y+s*u+c*v]);
  }

  const fight={
    width:6,height:6,span:24,
    source:{publisher:'The Workbasket, Vol. 9 No. 12',url:'https://www.antiquepatternlibrary.org/pub/PDF/H-ME001.pdf#page=4'},
    labels:['Star points','Ground','Corner chains','Center checks','Point accents'],
    fabric:'125961 fff4da c95442 f29f43 308484 253d45',
    build(add){
      // Five four-patches alternate with four inward-facing V units.
      for(let x=-2;x<=2;x+=2)for(let y=-2;y<=2;y+=2){
        if(Math.abs(x)!==Math.abs(y))continue;
        for(let i=0;i<2;i++)for(let j=0;j<2;j++)
          add(square(x+i-1,y+j-1),i!==j?1:x?2:3);
      }
      for(let k=0;k<4;k++){
        const side=(points,g)=>add(rotate(points,k*Math.PI/2),g);
        side([[-1,-3],[1,-3],[0,-1]],1);
        side([[-1,-3],[0,-1],[-1,-1]],0);
        side([[1,-3],[1,-1],[0,-1]],4);
      }
    }
  };

  const sisters={
    width:5,height:5,span:21,
    source:{publisher:'Piecemeal Quilts',url:'https://piecemealquilts.com/wp-content/uploads/2009/10/sisters-choice-quilt-queen.pdf'},
    labels:['Star points','Ground','Side squares','Inner cross','Center'],
    fabric:'84335a fff0d5 22416b 85b5cc f7b442 3a2847',
    build(add){
      add(square(-.5,-.5),4);
      for(let k=0;k<4;k++){
        const part=(points,g)=>add(rotate(points,k*Math.PI/2),g);
        part(square(-2.5,-2.5),1);
        part(square(-1.5,-1.5),1);
        part(square(-.5,-2.5),2);
        part(square(-.5,-1.5),3);
        for(const side of [-1,1]){
          const tip=[1.5*side,-2.5],inner=[.5*side,-1.5];
          part([tip,[.5*side,-2.5],inner],1);
          part([tip,inner,[1.5*side,-1.5]],0);
        }
      }
    }
  };

  const r=Math.sqrt(3);
  const texas={
    width:9,height:3*r,span:11,
    source:{publisher:'The Workbasket, Vol. 1 No. 5',url:'https://www.antiquepatternlibrary.org/pub/PDF/H-ML006.pdf#page=2'},
    labels:['First petals','Second petals','Third petals','Centers','Diamonds'],
    fabric:'ca4936 268979 24536d ffc452 fff3d7 453331',
    build(add){
      // Each star shares six setting diamonds with the next diagonal rows.
      const a=r/12,core=[[.25,-a],[.25,a],[0,2*a],[-.25,a],[-.25,-a],[0,-2*a]];
      const petal=[[.25,-a],[.5,-2*a],[1,0],[.5,2*a],[.25,a]];
      const diamond=[[1,0],[1,4*a],[.5,6*a],[.5,2*a]];
      for(let i=0;i<6;i++)for(let j=0;j<3;j++){
        const x=1.5*i,y=r*(j+i%2/2),color=(j-Math.floor(i/2)+3)%3;
        add(rotate(core,0,x,y),3);
        for(let k=0;k<6;k++){
          add(rotate(petal,k*Math.PI/3,x,y),color);
          if(k<3)add(rotate(diamond,k*Math.PI/3,x,y),4);
        }
      }
    }
  };
  return {fight,sisters,texas};
})();
