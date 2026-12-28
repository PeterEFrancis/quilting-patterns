'use strict';
window.blocks=(()=>{
  const box=(x,y,w,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const point=(angle,r)=>[r*Math.cos(angle),r*Math.sin(angle)];
  const cards={
    width:3.5,height:3.5,span:15,
    labels:['First card','Second card','Third card','Fourth card','Background'],
    fabric:'bd4940 eca53d 327e83 233d65 fff4dc 453943',
    build(add){
      for(let i=0;i<4;i++){
        function sew(points,g){
          add(points.map(([x,y])=>{
            for(let k=0;k<i;k++)[x,y]=[-y,x];
            return [x,y];
          }),g);
        }
        sew(box(-1.75,-1.75,3.25,.25),4);
        sew([[-1.5,-1.5],[-.5,-1.5],[-1.5,-.5]],4);
        sew([[-1.5,-.5],[-.5,-1.5],[-.5,-.5]],i);
        sew([[-.5,-1.5],[.5,-1.5],[0,-1]],4);
        sew([[0,-1],[.5,-1.5],[.5,-.5]],(i+1)%4);
        sew([[-.5,-1.5],[.5,-.5],[-.5,-.5]],i);
        sew([[-.5,-.5],[.5,-.5],[0,0]],i);
      }
    }
  };
  const trip={
    width:14,height:14,span:33,
    labels:['Center','First band','Second band','Third band','Fourth band'],
    fabric:'75294b d34b51 f4a54d fdeab9 538c8c 452737',
    build(add){
      const bands=[0,1,2,3,4,3,1,0,1,3,4,3,2,1,0];
      for(let j=-7;j<7;j++)for(let i=-7;i<7;i++)
        add(box(i-.5,j-.5,1),bands[Math.abs(i)+Math.abs(j)]);
    }
  };
  const herringbone={
    width:4,height:6,span:14,
    labels:['First slant','Second slant','Light strips','Dark strips','Accent strips'],
    fabric:'327f80 f3ddae b4cfbc 193958 e4794e 29313a',
    build(add){
      for(let j=0;j<2;j++)for(let i=0;i<4;i++){
        const plank=(x,y,w,h,g)=>add(box(x,y,w,h).map(([u,v])=>[i+(u-v)/2,3*j+(u+v)/2]),g);
        plank(0,0,3,1,[0,3,0,2][(i+j*2)%4]);
        plank(3,0,1,3,[1,4,1,2][(i+j*2)%4]);
      }
    }
  };
  const kaleidoscope={
    width:4,height:4,span:10,
    labels:['Dark wedges','Light wedges','Accent wedges','Light corners','Dark corners'],
    fabric:'2c396e fff3db 9a325f efaa69 446991 283352',
    build(add){
      for(let y=0;y<2;y++)for(let x=0;x<2;x++){
        const a=1-Math.SQRT2,b=Math.SQRT2-1;
        for(let i=0;i<4;i++){
          const sew=(pts,g)=>add(pts.map(([u,v])=>{
            for(let k=0;k<i;k++)[u,v]=[-v,u];
            return [u+2*x,v+2*y];
          }),g);
          sew([[0,0],[a,-1],[b,-1]],x===y?0:1);
          sew([[0,0],[b,-1],[1,a]],x===y?1:2);
          sew([[1,-1],[b,-1],[1,a]],x===y?3:4);
        }
      }
    }
  };
  const compass={
    width:2.14,height:2.14,span:6.6,
    labels:['Long rays','Lit faces','Short rays','Sky','Background'],
    fabric:'133f58 f7c450 c35036 f9eed6 4e8e94 1a3546',
    build(add){
      const Path=add.Path||Path2D;
      const background=new Path();
      background.rect(-1.07,-1.07,2.14,2.14);
      background.moveTo(1,0);
      background.arc(0,0,1,0,-2*Math.PI,true);
      add(background,4);
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,b=a+Math.PI/8;
        const ray=n=>point(n*Math.PI/8,n%2 ? .68 : n%4 ? .85 : 1);
        const notch=point((a+b)/2,.36);
        add([[0,0],ray(i),notch],i%2?2:0);
        add([[0,0],notch,ray(i+1)],1);
        const sky=new Path();
        sky.arc(0,0,1,a,b);
        sky.lineTo(...ray(i+1));
        sky.lineTo(...notch);
        sky.lineTo(...ray(i));
        sky.closePath();
        add(sky,3);
      }
    }
  };
  const five={
    width:4,height:4,span:10,
    labels:['First star','Second star','Lit points','Centers','Background'],
    fabric:'be492e 297077 f7b864 ffeac5 172b4d 1a2139',
    build(add){
      const Path=add.Path||Path2D;
      const step=Math.PI/5;
      for(let n=0;n<4;n++){
        const x=2*(n%2)+(n>1?1:0),y=n>1?2:0;
        const at=(i,r)=>point(i*step-Math.PI/2,r).map((u,k)=>u+(k?y:x));
        const field=new Path();
        field.rect(x-1,y-1,2,2);
        field.moveTo(...at(0,.94));
        const core=[];
        for(let i=0;i<10;i+=2){
          const top=at(i,.94),left=at(i-1,.4),right=at(i+1,.4),mid=at(i,.4*Math.cos(step));
          field.lineTo(...at(-i-1,.4));
          field.lineTo(...at(-i-2,.94));
          add([left,mid,top],n%2);
          add([mid,right,top],2);
          core.push(right);
        }
        field.closePath();
        add(core,3);add(field,4);
      }
    }
  };
  return {cards,trip,herringbone,kaleidoscope,compass,five};
})();
