'use strict';
window.patchwork=(()=>{
  const rect=(x,y,w=1,h=1)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  // A square repeat of four blocks. Local coordinates start at a block's top left.
  function blocks(size,span,labels,fabric,piece){
    return {width:2*size,height:2*size,span,labels,fabric,build(add){
      for(let n=0;n<4;n++){
        const x=(n===1||n===2 ? .5 : -.5)*size,y=(n>1 ? .5 : -.5)*size;
        function sew(points,color,turns=0){
          add(points.map(([a,b])=>{
            for(let i=0;i<turns%4;i++)[a,b]=[size-b,a];
            return [a+x,b+y];
          }),color);
        }
        piece(sew,n);
      }
    }};
  }
  const pinwheel=blocks(2,12,['Sky','First sails','Second sails','Third sails','Fourth sails'],
    'fff5dc 27436a da5147 3b959b efad42 363140',(sew,n)=>{
      // Blocks run clockwise from the top left. Both colorings share the seams.
      const accent=[2,3,4,3][n],flip=[0,1,1,0][n];
      for(let i=0;i<4;i++){
        sew([[0,0],[1,0],[1,1]],{type:1+(n+2*(i%2))%4,alternate:(i+flip)%2},i);
        sew([[0,0],[1,1],[0,1]],{type:0,alternate:accent},i);
      }
    });
  pinwheel.alternate={
    name:'Broken Dishes',id:'broken-dishes',
    labels:['Dark triangles','Light triangles','Coral','Blue','Gold'],
    fabric:'233956 fff3cc d65546 4e9b9b efab42 283049'
  };
  const dash=blocks(3,14,['Ground','First dash','Second dash','Center','Alternate center'],
    'fff4d8 a32e3b 2d5264 e6b061 87aba7 463239',(sew,n)=>{
      sew(rect(1,1),3+n%2);
      for(let i=0;i<4;i++){
        sew([[0,0],[1,0],[0,1]],0,i);
        sew([[1,0],[1,1],[0,1]],1+n%2,i);
        sew(rect(1,0,1,.5),1+n%2,i);
        sew(rect(1,.5,1,.5),0,i);
      }
    });
  const fence=blocks(5,33,['First rail','Second rail','Third rail','Fourth rail','Fifth rail'],
    '132e41 326971 8db8ac f9dba4 e77946 1a3441',(sew,n)=>{
      for(let i=0;i<5;i++)sew(rect(i,0,1,5),i,n%2);
    });
  const chain=blocks(3,23,['Background','Left diagonal','Right diagonal','Crossing'],
    'fff4df 254d47 608d66 af3d45 d1b26d 4e4b38',(sew,n)=>{
      if(n%2)return sew(rect(0,0,3,3),0);
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)
        sew(rect(i,j),i===1&&j===1?3:i===j?1:i+j===2?2:0);
    });
  const bow=blocks(2,12,['Background','First bow','Second bow','Third bow','Knots'],
    'fff1dd 932e58 cc625e 484775 f7b655 49233c',(sew,n)=>{
      for(const k of [n,n+2]){
        sew(rect(0,0),1+n%3,k);
        sew([[1,0],[2,0],[2,1],[1.4,1],[1,.6]],0,k);
        sew([[1,.6],[1.4,1],[1,1]],4,k);
      }
    });
  const paw=blocks(4,20,['Ground','First paw','Second paw','Center','Sashing'],
    'f9edcf 234869 b44934 e4ad44 81a9a4 3e3840',(sew,n)=>{
      const tile=(pts,c)=>sew(pts,c,n);
      tile(rect(1.5,1.5,2,2),1+n%2);
      tile(rect(.5,.5),0);
      for(const i of [1.5,2.5]){
        for(const swap of [false,true]){
          const toe=(pts,c)=>tile(swap?pts.map(([x,y])=>[y,x]):pts,c);
          toe([[i,.5],[i,1.5],[i+1,1.5]],1+n%2);
          toe([[i,.5],[i+1,.5],[i+1,1.5]],0);
        }
      }
      tile(rect(0,0,4,.5),0);
      tile(rect(0,.5,.5,3.5),0);
      tile(rect(3.5,.5,.5,3),4);
      tile(rect(.5,3.5,3,.5),4);
      tile(rect(3.5,3.5,.5,.5),3);
    });
  const maple=blocks(4,18,['Sky','Red leaf','Gold leaf','Green leaf','Stem'],
    'fcf0d4 b53628 e89a31 57714a 76442d 4c3425',(sew,n)=>{
      const draw=(pts,c)=>sew(pts.map(([x,y])=>[x+.5,y+.5]),c,n);
      const leaf=[1,2,3,2][n];
      for(const [x,y] of [[0,1],[1,1],[1,2]])draw(rect(x,y),leaf);
      draw(rect(2,0),0);
      for(let i=0;i<2;i++){
        draw([[i,0],[i,1],[i+1,0]],0);
        draw([[i,1],[i+1,0],[i+1,1]],leaf);
        draw([[2,i+1],[3,i+1],[2,i+2]],leaf);
        draw([[3,i+1],[2,i+2],[3,i+2]],0);
      }
      draw([[0,2],[.85,2],[0,2.85]],0);
      draw([[1,2.15],[1,3],[.15,3]],0);
      draw([[0,2.85],[.85,2],[1,2],[1,2.15],[.15,3],[0,3]],4);
      for(let i=0;i<4;i++)sew(rect(0,0,3.5,.5),0,i);
    });
  const h=Math.sqrt(3),polar=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)];
  const six={width:3*h,height:3,span:16,
    labels:['Ground','First star','First shadow','Second star','Second shadow'],
    fabric:'fff4d6 21678b 223966 c74e3e ee9a3b 283347',
    build(add){
      for(let n=0;n<2;n++){
        const x=n*1.5*h,y=n%2*1.5;
        const vertex=i=>polar(x,y,h,i*Math.PI/3);
        const notch=i=>polar(x,y,1,(i+.5)*Math.PI/3);
        for(let i=0;i<6;i++){
          add([[x,y],notch(i-1),vertex(i),notch(i)],1+2*(n%2)+i%2);
          add([vertex(i),vertex(i+1),notch(i)],0);
        }
      }
    }};
  const dresden={width:2.2,height:2.2,span:8,
    labels:['Ground','Petals 1','Petals 2','Petals 3','Center'],
    fabric:'fff1df 863458 da6557 f3af51 16585d 573441',
    build(add){
      const Path=add.Path||Path2D;
      const count=16,step=2*Math.PI/count;
      const field=new Path(),center=new Path();
      field.rect(-1.1,-1.1,2.2,2.2);
      field.moveTo(.84,0);
      center.arc(0,0,.28,0,Math.PI*2);
      add(center,4);
      for(let i=0;i<count;i++){
        const a=i*step,b=a+step,tip=(a+b)/2;
        const petal=new Path();
        petal.arc(0,0,.28,a,b);
        petal.lineTo(...polar(0,0,.84,b));
        petal.lineTo(...polar(0,0,1,tip));
        petal.lineTo(...polar(0,0,.84,a));
        petal.closePath();
        add(petal,[1,2,3,2][i%4]);
        // Wind the aperture opposite to the surrounding square.
        field.lineTo(...polar(0,0,.84,-a));
        field.lineTo(...polar(0,0,1,-tip));
      }
      field.closePath();
      add(field,0);
    }};
  const tumbler={width:10,height:4.5,span:15,
    labels:['First strip','Second strip','Third strip','Fourth strip','Fifth strip'],
    fabric:'264e69 579daa e9e4bc ef9e59 b94b46 333f43',
    build(add){
      for(let j=0;j<3;j++)for(let i=0;i<10;i++){
        const y=j*1.5,d=i%2?-.19:.19;
        add([[i+d,y],[i+1-d,y],[i+1+d,y+1.5],[i-d,y+1.5]],(i+2*j)%5);
      }
    }};
  return {pinwheel,dash,fence,chain,bow,paw,maple,six,dresden,tumbler};
})();
