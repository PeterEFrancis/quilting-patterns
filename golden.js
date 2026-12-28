'use strict';
window.golden=(()=>{
  const phi=(1+Math.sqrt(5))/2;
  const divide=([x,y],[u,v])=>[x+(u-x)/phi,y+(v-y)/phi];

  // A five-kite sun. The outer boundary of this supertile stays well
  // beyond the pan limits. Each half is ordered tip, wing, tail (or notch).
  const depth=28, radius=phi**depth;
  const rays=Array.from({length:10},(_,i)=>{
    const angle=i*Math.PI/5-Math.PI/2;
    return [radius*Math.cos(angle),radius*Math.sin(angle)];
  });
  const penrose={
    span:13,labels:['Sun kites','Light kites','Dark kites','Gold darts','Coral darts'],
    shapeLabels:['Kite','Dart'],fabric:'fff2d0 51b7ac 166779 f8b844 ed694e 1d3648',
    source:{publisher:'Tilings Encyclopedia',url:'https://tilings.math.uni-bielefeld.de/substitution/penrose-kite-dart/'},
    visit(left,top,right,bottom,emit){
      function split(a,b,c,dart,n,id,fromDart){
        const [x,y]=a,[u,v]=b,[s,t]=c;
        // Allow for the opposite half of a tile at the viewport edge.
        if(Math.max(x,u,s)<left-1||Math.min(x,u,s)>right+1||
           Math.max(y,v,t)<top-1||Math.min(y,v,t)>bottom+1)return;
        if(!n){
          // Emit just the positive half, reflecting the wing over the axis
          // to supply the entire printable quadrilateral, without a seam.
          const dx=s-x,dy=t-y;
          if((u-x)*dy-(v-y)*dx<=0)return;
          const f=dart?phi*phi:phi;
          const wing=[2*x+f*dx-u,2*y+f*dy-v];
          const turn=Math.round((Math.atan2(dy,dx)+Math.PI/2)*5/Math.PI)&1;
          emit([a,b,c,wing],dart?3+turn:fromDart?0:1+turn,id,+dart);
        }else if(dart){
          const p=divide(a,b);
          split(b,c,p,true,n-1,id+'0',true);
          split(a,p,c,false,n-1,id+'1',true);
        }else{
          const p=divide(a,c),q=divide(b,a);
          split(a,p,q,true,n-1,id+'0',false);
          split(b,c,p,false,n-1,id+'1',false);
          split(b,q,p,false,n-1,id+'2',false);
        }
      }
      for(let i=0;i<10;i+=2){
        split([0,0],rays[i+1],rays[i],false,depth,String(i));
        split([0,0],rays[i+1],rays[(i+2)%10],false,depth,String(i+1));
      }
    }
  };

  // Ammann A2. One step scales by s. A large bee produces a rotated
  // large bee and a reflected small bee, which skips the next split.
  const s=1/Math.sqrt(phi),q=s*s,levels=60,extent=s**-levels;
  const anchor=s/(1+q); // fixed point (anchor, anchor*s) of the first child
  const bee={
    span:9.6,labels:['Large right','Large left','Small right','Small left'],
    shapeLabels:['Large','Large reversed','Small','Small reversed'],
    fabric:'2d4a68 488689 f6be57 e37653 ffeecd 1e3040',
    source:{publisher:'Andrew Vince · Example 4.6',url:'https://people.clas.ufl.edu/avince/files/gifs-tilingAMS.pdf#page=10'},
    visit(left,top,right,bottom,emit){
      function split(x,y,a,b,c,d,n,id){
        const u=x+s*a+c,v=y+s*b+d;
        if(Math.max(x,u)<left||Math.min(x,u)>right||Math.max(y,v)<top||Math.min(y,v)>bottom)return;
        if(n>0){
          split(x+s*a,y+s*b,s*c,s*d,-s*a,-s*b,n-1,id+'0');
          split(x+c,y+d,q*a,q*b,-q*c,-q*d,n-2,id+'1');
        }else{
          const p=(i,j)=>[x+i*a+j*c,y+i*b+j*d];
          const points=[[x,y],p(s,0),p(s,q),p(s*q,q),p(s*q,1),p(0,1)];
          const size=n===0?0:2;
          emit(points,size+Number(a+c<0),id,size+Number(a*d-b*c<0));
        }
      }
      split(-anchor*extent,-anchor*s*extent,extent,0,0,extent,levels,'');
    }
  };
  return {'penrose-kites-and-darts':penrose,'ammann-golden-bee':bee};
})();
