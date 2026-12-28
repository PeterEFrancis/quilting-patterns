'use strict';
window.pinwheels=(()=>{
  const mix=([x,y],[u,v],t=.5)=>[x+t*(u-x),y+t*(v-y)];
  const guideNote='Match letters to templates. Flip the template for mirrored triangles. Guide shown for placement only.';
  // Each row assigns a state to each of the five children. States sharing
  // a residue modulo three have the same fill but different edge neighbors.
  const states=[[3,5,2,1,1],[2,1,4,0,0],[5,4,1,2,3],[1,3,0,4,2],[0,2,5,3,4],[4,0,3,5,5]];

  // With unit short leg and long leg b, the altitude to the hypotenuse
  // splits off a similar triangle of scale 1/c. The remaining four have
  // scale b/(2c). In Sadun's 1/2 case that second scale is (1/c)^2.
  function pinwheel(twoSizes){
    const b=twoSizes?Math.sqrt((Math.sqrt(17)-1)/2):2;
    const c=Math.hypot(b,1),foot=b*b/(c*c);
    const depth=twoSizes?32:18,step=twoSizes?2:1;
    // Start inside one supertile large enough to contain the whole pan range.
    const h=c**depth,w=b*h;
    const o=[-w/3,-h/3],long=[o[0]+w,o[1]],short=[o[0],o[1]+h];
    return (left,top,right,bottom,emit,guide=false)=>{
      let patch;
      function visit(o,a,b,n,id,slot,state=0){
        if(patch){
          if(!id.startsWith(patch))return;
        }else{
          if(Math.max(o[0],a[0],b[0])<left||Math.min(o[0],a[0],b[0])>right||
             Math.max(o[1],a[1],b[1])<top||Math.min(o[1],a[1],b[1])>bottom)return;
          // The guide shows the complete supertile containing the crop center.
          if(guide&&n<=(twoSizes?3:2)){
            const along=([x,y])=>((left-o[0])*(x-o[0])+(top-o[1])*(y-o[1]))/
              ((x-o[0])**2+(y-o[1])**2);
            const u=along(a),v=along(b);
            if(u< -1e-8||v< -1e-8||u+v>1+1e-8)return;
            patch=id;
          }
        }
        if(n<=0){
          const mirror=Number((a[0]-o[0])*(b[1]-o[1])<(a[1]-o[1])*(b[0]-o[0]));
          const kind=-n;
          // One reversible tracing template per size, independent of rotation.
          const color=twoSizes?2*kind+mirror:slot;
          emit([o,a,b],color,id,kind,twoSizes?kind:mirror,twoSizes?undefined:state%3);
          return;
        }
        const u=mix(a,b,foot),m=mix(o,a),v=mix(a,u),z=mix(o,u);
        const row=states[state];
        visit(z,m,o,n-step,id+'0',0,row[0]);
        visit(v,a,m,n-step,id+'1',1,row[1]);
        visit(z,m,u,n-step,id+'2',2,row[2]);
        visit(v,u,m,n-step,id+'3',3,row[3]);
        visit(u,o,b,n-1,id+'4',4,row[4]);
      }
      visit(o,long,short,depth,'');
    };
  }
  return {
    'conway-radin-pinwheel':{
      minimum:{count:3},
      span:18,guideNote,guideKinds:1,labels:['Base corner','Long tip','First center','Second center','Short tip'],
      // From the right-angle vertex to the end of the long leg, in screen coordinates.
      orientation:([o,a])=>Math.atan2(a[1]-o[1],a[0]-o[0]),
      shapeMode:'Handedness',shapeLabels:['Clockwise','Counterclockwise'],
      fabric:'163858 b83041 4a9671 f5d894 206b65 142835',
      source:{publisher:'Tilings Encyclopedia',url:'https://tilings.math.uni-bielefeld.de/substitution/pinwheel/'},
      visit:pinwheel(false)
    },
    'sadun-pinwheel':{
      minimum:{patch:true},
      span:14,guideNote,guideKinds:2,labels:['Large clockwise','Large counterclockwise','Small clockwise','Small counterclockwise'],
      shapeMode:'Size',shapeLabels:['Large triangle','Small triangle'],
      fabric:'264a73 d35454 8cc7be fde6b7 f89750 243658',
      source:{publisher:'Lorenzo Sadun · Figure 1',url:'https://arxiv.org/pdf/math/9712263#page=2'},
      visit:pinwheel(true)
    }
  };
})();
