window.archiveCurves=(()=>{
  const rad=Math.PI/180;
  function place(add,matrix){
    const Path=add.Path||Path2D;
    return (group,...edges)=>{
      const part=new Path(),out=new Path();
      for(const [x,y,r,a,b] of edges){
        if(r) part.arc(x,y,r,a*rad,b*rad,b<a);
        else part.lineTo(x,y);
      }
      part.closePath();
      out.addPath(part,matrix);
      add(out,group);
    };
  }
  // A signed circular sweep between two seam junctions.
  function bend([x,y],[u,v],angle){
    const k=.5/Math.tan(angle*rad/2);
    const cx=(x+u)/2-k*(v-y),cy=(y+v)/2+k*(u-x);
    const a=Math.atan2(y-cy,x-cx)/rad;
    return [cx,cy,Math.hypot(x-cx,y-cy),a,a+angle];
  }
  const reverse=([x,y,r,a,b])=>[x,y,r,b,a];
  return {
    cleopatra:{
      source:{publisher:'AccuQuilt',url:'https://www.accuquilt.com/media/assets/blockassembly/55490-go-cleopatras-fan-instrucs.pdf#page=2'},
      width:2,height:2,span:4.6,
      labels:['Fan ribs','Inner sections','Ground','Outer tips','Center blades'],
      fabric:'253e54 30948e f9efd1 efa74b c34d41 183044',
      build(add){
        const a=[0,.14],p=[.14,.31],q=[.23,.53],c=[.256,.744];
        const l=[.252,.062],m=[.37,.31],n=[.39,.61],s=[.518,.068],t=[.536,.24],u=[.844,.156];
        const ap=bend(a,p,15),pq=bend(p,q,16),qc=bend(q,c,15);
        const lm=bend(l,m,18),mn=bend(m,n,23),st=bend(s,t,15),tn=bend(t,n,40),tu=bend(t,u,27);
        for(let y=0;y<2;y++) for(let x=0;x<2;x++) for(const flip of [false,true]){
          // The two halves reflect in the diagonal through the fan's base.
          const mat=new DOMMatrix().translate(x?1:-1,y?1:-1).scale(x?-1:1,y?1:-1);
          const piece=place(add,flip?mat.translate(1,1).rotate(-90).scale(1,-1):mat);
          piece(3,[0,0],[.28,0],l,reverse(ap));
          piece(0,ap,[0,.62]);
          piece(3,[.28,0],[.56,0],s,reverse(lm));
          piece(0,lm,reverse(pq));
          piece(2,[0,.62],pq,[0,.9]);
          piece(1,[.56,0],[1,0],reverse(tu),reverse(st));
          piece(2,reverse(tu),tn);
          piece(4,st,tn,reverse(mn));
          piece(2,mn,reverse(qc));
          piece(4,[0,.9],qc,[0,1]);
        }
      }
    },
    glorified:{
      source:{publisher:'AccuQuilt',url:'https://www.accuquilt.com/media/assets/blockassembly/55557-go-glorified-nine-patch-instrucs.pdf#page=2'},
      width:1,height:1,span:6,
      labels:['Corners','Side patches','Melons','Centers'],
      fabric:'284670 77a8b6 fcf0ce e36b4c cd983d 17374b',
      build(add){
        const r=Math.SQRT1_2,a=.125,t=Math.asin(a/r)/rad;
        add([[-a,-a],[a,-a],[a,a],[-a,a]],3);
        for(let i=0;i<4;i++){
          const piece=place(add,new DOMMatrix().rotate(90*i));
          piece(2,[0,-1,r,45,135]);
          piece(1,[-a,-a],[0,-1,r,90+t,90-t],[a,-a]);
          piece(0,[-a,-a],[-1,0,r,-t,-45],[0,-1,r,135,90+t]);
        }
      }
    },
    dahlia:{
      source:{publisher:'FreeQuilt',url:'https://www.freequilt.com/dahlia-quilt-block.html'},
      width:1,height:1,span:4.8,
      labels:['Front petals','Back petals','Ground','Flower centers'],
      fabric:'df5261 ed9e39 fff6dc 563357 76854f 713448',
      build(add){
        // Replace the appliqué overlaps with matching seams at each petal crossing.
        const R=.45,h=R*Math.sqrt(3)/2,d=.032,b=Math.asin(d/(2*R))/rad;
        const Path=add.Path||Path2D,ground=new Path();
        ground.moveTo(-.5,-.5);ground.lineTo(-.5,.5);ground.lineTo(.5,.5);
        ground.lineTo(.5,-.5);ground.closePath();
        const center=new Path();
        center.arc(0,0,d,0,2*Math.PI);center.closePath();
        add(center,3);
        for(let i=0;i<12;i++){
          const t=i*30,piece=place(add,new DOMMatrix().rotate(t));
          const left=[R/2,h,R,-90,-60],right=[R/2,-h,R,60,90];
          if(i%2) piece(0,[R/2,h,R,-120+2*b,-90],left,right,[R/2,-h,R,90,120-2*b],[0,0,d,30-b,b-30]);
          else piece(1,left,right,[0,R,R,-60,-90+2*b],[0,0,d,b,-b],[0,-R,R,90-2*b,60]);
          if(!i) ground.moveTo(R/2,-R*(1-Math.sqrt(3)/2));
          for(const [x,y,r,a,z] of [left,right]){
            const c=Math.cos(t*rad),s=Math.sin(t*rad);
            ground.arc(c*x-s*y,s*x+c*y,r,(a+t)*rad,(z+t)*rad);
          }
        }
        ground.closePath();
        add(ground,2);
      }
    }
  };
})();
