window.moreCurves = (() => {
  // Patterns use unit blocks centered at the origin, rotated in quarter turns.
  function block(add,x,y,q=0){
    const Path=add.Path||Path2D;
    const matrix=new DOMMatrix().translate(x+.5,y+.5).rotate(90*q);
    return (color,...segments)=>{
      const local=new Path(),path=new Path();
      for(const [u,v,r,a,b] of segments){
        if(!r) local.lineTo(u,v);
        else local.arc(u,v,r,a*Math.PI/180,b*Math.PI/180,a>b);
      }
      local.closePath();
      path.addPath(local,matrix);
      add(path,color);
    };
  }
  function squares(n,draw){
    return {width:n,height:n,build(add){
      for(let y=0;y<n;y++) for(let x=0;x<n;x++) draw(add,x,y);
    }};
  }
  return {
    wedding:{
      span:4.5,labels:['First crossings','Second crossings and centers','Ground','Outer wedges','Inner wedges'],
      fabric:'18564b e78569 fff3dc 85ac84 f1b949 344735',
      ...squares(1,add=>{
        const R=Math.SQRT1_2,r=.59,angle=Math.acos(.5/r)*180/Math.PI;
        block(add,0,0)(2,[0,-1,R,135,45],[1,0,R,225,135],
          [0,1,R,-45,-135],[-1,0,R,45,-45]);
        // Each melon spans a block edge. Its paired bands meet in four-patches.
        for(let q=0;q<2;q++){
          const piece=block(add,0,0,q);
          piece(2,[0,-1,r,90+angle,90-angle],[0,0,r,angle-90,-90-angle]);
          for(let i=0;i<8;i++){
            const a=45+i*90/8,b=a+90/8,c=90-angle+i*angle/4,d=c+angle/4;
            const color=[q,3,4,1,1,4,3,q][i];
            piece(color,[0,-1,R,a,b],[0,-1,r,d,c]);
            piece(color,[0,0,R,-a,-b],[0,0,r,-d,-c]);
          }
        }
      })
    },
    beauty:{
      span:5,labels:['Sky','Crown points','Inner ring','Sun','Outer rim'],
      fabric:'242553 f5ba3d fffaeb e85b42 7c63a5 222049',
      ...squares(2,(add,x,y)=>{
        const piece=block(add,x,y,[[2,3],[1,0]][y][x]);
        const arc=(r,a=0,b=90)=>[-.5,-.5,r,a,b];
        const tip=(r,a)=>[r*Math.cos(a*Math.PI/180)-.5,r*Math.sin(a*Math.PI/180)-.5];
        piece(3,[-.5,-.5],arc(.25));
        piece(2,arc(.25),arc(.34,90,0));
        piece(4,arc(.34),arc(.43,90,0));
        for(let a=0;a<90;a+=18){
          piece(1,arc(.43,a,a+18),tip(.84,a+9));
          if(a) piece(0,arc(.84,a-9,a+9),tip(.43,a));
        }
        piece(0,arc(.84,0,9),tip(.43,0));
        piece(0,arc(.84,81,90),tip(.43,90));
        piece(4,arc(.84),arc(.94,90,0));
        piece(2,[.5,-.5],[.5,.5],[-.5,.5],arc(.94,90,0));
      })
    },
    peter:{
      span:7,labels:['Dark centers','Light centers','Light caps','Dark caps'],
      fabric:'285170 f4dfba fdf5e3 49868f d08f49 183853',
      ...squares(2,(add,x,y)=>{
        const odd=(x+y)%2,r=Math.SQRT1_2;
        block(add,x,y)(odd,[0,-1,r,135,45],[1,0,r,225,135],
          [0,1,r,-45,-135],[-1,0,r,45,-45]);
        for(let q=0;q<4;q++) block(add,x,y,q)(odd+2,[0,-1,r,45,135]);
      })
    },
    peel:{
      span:10,labels:['First leaf','Second leaf','Ground','Third leaf','Fourth leaf'],
      fabric:'ba4133 e98542 fff4cf f2bc38 53886c 693323',
      ...squares(4,(add,x,y)=>{
        const piece=block(add,x,y,(x+y)%2);
        const a=[-.5,.5,1,-90,0],b=[.5,-.5,1,90,180];
        piece([[0,1,4,3],[3,4,1,0],[4,3,0,1],[1,0,3,4]][y][x],a,b);
        piece(2,[-.5,.5],b);
        piece(2,[.5,-.5],a);
      })
    },
    clamshells:{
      span:16,width:8,height:4,
      labels:['Deep shells','Midtone shells','Pearls','Light shells','Accent shells'],
      fabric:'162e54 1a7089 fff4dd 83cfc1 ed806c 15324d',
      build(add){
        for(let y=0;y<4;y++) for(let x=0;x<4;x++){
          const piece=block(add,2*x+(y%2)-.5,y-.5);
          piece([[0,1,0,1],[3,4,3,2],[1,0,1,0],[3,2,3,4]][y][x],
            [0,0,1,180,360],[1,1,1,-90,-180],[-1,1,1,0,-90]);
        }
      }
    },
    apple:{
      span:10,labels:['Dark cores','Midtone cores','Light cores','Accent cores'],
      fabric:'692647 e69cad fff0da ed823b 77974d 512337',
      ...squares(4,(add,x,y)=>{
        const piece=block(add,x,y,(x+y)%2);
        const r=Math.SQRT1_2;
        piece([[0,2,1,2],[3,1,2,0],[1,2,0,2],[2,0,3,1]][y][x],
          [0,0,r,225,315],[1,0,r,225,135],[0,0,r,45,135],[-1,0,r,45,-45]);
      })
    },
    winding:{
      span:6,labels:['First wheel','Second wheel','Light petals','Light rims'],
      fabric:'203f59 328282 fcf4dc c5dfc8 f09546 163643',
      ...squares(2,(add,x,y)=>{
        const odd=(x+y)%2;
        for(let q=0;q<4;q++){
          const piece=block(add,x,y,q);
          const left=[-1,0,1,-30,0],top=[0,-1,1,90,120],rim=[-1,-1,1,30,60];
          piece(odd?0:2,left,top,[-1,-1,1,60,30]);
          piece(odd?3:1,[-.5,-.5],rim);
          piece(odd?3:1,left,[1,0,1,180,210]);
        }
      })
    },
    fan:{
      span:6,labels:['First blades','Alternating blades','Ground','Second blades','Fan bases'],
      fabric:'844361 cc6280 fff2d7 ef984a 523959 523148',
      ...squares(2,(add,x,y)=>{
        const piece=block(add,x,y,x?3:2),edge=.93,hub=.255;
        for(let i=0;i<7;i++){
          const a=i*90/7,b=(i+1)*90/7;
          piece([[0,1,3,1,3,1,0],[3,1,0,1,0,1,3]][y][i],
            [-.5,-.5,edge,a,b],[-.5,-.5,hub,b,a]);
        }
        piece(4,[-.5,-.5],[-.5,-.5,hub,0,90]);
        piece(2,[.5,-.5],[.5,.5],[-.5,.5],[-.5,-.5,edge,90,0]);
      })
    },
    snowball:{
      span:6,labels:['Vertical petals','Horizontal petals','Corners','Centers','Alternate petals'],
      fabric:'3d467e 7795cc fbf2de eaaa30 b06e99 313954',
      ...squares(2,(add,x,y)=>{
        const d=.055,r=(.5-d)*Math.SQRT2;
        block(add,x,y)(3,[0,-d],[d,0],[0,d],[-d,0]);
        for(let q=0;q<4;q++){
          const piece=block(add,x,y,q);
          piece(q%2?1:x?4:0,[-(.5-d),-.5,r,0,45],[.5-d,-.5,r,135,180]);
          piece(2,[-.5,-.5],[.5-d,-.5,r,180,135],[-.5,.5-d,r,-45,-90]);
        }
      })
    }
  };
})();
