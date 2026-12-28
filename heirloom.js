'use strict';
window.heirloom=(()=>{
  const box=(x,y,w,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const turn=(add,n)=>(pts,g)=>add(pts.map(([x,y])=>{
    for(let i=0;i<n;i++)[x,y]=[-y,x];
    return [x,y];
  }),g);
  function quarters(add,draw){
    for(let k=0;k<4;k++)draw(turn(add,k),k);
  }
  // Center one block in the viewer. A four-block repeat allows alternating fabrics.
  function block(size,span,labels,fabric,draw,alternate=false,sash=0){
    const n=alternate?2:1,step=size+sash;
    return {width:n*step,height:n*step,span,labels,fabric,build(add){
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const put=(pts,g)=>add(pts.map(([x,y])=>[x+i*step,y+j*step]),g);
        draw(put,2*j+i);
        if(sash){
          put(box(size/2,-size/2,sash,size),4);
          put(box(-size/2,size/2,step,sash),4);
        }
      }
    }};
  }

  const steps=block(10,37,['Hearth','Light steps','Dark steps','Light sides','Dark sides'],
    'bd3f34 ffe5b6 eba051 96c1c3 24516c 303945',add=>{
      add(box(-1,-1,2),0);
      for(let i=1;i<=4;i++){
        add(box(-i,-i-1,2*i,1),1+i%2);
        add(box(-i,i,2*i,1),1+i%2);
        add(box(-i-1,-i-1,1,2*i+2),3+i%2);
        add(box(i,-i-1,1,2*i+2),3+i%2);
      }
    });

  const economy=block(4,20,['First center','Second center','Light frame','Dark frame','Corners'],
    'de644e f6bb4d fff1d2 204567 469b99 233245',(add,i)=>{
      const alt=+(i===1||i===2);
      add(box(-1,-1,2),alt);
      quarters(add,(put,k)=>{
        put([[-1,-1],[0,-2],[1,-1]],2+alt);
        put([[-2,-2],[0,-2],[-2,0]],k%2===alt?4:3-alt);
      });
    },true);

  const ladder=block(6,23,['Chain','Chain centers','First triangle','Second triangle','Background'],
    '243850 38797e b5443e ed9564 fff3d9 343345',add=>{
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const x=2*i-3,y=2*j-3;
        if((i+j)%2){
          const g=i>j?2:3;
          add([[x,y],[x+2,y],[x+2,y+2]],i>j?g:4);
          add([[x,y],[x,y+2],[x+2,y+2]],i>j?4:g);
        }else{
          for(let k=0;k<4;k++)
            add(box(x+k%2,y+(k>>1),1),k===0||k===3?+(i===1):4);
        }
      }
    });

  const pineapple=block(10.5,33,['Hearth','Pale logs','Gold logs','Green logs','Dark logs'],
    'ae3e36 fff0d6 eeb855 36827a 19435a 41313c',add=>{
      add(box(-1.5,-1.5,3),0);
      // Alternate a square cut at distance a and a diagonal cut at x+y=b.
      quarters(add,put=>{
        let a=1.5,b=3;
        for(let r=0;r<5;r++){
          const u=a+.75,v=b+1.05;
          put([[a,a-b],[u,u-b],[u,b-u],[a,b-a]],1+r%2);
          const corner=[[u,b-u],[u,v-u],[v-u,u],[b-u,u]];
          put(corner,3+r%2);
          a=u;b=v;
        }
        put([[a,b-a],[a,a],[b-a,a]],0);
      });
    });

  const spools=block(6,26,['Thread','Second thread','Third thread','Wood','Background'],
    'c64357 428b93 eea338 703f3c fff1d8 442c39',(add,i)=>{
      const put=turn(add,+(i===1||i===2));
      for(let k=0;k<2;k++){
        const side=turn(put,k*2);
        side([[-3,-3],[3,-3],[1.5,-1.5],[-1.5,-1.5]],3);
        side([[-3,-3],[-1.5,-1.5],[-1.5,1.5],[-3,3]],4);
      }
      for(let y=0;y<4;y++)put(box(-1.5,-1.5+y*.75,3,.75),[0,1,1,2][i]);
    },true,.75);

  const school=block(10,36,['Brick','Paint','Roof','Windows','Sky'],
    'c4513b 438583 293e57 ffc76a fff1d5 43303b',(add,i)=>{
      const wall=+(i===1||i===2);
      add(box(-5,-5,6,1),4);
      add(box(1,-5,1),wall);
      add(box(2,-5,3,1),4);
      add([[-5,-4],[-2,-4],[-4,-1],[-5,-1]],4);
      add([[-4,-1],[-2,-4],[0,-1]],wall);
      add([[-2,-4],[2,-4],[4,-1],[0,-1]],2);
      add([[2,-4],[5,-4],[5,-1],[4,-1]],4);
      add(box(-5,-1,1,5),4);
      add(box(4,-1,1,5),4);
      add(box(-4,-1,8,1),wall);
      add(box(-4,0,1,4),wall);
      add(box(-3,0,2,4),2);
      for(const x of [-1,1.5]){
        add(box(x,0,1,4),wall);
        add(box(x+1,0,1.5,2),3);
        add(box(x+1,2,1.5,2),wall);
      }
      add(box(-5,4,10,1),4);
    },true);

  const boats=block(8,31,['Sky','Canvas','Second sail','Hull','Water'],
    'a7d9e3 fff8df ec634c 203b5c 37849b 2b4053',(add,i)=>{
      const red=+(i===1||i===2);
      add(box(-4,-4,8,.75),0);
      add([[-4,-3.25],[0,-3.25],[-3,1],[-4,1]],0);
      add([[-3,1],[0,-3.25],[0,1]],1+red);
      add([[0,-3.25],[4,-3.25],[4,1],[3,1],[0,-2.25]],0);
      add([[0,-2.25],[3,1],[0,1]],2-red);
      add([[-4,1],[-3.5,1],[-2,2.5],[-4,2.5]],0);
      add([[4,1],[4,2.5],[2,2.5],[3.5,1]],0);
      add([[-3.5,1],[3.5,1],[2,2.5],[-2,2.5]],3);
      for(let x=-4;x<4;x+=2){
        add([[x,2.5],[x+2,2.5],[x+1,3.25]],0);
        add([[x,2.5],[x+1,3.25],[x+2,2.5],[x+2,4],[x,4]],4);
      }
    },true);

  const tulips=block(8,32,['Outer petals','Inner petal','Golden petals','Leaves','Background'],
    'd93e56 f69980 efab31 2f7463 fff0d8 45313f',(add,i)=>{
      const petal=i===1||i===2?2:0;
      add(box(-4,-4,8,.5),4);
      add([[-1.5,-2],[0,-3.5],[1.5,-2],[0,-.5]],1);
      add(box(-.25,.5,.5,3.5),3);
      for(const sign of [-1,1]){
        const put=(p,g)=>add(p.map(([x,y])=>[sign*x,y]),g);
        put([[0,-3.5],[3,-3.5],[1.5,-2]],4);
        put([[0,-.5],[3,-3.5],[3,-1],[1.5,.5],[0,.5]],petal);
        put([[3,-3.5],[4,-3.5],[4,.5],[1.5,.5],[3,-1]],4);
        put([[.25,.5],[4,.5],[4,1],[3,1],[.25,3.25]],4);
        put([[.25,3.25],[3,1],[4,1],[1.25,3.25]],3);
        put([[.25,3.25],[1.25,3.25],[4,1],[4,4],[.25,4]],4);
      }
    },true);

  const dishes=block(2,12,['Dark triangles','Light triangles','Coral','Blue','Gold'],
    '233956 fff3cc d65546 4e9b9b efab42 283049',(add,i)=>{
      quarters(add,(put,k)=>{
        put([[-1,-1],[0,-1],[0,0]],(k+i)%2);
        put([[-1,-1],[0,0],[-1,0]],[2,3,3,4][i]);
      });
    },true);

  const vane=block(12,40,['Center','Arrows','Corner blocks','Wings','Background'],
    'ca4939 e8ad47 285880 6cb1ad fff3d5 25344c',add=>{
      add(box(-2,-2,4),0);
      quarters(add,put=>{
        put([[-2,-6],[0,-6],[-2,-4]],4);
        put([[0,-6],[2,-6],[2,-4]],4);
        put([[0,-6],[2,-4],[2,-2],[-2,-2],[-2,-4]],1);
        put(box(-6,-6,2),4);
        put(box(-4,-4,2),2);
        put([[-4,-6],[-2,-6],[-2,-4]],3);
        put([[-4,-6],[-2,-4],[-4,-4]],4);
        put([[-6,-4],[-4,-2],[-6,-2]],3);
        put([[-6,-4],[-4,-4],[-4,-2]],4);
      });
    });

  const ribbon=block(8,27,['First ribbon','First fold','Second ribbon','Second fold','Background'],
    '278a96 184366 e66c59 9c2e51 fff1ce 342836',add=>{
      quarters(add,(put,k)=>{
        const g=k%2*2;
        put([[-4,-4],[-2,-4],[-2,-2]],4);
        put([[4,-4],[2,-2],[2,-4]],4);
        put([[-2,-4],[2,-4],[0,-2]],4);
        put([[-2,-4],[0,-2],[0,0],[-2,-2]],g);
        put([[2,-4],[2,-2],[0,0],[0,-2]],3-g);
      });
    },false,1);

  const feather=block(10,29,['Center','Light rays','Dark rays','Feathers','Background'],
    'f3b34e 509c9b 243b64 b74247 fff4d9 333347',add=>{
      const point=(n,r)=>[r*Math.cos(n*Math.PI/8),r*Math.sin(n*Math.PI/8)];
      const blend=([a,b],[x,y],t)=>[a+(x-a)*t,b+(y-b)*t];
      const core=[];
      for(let k=0;k<8;k++){
        const a=2*k,tip=point(a+1,5*Math.cos(Math.PI/8)),base=point(a+1,1.18);
        core.push(base,point(a+2,2.1));
        for(const n of [a,a+2]){
          const valley=point(n,2.1),edge=point(n,5);
          add([base,tip,valley],n===a?1:2);
          // A sawtooth border follows both sides of each ray.
          const ridge=blend(valley,edge,.53);
          for(let i=0;i<4;i++){
            const p=blend(valley,tip,i/4),q=blend(ridge,tip,i/4);
            const u=blend(valley,tip,(i+1)/4),v=blend(ridge,tip,(i+1)/4);
            add([p,q,u],3);
            if(i<3)add([q,v,u],4);
          }
          add([ridge,edge,tip],4);
        }
      }
      add(core,0);
      quarters(add,put=>{
        const c=5*Math.SQRT1_2;
        put([[0,-5],[c,-c],[5,-5]],4);
        put([[0,-5],[-5,-5],[-c,-c]],4);
      });
    });
  const pines=block(8,32,['Spruce','Fir','Pine','Trunks','Snow'],
    '12585a 57978a 233d51 a65b38 fff2d8 213447',(add,i)=>{
      const colors=i===1||i===2?[1,0,1]:[0,2,0];
      add(box(-4,-4,8,.5),4);
      for(let j=0;j<3;j++){
        const y=-3.5+2*j,a=j*.7,b=1.9+j*.8;
        add(j?[[-a,y],[a,y],[b,y+2],[-b,y+2]]:[[0,y],[b,y+2],[-b,y+2]],colors[j]);
        add([[-4,y],[-a,y],[-b,y+2],[-4,y+2]],4);
        add([[a,y],[4,y],[4,y+2],[b,y+2]],4);
      }
      add(box(-.5,2.5,1,1),3);
      add(box(-4,2.5,3.5,1),4);
      add(box(.5,2.5,3.5,1),4);
      add(box(-4,3.5,8,.5),4);
    },true);

  const berries=block(8,30,['Ruby','Coral','Pink','Leaves','Background'],
    'bc2843 e94649 f78879 2c7657 fff2dd 5c2636',(add,i)=>{
      add(box(-4,-4,3.6,1),4);
      add(box(-.4,-4,.8,1),3);
      add(box(.4,-4,3.6,1),4);
      for(let side of [-1,1]){
        const put=(pts,g)=>add(pts.map(([x,y])=>[side*x,y]),g);
        put([[0,-3],[2,-3],[1,-2]],3);
        put([[0,-3],[1,-2],[0,-2]],3);
        put([[2,-3],[4,-3],[4,-2],[1,-2]],4);
        put(box(3,-2,1,6),4);
      }
      const shades=[1,0,1,2,0,1,0];
      for(let j=0;j<6;j++)for(let k=0;k<6;k++){
        const x=k-3,y=j-2,edge=Math.min(k,5-k),cut=j===0?0:j-3;
        const color=shades[(j*2+k*3+i)%7];
        if(edge<cut)add(box(x,y,1),4);
        else if(edge===cut){
          const a=k<3?x:x+1,b=2*x+1-a,c=j?y+1:y,d=2*y+1-c;
          add([[a,c],[b,c],[a,d]],4);
          add([[b,d],[b,c],[a,d]],color);
        }else add(box(x,y,1),j===0&&(k===2||k===3)?3:color);
      }
    },true);

  const cats=block(8,32,['First cat','Second cat','Third cat','Collars','Background'],
    '243657 d77e42 628c91 bc374e fff1d4 343146',(add,i)=>{
      const fur=[0,1,2,0][i];
      const put=(pts,g)=>add(pts.map(([x,y])=>[i%2?-x:x,y]),g);
      put(box(-4,-4,8,.5),4);
      put(box(-4,-3.5,.5,7),4);
      put([[-3.5,-3.5],[-2.5,-2.5],[-3.5,-2.5]],fur);
      put([[-3.5,-3.5],[-.5,-3.5],[-1.5,-2.5],[-2.5,-2.5]],4);
      put([[-.5,-3.5],[-.5,-2.5],[-1.5,-2.5]],fur);
      put(box(-3.5,-2.5,3,2),fur);
      put(box(-3.5,-.5,3,.5),3);
      put(box(-.5,-3.5,4.5,2),4);
      put(box(-.5,-1.5,2.5,1.5),4);
      put(box(2,-1.5,1.5,.75),fur);
      put(box(2,-.75,.75,.75),4);
      put(box(3.5,-1.5,.5,5),4);
      put(box(-3.5,0,3,3.5),fur);
      put([[-.5,0],[2,2.5],[2,3.5],[-.5,3.5]],fur);
      put([[-.5,0],[2.75,0],[2.75,2.5],[2,2.5]],4);
      put(box(2.75,-.75,.75,3.25),fur);
      put(box(2,2.5,1.5,1),fur);
      put(box(-4,3.5,8,.5),4);
    },true);

  // Six pieces in each of sixteen sectors, surrounded by four mitered strips.
  const centennial=block(11,31,['Gold','Coral','Turquoise','Cobalt','Midnight'],
    'ffc45a f56a54 68c8c2 3664ad 19294d 17233a',add=>{
      function ray(i,r){
        const angle=i*Math.PI/8;
        return [r*Math.cos(angle),r*Math.sin(angle)];
      }
      function square(i,r){
        const [x,y]=ray(i,1);
        return ray(i,r/Math.max(Math.abs(x),Math.abs(y)));
      }
      for(let i=0;i<16;i++){
        const inner=ray(i+.5,1),valley=ray(i+.5,2.6);
        const a=ray(i,1.9),b=ray(i+1,1.9);
        const u=square(i,i%2?3.4:4.8),v=square(i+1,i%2?4.8:3.4);
        add([[0,0],a,inner],0);
        add([[0,0],inner,b],1);
        add([inner,a,valley,b],i%2?2:3);
        add([a,u,valley],i%2?1:2);
        add([b,v,valley],i%2?3:0);
        add([valley,u,square(i,5),square(i+1,5),v],4);
      }
      quarters(add,put=>put([[-5,-5],[-5.5,-5.5],[5.5,-5.5],[5,-5]],3));
    });
  return {steps,economy,ladder,pineapple,spools,school,boats,tulips,dishes,vane,ribbon,feather,
    pines,berries,cats,centennial};
})();
