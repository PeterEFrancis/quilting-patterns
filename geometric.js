'use strict';
window.geometric=(()=>{
  const r=Math.sqrt(3),D=1+r,d=D/2,h=d/2;
  const move=(points,x,y)=>points.map(([a,b])=>[x+a,y+b]);
  const hex=[[1,0],[.5,r/2],[-.5,r/2],[-1,0],[-.5,-r/2],[.5,-r/2]];
  const kagome={
    width:6,height:2*r,span:17,labels:['Hexagons 1','Hexagons 2','Hexagons 3','Up triangles','Down triangles'],
    fabric:'1d6078 357f91 52a69c fce4a4 f9f3de 153e50',
    build(add){
      for(let x=0;x<6;x++){
        const y=(x%2)*r;
        add(move(hex,x,y),x%3);
        for(const sign of [1,-1])
          add([[x+1,y],[x+.5,y+sign*r/2],[x+1.5,y+sign*r/2]],sign>0?3:4);
      }
    }
  };
  const lace={
    width:D*r,height:D,span:20,labels:['Hexagons','Rising band','Horizontal band','Falling band','Triangles'],
    fabric:'faf0df d66049 832f4c ea9b65 244763 402d39',
    build(add){
      const normals=[[r/2,.5],[0,1],[-r/2,.5]];
      for(const [x,y] of [[0,0],[D*r/2,d]]){
        const points=move(hex,x,y);
        add(points,0);
        for(let i=0;i<3;i++){
          const a=points[i],b=points[i+1];
          const [c,e]=move([b,a],...normals[i]);
          add([a,b,c,e],1+i);
          if(i) add([a,e,...move([a],...normals[i-1])],4);
        }
      }
    }
  };
  const octagons={
    width:4,height:4,span:8,labels:['First octagon','Second octagon','Third octagon','Dark diamonds','Light diamonds'],
    fabric:'30456e 6c8aba b1cbe2 da7048 ffcf79 202744',
    build(add){
      const a=(Math.SQRT2-1)/2,b=.5-a;
      for(let x=0;x<4;x++) for(let y=0;y<4;y++){
        add(move([[a,.5],[-a,.5],[-.5,a],[-.5,-a],[-a,-.5],[a,-.5],[.5,-a],[.5,a]],x,y),[0,1,2,1][(x+y)%4]);
        add(move([[0,b],[b,0],[0,-b],[-b,0]],x+.5,y+.5),3+(x+y)%2);
      }
    }
  };
  // Alternately tilt the squares 30 degrees. The gap between four corners
  // is a rhombus made of two equilateral triangles.
  const snub={
    width:D,height:D,span:13,labels:['First squares','Second squares','Vertical triangles','Horizontal triangles'],
    fabric:'812d63 ee876c fbe7bc d45260 e7b566 4b2141',
    build(add){
      for(let i=0;i<2;i++) for(let j=0;j<2;j++){
        const alt=i^j,t=(h-.5)*(alt?-1:1);
        add(move([[h,-t],[t,h],[-h,t],[-t,-h]],i*d,j*d),alt);
        for(const a of [-r/2,r/2])
          add(move(alt?[[0,-.5],[a,0],[0,.5]]:[[-.5,0],[0,a],[.5,0]],i*d+h,j*d+h),2+alt);
      }
    }
  };
  // Joining the five face centers around each snub-square vertex gives Cairo.
  const cairo={
    width:D,height:D,span:12,labels:['North','East','South','West'],
    fabric:'286659 9ebf86 f5db91 f2a75b e06431 193d3a',
    build(add){
      const a=r/6;
      for(let i=0;i<2;i++) for(let j=0;j<2;j++){
        const alt=i^j;
        const pent=[[0,0],[h-a,-h],[h+a,-h],[d,0],[h,h-a]].map(([x,y])=>[x,alt?-y:y]);
        add(move(pent,i*d,j*d),alt*2);
        add(move(pent.map(([x,y])=>[-y,x]),i*d,j*d),alt*2+1);
      }
    }
  };
  const crosses={
    width:5,height:5,span:19,labels:['Row 1','Row 2','Row 3','Row 4','Row 5'],
    fabric:'194158 41a399 f0d9b3 ee865c a92f4d 153147',
    build(add){
      const cross=[[0,1],[1,1],[1,0],[2,0],[2,1],[3,1],[3,2],[2,2],[2,3],[1,3],[1,2],[0,2]];
      for(let i=0;i<5;i++) add(move(cross,2*i%5-1.5,i-1.5),i);
    }
  };
  const windmill={
    width:4,height:4,span:9,labels:['Outer squares','Inner squares','Center squares','First small squares','Second small squares'],
    fabric:'492f63 966c9f edb2bd fdc26a fff5db 3e2c4c',
    build(add){
      // Project the (2,1),(-1,2) repeat basis onto the coordinate axes.
      const square=(x,size)=>[[x,0],[x+size,0],[x+size,size],[x,size]].map(([u,v])=>[(2*u+v)/5,(2*v-u)/5]);
      const large=square(0,2),small=square(2,1);
      for(let i=0;i<4;i++) for(let j=0;j<4;j++){
        add(move(large,i,j),Number(i===1||i===2)+Number(j===1||j===2));
        add(move(small,i,j),3+(i+j)%2);
      }
    }
  };
  const dodecagons={
    width:6,height:2*r,span:15,labels:['First medallion','Second medallion','Third medallion','Up triangles','Down triangles'],
    fabric:'758c74 c89269 f9e9c8 a83930 522d44 472e32',
    build(add){
      const t=2-r,poly=Array.from({length:12},(_,i)=>{
        const a=i*Math.PI/6;
        return [Math.cos(a)-t*Math.sin(a),Math.sin(a)+t*Math.cos(a)];
      });
      for(let x=0;x<6;x++){
        const y=x%2*r;
        add(move(poly,x,y),x%3);
        for(const sign of [1,-1])
          add(move([[0,sign*t],[-t,sign*(1-t)],[t,sign*(1-t)]],x+1,y),sign>0?3:4);
      }
    }
  };
  const moorish={
    width:4,height:4,span:8,labels:['First stars','Second stars','Third stars','Light crosses','Dark crosses'],
    fabric:'103d62 177585 2477b3 fcf1dc f6ba55 122d47',
    build(add){
      const a=Math.SQRT1_2/2,b=.5-a;
      const star=[],cross=[];
      for(let k=0;k<4;k++){
        const turn=([x,y])=>{
          for(let n=0;n<k;n++) [x,y]=[-y,x];
          return [x,y];
        };
        star.push(...[[0,-.5],[b,-a],[a,-a],[a,-b]].map(turn));
        cross.push(...[[0,-.5],[b,-a],[b,-b],[a,-b]].map(turn));
      }
      for(let i=0;i<4;i++) for(let j=0;j<4;j++){
        add(move(star,i,j),i%2+j%2);
        add(move(cross,i+.5,j+.5),3+(i+j)%2);
      }
    }
  };
  const fish={
    width:3.2,height:2.2,span:16,labels:['Right swimmers','Left swimmers','Tails','Heads','Eyes'],
    fabric:'167b86 63bdb3 f4784c ffd275 152f44 193f50',
    build(add){
      // The top and bottom profiles fit the reversed swimmers in the next row.
      for(let k=0;k<2;k++){
        const piece=(points,g)=>add(points.map(([x,y])=>[k?3.2-x:x,y+k*1.1]),g);
        const top=[[.84,-.19],[1.3,-.5],[1.9,-.6],[2.36,-.91],[3.2,-.55]];
        const nose=[3.65,0],eye=[[3.1,-.16],[3.22,-.27],[3.34,-.16],[3.22,-.05]];
        piece([[0,-.55],top[0],[.84,.19],[0,.55],[.45,0]],2);
        piece([...top,[2.8,0],...top.map(([x,y])=>[x,-y]).reverse()],k);
        piece([top[4],nose,eye[2],eye[1],eye[0]],3);
        piece([top[4],eye[0],eye[3],eye[2],nose,[3.2,.55],[2.8,0]],3);
        piece(eye,4);
      }
    }
  };
  const lightning={
    width:4,height:4,span:13,labels:['First stripe','Second stripe','Third stripe','Fourth stripe'],
    fabric:'30375d ffbf3a 634a81 ef6466 fce3b8 26213f',
    build(add){
      const bolt=[[.5,-1],[.25,0],[.75,0],[-.5,1],[-.25,0],[-.75,0]];
      for(let j=0;j<4;j++) for(let i=0;i<4;i++)
        add(move(bolt,i+j/4,j),(i+2*j)%4);
    }
  };
  return {kagome,'hexagon-lace':lace,octagons,cairo,'snub-square':snub,crosses,'windmill-squares':windmill,
    dodecagons,'moorish-stars':moorish,fish,lightning};
})();
