window.arcBlocks=(()=>{
  const rad=Math.PI/180;
  const polar=(r,t)=>[r*Math.cos(t*rad),r*Math.sin(t*rad)];
  function at(add,x,y,angle=0){
    const Path=add.Path||Path2D;
    const transform=new DOMMatrix().translate(x,y).rotate(angle);
    return (group,...edges)=>{
      const piece=new Path(),out=new Path();
      for(const [u,v,r,a,b] of edges){
        if(r) piece.arc(u,v,r,a*rad,b*rad,b<a);
        else piece.lineTo(u,v);
      }
      piece.closePath();
      out.addPath(piece,transform);
      add(out,group);
    };
  }
  return {
    truchet:{
      width:4,height:4,span:10,
      labels:['Twelve-piece loops','Sixteen-piece loops','Small loops','Centers','Corners'],
      fabric:'139b99 e95e40 f9bb46 fff2d5 f8deac 463647',
      build(add){
        // Each cell routes two tracks. Matching end colors close at the repeat.
        const turns=['1111','0101','1000','0000'];
        const bands=[[0,1],[0,0],[1,0],[1,1],[0,2],[1,0],[1,1],[2,1]];
        for(let y=0;y<4;y++) for(let x=0;x<4;x++){
          const angle=turns[y][x]*90,colors=bands[(y===1||y===2?4:0)+x];
          for(let k=0;k<2;k++){
            const piece=at(add,x,y,angle+180*k);
            piece(4,[.5,-.5],[.5,-.5,.34,90,180]);
            piece(colors[k],[.5,-.5,.34,90,180],[.5,-.5,.66,180,90]);
          }
          at(add,x,y,angle)(3,[-.5,-.5],[.5,-.5,.66,180,90],[.5,.5],[-.5,.5,.66,360,270]);
        }
      }
    },
    whirl:{
      width:2,height:2,span:6,
      labels:['Red sails','Coral sails','Light ground','Gold sails','Dark sails'],
      fabric:'a83645 e76d52 fff0cf f2ae43 474271 46283c',
      build(add){
        // Every spoke turns through 70 degrees from the hub to the block edge.
        function spoke(length,angle,back){
          const r=length/(2*Math.sin(35*rad));
          const a=angle-125,b=angle-55;
          return [...polar(r,angle+55),r,back?b:a,back?a:b];
        }
        for(let y=0;y<2;y++) for(let x=0;x<2;x++) for(let k=0;k<4;k++){
          const piece=at(add,x,y,k*90),R=Math.SQRT1_2;
          const color=((x+y)%2?[4,1]:[0,3])[k%2];
          piece(color,spoke(.5,0),spoke(R,45,true));
          piece(2,spoke(R,45),spoke(.5,90,true));
        }
      }
    },
    eclipse:{
      width:4,height:2,span:7.4,
      labels:['Sky','Shadow','Moonlight','Sunset','Halo'],
      fabric:'171f42 51456a ffe2a9 f28560 c7acc9 101833',
      build(add){
        const r=.41;
        for(let y=0;y<2;y++) for(let x=0;x<4;x++){
          const phase=(x+2*y)%4,light=y?3:2;
          const piece=at(add,x,y,(phase===3?180:0)+y*180);
          for(let i=0;i<4;i++){
            const corner=at(add,x,y,i*90);
            corner(0,[.5,0],[.5,.5],[0,.5],[0,0,.46,90,0]);
            corner(4,[0,0,.46,0,90],[0,0,r,90,0]);
          }
          if(phase%2===0) piece(phase?light:1,[0,0,r,0,360]);
          else {
            const d=.31,a=Math.acos(d/(2*r))/rad;
            piece(1,[0,0,r,-a,a],[d,0,r,180-a,180+a]);
            piece(light,[0,0,r,a,360-a],[d,0,r,180+a,180-a]);
          }
        }
      }
    },
    pickle:{
      width:1,height:1,span:4.3,
      labels:['Points','Arc ground','Centers','Crossings','Melons'],
      fabric:'5a1e45 fff3d8 e78076 eab142 ffd2b5 482133',
      build(add){
        const outer=Math.SQRT1_2,inner=1/Math.sqrt(3);
        const center=at(add,0,0);
        center(2,[0,-1,outer,135,45],[1,0,outer,225,135],
          [0,1,outer,-45,-135],[-1,0,outer,45,-45]);
        for(const angle of [0,90]){
          const melon=at(add,0,0,angle);
          melon(4,[0,-1,inner,120,60],[0,0,inner,-60,-120]);
          for(const offset of [0,180]){
            const [x,y]=polar(.5,angle-90);
            const [dx,dy]=polar(.5,angle+offset+90);
            const piece=at(add,x+dx,y+dy,angle+offset-90);
            piece(3,[0,0,outer,-45,-36],[0,0,inner,-24,-30]);
            piece(3,[0,0,outer,36,45],[0,0,inner,30,24]);
            // Eight points and the spaces between them share the two arcs.
            for(let i=-4;i<4;i++){
              piece(0,[0,0,outer,i*9,i*9+9],polar(inner,6*i+3));
            }
            for(let i=-4;i<=4;i++){
              piece(1,[0,0,inner,Math.max(-24,6*i-3),Math.min(24,6*i+3)],polar(outer,i*9));
            }
          }
        }
      }
    },
    rainbow:{
      width:2,height:2,span:9,
      labels:['Outer bands','Second bands','Third bands','Inner bands','Sky'],
      fabric:'b44933 ed8d4a f5c66c 477575 fff4d9 613f37',
      build(add){
        for(let j=0;j<2;j++){
          const piece=at(add,j,j);
          const arc=(radius,a=180,b=360)=>[0,0,radius,a,b];
          const radii=[.94,.77,.6,.43,.26];
          for(let i=0;i<4;i++) piece(i,arc(radii[i]),arc(radii[i+1],360,180));
          piece(4,arc(.26));
          piece(4,[-1,0],[-1,-1],[1,-1],[1,0],arc(.94,360,180));
        }
      }
    },
    daisy:{
      width:2,height:2,span:5.5,
      labels:['First flowers','Second flowers','Ground','Flower centers','Leaves'],
      fabric:'fff5d7 f49e93 235958 eab036 7ea677 163d3f',
      build(add){
        // The rounded ends are tangent where neighboring petals meet.
        const d=.318,r=d*Math.sin(22.5*rad),edge=Math.tan(22.5*rad)/2;
        for(let y=0;y<2;y++) for(let x=0;x<2;x++){
          at(add,x,y)(3,[0,0,.115,0,360]);
          for(let i=0;i<8;i++){
            const piece=at(add,x,y,45*i);
            piece((x+y)%2,[0,0,.115,22.5,-22.5],[d,0,r,-112.5,112.5]);
            const cap=[d,0,r,112.5,-112.5];
            if(i%2){
              const a=polar(Math.hypot(edge,.5),-22.5),b=[a[0],-a[1]];
              piece(4,a,[Math.SQRT1_2,0],b,cap);
            }else piece(2,[.5,-edge],[.5,edge],cap);
          }
        }
      }
    }
  };
})();
