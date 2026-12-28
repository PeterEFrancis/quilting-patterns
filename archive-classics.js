'use strict';
window.archiveClassics=(()=>{
  const box=(x,y,w=1,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const fabric406=slug=>({publisher:'Elaine Huff · fabric406',url:'https://fabric406.com/blogs/fabric406-blog/'+slug});

  // Rotate the corner and its adjacent edge together around the block center.
  function corners(add,draw){
    for(let k=0;k<4;k++){
      draw((pts,g)=>add(pts.map(([x,y])=>{
        for(let i=0;i<k;i++) [x,y]=[-y,x];
        return [x,y];
      }),g),k);
    }
  }
  function goose(put,x,y,center,sides){
    put([[x,y+1],[x+1,y],[x+2,y+1]],center);
    put([[x,y],[x+1,y],[x,y+1]],sides);
    put([[x+1,y],[x+2,y],[x+2,y+1]],sides);
  }

  const puzzle={
    source:fabric406('free-dutchmans-puzzle-quilt-block-tutorial'),
    width:4,height:4,span:16,
    labels:['Outer geese','Inner geese','Background'],
    fabric:'da5153 173d60 fff0d1 dea752 3f9995 25344a',
    build(add){
      corners(add,put=>{
        goose(put,-2,-2,0,2);
        goose(put,-2,-1,1,2);
      });
    }
  };

  const lake={
    source:{publisher:'Generations Quilt Patterns',url:'https://www.generations-quilt-patterns.com/lady-of-the-lake-quilt-block.html'},
    width:5,height:5,span:19,
    labels:['Deep water','Shallows','Dark border','Light border'],
    fabric:'196777 99d2c2 183954 fff3dc ecbb47 16384e',
    build(add){
      function pair(x,y,n,lower,upper){
        add([[x,y],[x+n,y+n],[x,y+n]],lower);
        add([[x,y],[x+n,y],[x+n,y+n]],upper);
      }
      pair(-1.5,-1.5,3,1,0);
      for(let j=0;j<5;j++)for(let i=0;i<5;i++)
        if(!i||!j||i===4||j===4)pair(i-2.5,j-2.5,1,2,3);
    }
  };

  const crown={
    source:fabric406('how-to-make-this-easy-crown-of-thorns-quilt-block'),
    width:6,height:6,span:22,
    labels:['Center','Crown','Thorns','Background'],
    fabric:'edb048 7a2546 da6050 fff0d5 386386 462339',
    build(add){
      add(box(-1,-1,2),0);
      corners(add,put=>{
        put(box(-1,-3,2,1),3);
        put(box(-1,-2,2,1),1);
        for(let x=-3;x<-1;x++)for(let y=-3;y<-1;y++){
          put([[x,y],[x+1,y],[x,y+1]],3);
          put([[x+1,y],[x+1,y+1],[x,y+1]],x===-2&&y===-2?1:2);
        }
      });
    }
  };

  const eye={
    source:fabric406('how-to-sew-the-gods-eye-quilt-block-a-free-tutorial'),
    width:8,height:8,span:27,
    labels:['Center','Inner band','Middle band','Outer band','Background'],
    fabric:'e09543 17334d 488b89 c83d44 fff2dc 343043',
    build(add){
      add([[0,-1],[1,0],[0,1],[-1,0]],0);
      corners(add,put=>{
        put([[-1,0],[-1,-1],[0,-1]],1);
        for(let i=0;i<3;i++)goose(put,-1,-4+i,3-i,4-i);
        put(box(-4,-4,2),4);
        put(box(-2,-4),4);
        put(box(-4,-2),4);
        put(box(-2,-2),1);
        put([[-2,-3],[-1,-3],[-1,-2]],3);
        put([[-2,-3],[-1,-2],[-2,-2]],4);
        put([[-3,-2],[-2,-1],[-3,-1]],3);
        put([[-3,-2],[-2,-2],[-2,-1]],4);
      });
    }
  };

  const plus={
    source:{publisher:'Scissortail Quilting',url:'https://scissortailquilting.com/wp-content/uploads/dlm_uploads/2018/08/XPlusQuiltBlockPatternV2.pdf'},
    width:5,height:5,span:20,
    labels:['Plus','Ends','First diagonal','Second diagonal','Background'],
    fabric:'fcbd54 c34a55 5f4177 287e83 fbf2de 332e42',
    build(add){
      add(box(-1.5,-.5,3,1),0);
      corners(add,(put,k)=>{
        if(k%2===0)put(box(-.5,-1.5),0);
        put(box(-.5,-2.5),1);
        put([[-2.5,-2.5],[-1.5,-2.5],[-.5,-1.5],[-.5,-.5],[-1.5,-.5],[-2.5,-1.5]],2+k%2);
        put([[-2.5,-1.5],[-1.5,-.5],[-2.5,-.5]],4);
        put([[-1.5,-2.5],[-.5,-2.5],[-.5,-1.5]],4);
      });
    }
  };

  const disappearing={
    source:{publisher:'Alanda Craft',url:'https://www.alandacraft.com/2016/03/17/quilt-block-disappearing-9-patch-block-tutorial/'},
    width:13,height:13,span:44,
    labels:['First patch','Second patch','Third patch','Small squares','Strips'],
    fabric:'397279 f4b24c e47762 243457 fbf1da 364555',
    build(add){
      // A 5-inch charm square finishes at 4½ inches, or 2 inches on a recut side.
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const x=(i-1)*6.5,y=(j-1)*6.5;
        const patch=(u,v,w,h,g)=>add(box(x+u,y+v,w,h),g);
        const u=j?0:4.5,v=i?0:4.5;
        patch(j*2,i*2,4.5,4.5,[0,1,2,0][2*j+i]);
        patch(u,v,2,2,3);
        patch(u,i*2,2,4.5,4);
        patch(j*2,v,4.5,2,4);
      }
    }
  };
  return {puzzle,lake,crown,eye,plus,disappearing};
})();
