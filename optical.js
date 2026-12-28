'use strict';
window.optical=(()=>{
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const wall={
    width:2,height:2.16,span:17,outlines:false,
    labels:['Dark tiles','Light tiles','Mortar'],
    fabric:'132038 fff9e8 898682 328b9b c66945 1c2940',
    build(add){
      for(let row=0;row<2;row++){
        const y=row*1.08;
        for(let i=0;i<2;i++){
          add(rect(i+row*.5,y,1,1),i);
          add(rect(i,y+1,1,.08),2);
        }
      }
    }
  };
  // Displace shared grid vertices radially, keeping the repeat boundary fixed.
  const swell={
    width:16,height:16,span:35,outlines:false,
    labels:['Deep checks','Light checks','Inner shadows','Outer lights','Highlights'],
    fabric:'17244e fff4db 296fa0 7ac6c1 bcefeb 16224d',
    build(add){
      function bend([x,y]){
        const scale=1+2.05*Math.max(0,1-Math.hypot(x,y)/8)**2;
        return [x*scale,y*scale];
      }
      for(let y=-8;y<8;y++)for(let x=-8;x<8;x++){
        const r=Math.hypot(x+.5,y+.5);
        const dark=r<2.5?2:0,light=r<2?1:r<3.6?4:3;
        add(rect(x,y,1,1).map(bend),(x+y)%2?dark:light);
      }
    }
  };
  const spiral={
    width:2,height:2,span:4.8,
    labels:['First arm','Second arm','Third arm','Fourth arm','Center'],
    fabric:'6c2856 f8c77d b43951 fff2db 244262 502234',
    build(add){
      for(let y=0;y<2;y++)for(let x=0;x<2;x++){
        let square=rect(x-.5,y-.5,1,1);
        if(x!==y)square.reverse();
        for(let ring=0;ring<15;ring++){
          const inner=square.map(([u,v],i)=>{
            const [a,b]=square[(i+1)%4];
            return [.74*u+.26*a,.74*v+.26*b];
          });
          for(let i=0;i<4;i++) add([square[i],inner[i],inner[(i+3)%4]],i);
          square=inner;
        }
        add(square,4);
      }
    }
  };
  const bargello={
    width:16,height:8,span:32,outlines:false,
    labels:['Shadow','Deep folds','Midtones','Light folds','Highlights'],
    fabric:'30214d 6d3874 c35477 f98a61 ffeeab 54294d',
    build(add){
      // Narrow strips on the steep slopes, wide ones at the crest and trough.
      const widths=[1.8,1.4,1,.7,.5,.4,.3,.3,.3,.3,.4,.5,.7,1,1.4,1.8];
      const unit=16/widths.reduce((sum,w)=>sum+w,0);
      let x=0;
      widths.forEach((w,i)=>{
        const offset=Math.min(i,16-i);
        for(let j=0;j<8;j++){
          const shade=(j+offset)%8;
          add(rect(x,j,w*unit,1),Math.min(shade,8-shade));
        }
        x+=w*unit;
      });
    }
  };
  const scintillating={
    width:1,height:1,span:15,outlines:false,
    labels:['Squares','Lattice','Dots'],
    fabric:'0b1025 75819b ffffff 336699 f8b655 172038',
    build(add){
      const Path=add.Path||Path2D;
      const dot=new Path(),frame=new Path();
      dot.arc(0,0,.135,0,Math.PI*2);
      add(dot,2);
      add(rect(.105,.105,.79,.79),0);
      // The four quarter-circle cutouts surround the neighboring dots.
      [[0,0],[0,1],[1,1],[1,0]].forEach(([x,y],i)=>{
        frame.arc(x,y,.135,-i*Math.PI/2,(1-i)*Math.PI/2);
      });
      frame.closePath();
      frame.rect(.105,.105,.79,.79);
      add(frame,1);
    }
  };
  const ouchi={
    width:24,height:24,span:55,outlines:false,
    labels:['Dark ground','Light ground','Dark inset','Light inset'],
    fabric:'111c33 fff5da 23132e fff2df de6452 201a29',
    build(add){
      for(let y=-12;y<12;y++)for(let x=-12;x<12;x+=3){
        const inside=x>=-6 && x<6 && y>=-6 && y<6;
        add(inside?rect(y,x,1,3):rect(x,y,3,1),(inside?2:0)+((x/3+y)&1));
      }
    }
  };
  return {wall,swell,spiral,bargello,scintillating,ouchi};
})();
