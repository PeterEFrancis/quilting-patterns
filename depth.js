'use strict';
window.depth=(()=>{
  const triangle={
    width:12,height:12*Math.sqrt(3),span:38,outlines:false,
    labels:['Bright faces','Middle faces','Shaded faces','Sky','Openings'],
    fabric:'f9d783 ed7867 a73f68 20274b 485184 2e2140',
    build(add){
      // Each continuous face wraps one outer edge and the next inner edge.
      const h=6*Math.sqrt(3);
      for(let j=0;j<2;j++)for(const sign of [-1,1]){
        function sew(points,g){
          add(points.map(([u,v])=>[j*6+sign*(u+v/2-5),j*h+sign*(v+2/3)*h/12-h/3]),g);
        }
        function turn(points){return points.map(([u,v])=>[10-u-v,u])}
        let face=[[1,0],[9,0],[9,1],[2,1],[2,6],[1,7]];
        const a=-2/3,b=10-2*a;
        let margin=[[a,a],[b,a],[9,0],[1,0]],tip=[[a,a],[1,0],[0,1]];
        for(let i=0;i<3;i++){
          sew(face,sign>0?i:(i+1)%3);
          sew(margin,3);
          sew(tip,3);
          face=turn(face);margin=turn(margin);tip=turn(tip);
        }
        sew([[2,2],[6,2],[2,6]],4);
      }
    }
  };
  const drift={
    width:2,height:2,span:8,outlines:false,
    labels:['Shadow','Blue','Light','Gold','Corners'],
    fabric:'131224 245196 fffef4 f5b938 7fbebd 2c2541',
    build(add){
      const Path=add.Path||Path2D,tau=Math.PI*2;
      const core=new Path();
      core.arc(0,0,.12,0,tau);
      add(core,0);
      // Reverse the luminance sequence in each successive annulus.
      for(let k=0;k<4;k++){
        const count=12+8*k,step=tau/count,r=.12+.22*k;
        for(let i=0;i<count;i++){
          const a=(i+k*.5)*step,b=a+step,path=new Path();
          path.arc(0,0,r,a,b);
          path.arc(0,0,r+.22,b,a,true);
          path.closePath();
          add(path,(k%2?count-i:i)%4);
        }
      }
      const corner=new Path();
      [[0,0],[0,2],[2,2],[2,0]].forEach(([x,y],i)=>corner.arc(x,y,1,-i*tau/4,(1-i)*tau/4));
      corner.closePath();
      add(corner,4);
    }
  };
  const tilt={
    width:4,height:4,span:23,outlines:false,
    labels:['Rails','Crossbars','Ground'],
    fabric:'22254e 8f304a fff4de 4d849b 985177 31253b',
    build(add){
      // Identical parallel rails, crossed by alternating vertical and horizontal bars.
      for(let j=0;j<2;j++)for(let i=0;i<4;i++){
        function strip(top,bottom,left,right,g){
          const point=(x,y)=>[i+x-j-y,i+x+j+y];
          add([point(left(top),top),point(right(top),top),
            point(right(bottom),bottom),point(left(bottom),bottom)],g);
        }
        const a=y=>.45+(j?-y:y),b=y=>a(y)+.1;
        for(const s of [-1,1]){
          strip(s*.36,s*.5,()=>0,()=>1,2);
          strip(s*.05,s*.36,()=>0,a,2);
          strip(s*.05,s*.36,b,()=>1,2);
          strip(s*.05,s*.36,a,b,1);
        }
        strip(-.05,.05,()=>0,()=>1,0);
      }
    }
  };
  return {triangle,drift,tilt};
})();
