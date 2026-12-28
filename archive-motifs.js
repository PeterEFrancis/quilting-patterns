'use strict';
window.archiveMotifs=(()=>{
  const box=(x,y,w=1,h=1)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  // Split a unit square between its specified corner and the opposite one.
  function half(sew,x,y,corner,color){
    const p=box(x,y),a=p[(corner+1)%4],b=p[(corner+3)%4];
    sew([a,b,p[corner]],color);
    sew([b,a,p[(corner+2)%4]],0);
  }
  const scottie={
    width:14,height:14,span:31,
    source:{publisher:'Scrapish',url:'https://www.scrapish.com/scottie-dog-quilt-block.html'},
    labels:['Background','First Scotties','Second Scotties','Third Scotties','Cornerstones'],
    fabric:'fff1d5 1e394f 347978 ce5337 f5a344 382f30',
    build(add){
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const dog=1+i+j;
        function sew(points,color){
          add(points.map(([x,y])=>[7*i+(j?3-x:x-3),7*j+y-3]),color);
        }
        sew(box(0,0),0);
        half(sew,1,0,3,dog);
        half(sew,0,1,2,dog);
        sew(box(1,1),dog);
        half(sew,0,2,1,dog);
        sew([[1,2],[2,2],[1,3]],dog);
        sew([[2,2],[2,3],[1.5,2.5]],dog);
        sew([[1,3],[1.5,2.5],[2,3]],0);
        sew(box(0,3,2,3),0);
        sew([[2,0],[6,0],[6,1],[5,2],[3,2],[2,1]],0);
        sew([[2,1],[3,2],[2,2]],dog);
        sew([[5,2],[6,1],[6,2]],dog);
        sew(box(2,2,4,3),dog);
        sew(box(2,5),dog);
        sew(box(3,5,2),0);
        sew(box(5,5),dog);
        sew(box(6,0,1,6),0);
        sew(box(0,6,6),0);
        sew(box(6,6),4);
      }
    }
  };
  const side=5*Math.SQRT2;
  const basket={
    width:side,height:side,span:side*3,
    source:{publisher:'The Polka Dot Chair',url:'https://www.polkadotchair.com/twelve-inch-basket-quilt-block-pattern-a-step-by-step-guide/'},
    labels:['Background','First baskets','Second baskets','First bases','Second bases'],
    fabric:'fbebcc a04354 20786e e9954e 214367 3b2c35',
    build(add){
      // Set the four-by-four blocks on point, with two per rectangular repeat.
      for(let i=0;i<2;i++){
        const origin=i*side/2;
        function sew(points,color){
          add(points.map(([x,y])=>[origin+(x-y)*Math.SQRT1_2,origin+(x+y-4)*Math.SQRT1_2]),color);
        }
        for(const [x,y,k] of [[1,0,3],[2,0,2],[0,1,1],[0,2,2]]) half(sew,x,y,k,1+i);
        for(const [x,y] of [[2,1],[1,2],[2,2]]) sew(box(x,y),1+i);
        half(sew,2,3,0,3+i);
        half(sew,3,2,0,3+i);
        for(const n of [0,1,3]) sew(box(n,n),0);
        sew(box(3,0,1,2),0);
        sew(box(0,3,2),0);
        sew(box(4,0,1,4),0);
        sew(box(0,4,5),0);
      }
    }
  };
  const apples={
    width:5,height:5,span:21,
    source:{publisher:'What Kimberley Makes',url:'https://www.whatkimberleymakes.com/post/simple-patchwork-apple-quilt-block-sewing-tutorial'},
    labels:['Background','Apples','Blush','Leaves','Stems'],
    fabric:'fff4db b73440 f47858 80a85b 335942 5c332e',
    build(add){
      const sew=(pts,color)=>add(pts.map(([x,y])=>[x-2,y-2]),color);
      for(let i=0;i<2;i++){
        const leaf=(pts,g)=>sew(pts.map(([x,y])=>[i?4-x:x,y]),g);
        leaf(box(0,0),0);
        leaf([[1,0],[1.75,0],[1.75,.75]],0);
        leaf([[1,0],[1.75,.75],[1.75,1],[1,1]],3);
        leaf(box(1.75,0,.25),4);
      }
      for(const [x,y,k] of [[0,1,2],[3,1,3],[0,3,1],[3,3,0]]) half(sew,x,y,k,1);
      for(let y=1;y<=3;y++)for(let x=0;x<4;x++)
        if(y===2||x===1||x===2) sew(box(x,y),1+(x+y)%2);
      sew(box(4,0,1,4),0);
      sew(box(0,4,5),0);
    }
  };
  return {scottie,basket,apples};
})();
