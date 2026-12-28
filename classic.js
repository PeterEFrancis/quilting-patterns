'use strict';
window.classic=(()=>{
  const block=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  function rotate(points,size,n){
    return points.map(([x,y])=>{
      for(let k=0;k<n;k++) [x,y]=[size-y,x];
      return [x,y];
    });
  }
  const nine={
    width:8,height:8,span:21,labels:['Corners','Sides','Center','Alternate corners','Sashing'],
    build(add){
      for(let y=0;y<8;y+=4) for(let x=0;x<8;x+=4){
        for(let j=0;j<3;j++) for(let i=0;i<3;i++)
          add(block(x+i,y+j,1,1),i===1&&j===1?2:(i+j)%2?1:x===y?0:3);
        add(block(x+3,y,1,3),4);
        add(block(x,y+3,3,1),4);
        add(block(x+3,y+3,1,1),2);
      }
    }
  };
  const star={
    width:8,height:8,span:20,labels:['First star','Background','Second star','Third star','Corners'],
    build(add){
      for(let y=0;y<8;y+=4) for(let x=0;x<8;x+=4){
        const fabric=x===y?0:x===0?2:3;
        add(block(x-1,y-1,2,2),fabric);
        for(let k=0;k<4;k++){
          function side(points,group){
            add(rotate(points,4,k).map(([u,v])=>[x+u-2,y+v-2]),group);
          }
          side(block(0,0,1,1),4);
          side([[1,0],[3,0],[2,1]],1);
          side([[1,0],[2,1],[1,1]],fabric);
          side([[3,0],[3,1],[2,1]],fabric);
        }
      }
    }
  };
  const cabin={
    width:20,height:20,span:51,labels:['Hearth','Light strips','Light accents','Dark strips','Dark accents'],
    build(add){
      for(let k=0;k<4;k++){
        const log=(points,g)=>add(rotate(points,20,k),g);
        log(block(4,4,2,2),0);
        for(let i=0;i<4;i++){
          const a=4-i,b=6+i,d=b-a;
          log(block(b,a,1,d),3+i%2);
          log(block(a,b,d+1,1),3+i%2);
          log(block(a-1,a,1,d+1),1+i%2);
          log(block(a-1,a-1,d+2,1),1+i%2);
        }
      }
    }
  };
  const geese={
    width:8,height:4,span:16,labels:['Geese 1','Geese 2','Geese 3','Geese 4','Sky'],
    build(add){
      for(let i=0;i<4;i++) for(let j=0;j<4;j++){
        const top=i%2,bottom=1-top;
        const row=(points,g)=>add(points.map(([x,y])=>[2*i+x,j+y]),g);
        row([[0,bottom],[2,bottom],[1,top]],(j+i)%4);
        row([[0,bottom],[0,top],[1,top]],4);
        row([[2,bottom],[2,top],[1,top]],4);
      }
    }
  };
  // Point-up hexagons on staggered rows, with a rectangular repeat.
  const w=Math.sqrt(3);
  function hexagon(x,y){
    return [[0,-1],[w/2,-.5],[w/2,.5],[0,1],[-w/2,.5],[-w/2,-.5]].map(([a,b])=>[x+a,y+b]);
  }
  const cubes={
    width:w,height:3,span:17,labels:['Top','Right','Left'],
    build(add){
      for(const [x,y] of [[0,0],[w/2,1.5]]){
        const h=hexagon(x,y);
        for(let k=0;k<3;k++) add([[x,y],h[(2*k+5)%6],h[2*k],h[2*k+1]],k);
      }
    }
  };
  const garden={
    width:8*w,height:12,span:32,labels:['Centers','First flower','Second flower','Third flower','Path'],
    build(add){
      for(let j=0;j<8;j++) for(let i=0;i<8;i++){
        const x=i+j%2/2;
        let g=4;
        for(let row=0;row<=2;row++){
          const col=Math.round((x-2*row)/4),dx=x-4*col-2*row,dy=j-4*row;
          if(4*dx*dx+3*dy*dy<=4) g=dx||dy?1+(((col+Math.floor(row/2))%2+2)%2+row%2):0;
        }
        add(hexagon(x*w,j*1.5),g);
      }
    }
  };
  return {nine,star,cabin,geese,cubes,garden};
})();
