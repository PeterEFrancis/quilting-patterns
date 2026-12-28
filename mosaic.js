'use strict';
window.mosaic=(()=>{
  const r=Math.sqrt(3),h=r/2;
  const turn=(points,a,x,y)=>points.map(([u,v])=>
    [x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)]);
  const polygon=n=>Array.from({length:n},(_,i)=>[Math.cos(i*2*Math.PI/n),Math.sin(i*2*Math.PI/n)]);
  const hex=polygon(6),d=3+r;
  const great={
    width:3*d,height:r*d,span:26,
    labels:['First medallions','Second medallions','Squares','Upper hexagons','Lower hexagons'],
    fabric:'203450 216a72 f5e7cd faaf42 d9604e 273043',
    build(add){
      const a=(2+r)/2;
      const twelve=Array.from({length:12},(_,i)=>turn([[a,-.5]],i*Math.PI/6,0,0)[0]);
      for(let i=0;i<6;i++){
        const x=i*d/2,y=i%2*d*h;
        add(turn(twelve,0,x,y),i%3?0:1);
        for(let k=0;k<3;k++)add(turn([[a,-.5],[a+1,-.5],[a+1,.5],[a,.5]],k*Math.PI/3,x,y),2);
        add(turn(hex,0,x+d/2,y-d*r/6),3);
        add(turn(hex,0,x+d/2,y+d*r/6),4);
      }
    }
  };

  // Join the face centers of a triangle-square-hexagon-square tiling.
  const gap=1+r;
  const kites={
    width:3*r*gap,height:gap,span:17,
    labels:['First blades','Second blades','Third blades','Light tips','Warm tips'],
    fabric:'4b295e 982f59 db5648 ffe3ae f8a943 4b2741',
    build(add){
      const a=gap/4,kite=[[0,0],[a*r,-a],[1+r/3,0],[a*r,a]];
      for(let i=0;i<6;i++)for(let j=0;j<6;j++)
        add(turn(kite,j*Math.PI/3,i*gap*h,i%2*gap/2),j%2?3+(i+j)%2:i%3);
    }
  };

  // The seven residue classes put one hexagon at every seventh lattice site.
  const snubhex={
    width:7,height:7*r,span:15,
    labels:['Hexagons','First points','Second points','Third points','Gaps'],
    fabric:'fff2d1 17877f 66c5a2 f2ba4e 173c53 143749',
    build(add){
      for(let j=0;j<14;j++)for(let i=-Math.floor(j/2);i<7-Math.floor(j/2);i++){
        const x=i+j/2,y=j*h,t=(i+3*j+7)%7;
        if(!t)add(turn(hex,0,x,y),0);
        for(const sign of [1,-1]){
          const group=[0,4,1,2,0,3,0][(7+sign*t)%7];
          if(group)add([[x,y],[x+sign,y],[x+sign*.5,y+sign*h]],group);
        }
      }
    }
  };

  const halves={
    width:9,height:3*r,span:13,
    labels:['Coral halves','Dark halves','Gold halves','Light halves','Green halves'],
    fabric:'d54c36 293f5a f2ad42 fff4dd 39897e 392a33',
    build(add){
      // Three cut directions meet at the same vertices to form six-part fans.
      for(let i=0;i<6;i++)for(let j=0;j<3;j++){
        const k=(i+Math.floor(i/2)-j+3)%3;
        for(const n of [k,k+3])
          add(turn(hex.slice(0,4),n*Math.PI/3,1.5*i,(j+i%2/2)*r),[0,1,2,3,4,1][n]);
      }
    }
  };

  const meander={
    width:16,height:16,span:33,
    labels:['First keys','Second keys','Third keys','Fourth keys'],
    fabric:'163e60 f9e8b8 b14437 f5a842 362e35 273443',
    build(add){
      // Two opposing hooks interlock without cutting a strip across a bend.
      for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++){
        const angle=(i+j+2*k)*Math.PI/2;
        for(const [x,y,w,h] of [[0,0,1,8],[1,0,6,1],[6,1,1,6],[2,6,4,1],[2,2,1,4],[3,2,2,1],[4,3,1,2]]){
          const pts=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([u,v])=>[u-4,v-4]);
          add(turn(pts,angle,8*i,8*j),k?1+2*i:2*j);
        }
      }
    }
  };

  const dovetail={
    width:4,height:4,span:8.8,
    labels:['First tiles','Second tiles','Third tiles','Fourth tiles','Accent tiles'],
    fabric:'173d50 498591 f4da9b d65640 98c6af 1a3645',
    build(add){
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        const tile=[];
        for(let k=0;k<4;k++){
          const depth=(k<2?1:-1)*((k%2?j:i)%2?1:-1)*.16;
          tile.push(...turn([[-.5,-.5],[-.12,-.5],[-.21,-.5-depth],[.21,-.5-depth],[.12,-.5]],k*Math.PI/2,i,j));
        }
        add(tile,[[0,1,2,3],[1,4,3,0],[2,3,0,1],[3,0,1,4]][i][j]);
      }
    }
  };
  const asanoha={
    width:3,height:3*r,span:11,
    labels:['Ground','First leaves','First highlights','Second leaves','Second highlights'],
    fabric:'102b46 31879b aae0da c96738 ffc768 152b44',
    build(add){
      // Divide each equilateral triangle at its centroid.
      for(let i=0;i<2;i++)for(let j=0;j<3;j++)for(let k=0;k<6;k++){
        const leaf=(pts,g)=>add(turn(pts,k*Math.PI/3,1.5*i,r*(j+i/2)),g);
        const center=[.5,h/3],a=[1,0],b=[.5,h],g=(j-i+3)%3?1:3;
        leaf([a,b,center],0);
        leaf([[0,0],a,center],g);
        leaf([[0,0],center,b],g+1);
      }
    }
  };

  const lanterns={
    width:6,height:6.4,span:14,
    labels:['First lanterns','Second lanterns','Third lanterns','Caps','Bases'],
    fabric:'23546e 429a93 cb5340 ffc467 fff1ce 193b4a',
    build(add){
      // Opposite shoulders complete the neighboring lantern's narrow neck.
      const side=[[.19,-1.4],[.13,-1.15],[.27,-.94],[.73,-.66],[.87,-.45],[.81,-.2],[1,0]];
      const right=side.concat(side.slice(0,-1).reverse().map(([x,y])=>[x,-y]));
      const body=right.concat(right.map(([x,y])=>[-x,-y]));
      for(let i=0;i<3;i++)for(let j=0;j<4;j++){
        const x=2*i+j%2,y=1.6*j;
        add(turn(body,0,x,y),(i+Math.floor(j/2))%3);
        for(const sign of [-1,1])
          add([[x-.19,y+sign*1.4],[x+.19,y+sign*1.4],[x,y+sign*1.6]],sign<0?3:4);
      }
    }
  };

  const butterflies={
    width:4,height:4,span:9,
    labels:['Upper wings','Lower wings','Wing tips','Bodies','Background'],
    fabric:'d14e51 e99d37 603961 312443 fce9c7 3d2842',
    build(add){
      for(let i=0;i<2;i++)for(let j=0;j<2;j++){
        const upper=i^j,head=[0,-.62],a=[.08,-.47],b=[.08,.08],tail=[0,.72];
        const c=[.7,-1],d=[1,-.32],e=[.56,.08],f=[.82,.36],g=[.82,.77],k=[.52,.92];
        const wing=(pts,color,sign=1)=>add(pts.map(([x,y])=>[2*i+sign*x,2*j+y]),color);
        wing([head,a,b,tail,[-.08,.08],[-.08,-.47]],3);
        for(const sign of [-1,1]){
          wing([a,c,d,e,b],upper,sign);
          wing([b,e,f,k,tail],1-upper,sign);
          wing([c,[1,-1],d],2,sign);
          wing([f,g,k],2,sign);
          wing([[0,-1],c,a,head],4,sign);
          wing([d,[1,1],g,f,e],4,sign);
          wing([tail,k,g,[1,1],[0,1]],4,sign);
        }
      }
    }
  };
  return {great,kites,snubhex,halves,meander,dovetail,asanoha,lanterns,butterflies};
})();
