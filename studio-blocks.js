'use strict';
window.studioBlocks=(()=>{
  const patterns={};
  const box=(x,y,w=1,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const gen=slug=>({publisher:'Generations Quilt Patterns',url:'https://www.generations-quilt-patterns.com/'+slug+'.html'});
  const fabric=slug=>({publisher:'fabric406',url:'https://fabric406.com/blogs/fabric406-blog/'+slug});
  function block(slug,size,across,labels,fabric,draw,source,n=1){
    patterns[slug]={width:size*n,height:size*n,span:size*across,labels:labels.split('|'),fabric,source,
      build(add){
        for(let j=0;j<n;j++)for(let i=0;i<n;i++){
          const put=(pts,g)=>add(pts.map(([x,y])=>[x+(i-.5)*size,y+(j-.5)*size]),g);
          draw(put,i,j);
        }
      }
    };
  }
  function turn(put,size,k){
    return (pts,g)=>put(pts.map(([x,y])=>{
      for(let i=0;i<k;i++)[x,y]=[size-y,x];
      return [x,y];
    }),g);
  }
  function quarters(put,size,draw){
    for(let k=0;k<4;k++)draw(turn(put,size,k),k);
  }
  function half(put,x,y,size,corner,a,b){
    const p=box(x,y,size),u=p[(corner+1)%4],v=p[(corner+3)%4];
    put([u,p[corner],v],a);
    put([u,v,p[(corner+2)%4]],b);
  }
  function four(put,x,y,a,b,c){
    put(box(x,y),a);put(box(x+1,y+1),b);
    put(box(x+1,y),c);put(box(x,y+1),c);
  }

  block('double-four-patch',4,5.4,'First squares|Second squares|Background',
    '194f5c 71ae9a fff0d2 cf6455 e9b549 273e44',put=>{
      four(put,0,0,0,1,2);four(put,2,2,0,1,2);
      put(box(2,0,2),1);put(box(0,2,2),0);
    },fabric('fast-fun-easy-double-four-patch-quilt-block-tutorial'));

  block('double-irish-chain',5,5.3,'Center chain|Outer chains|Ground',
    '902b44 ea835f fff1d6 63889b 49415c 422b3c',(put,i,j)=>{
      if(i===j){
        for(let y=0;y<5;y++)for(let x=0;x<5;x++){
          const u=Math.abs(x-2),v=Math.abs(y-2);
          put(box(x,y),u===v?0:u+v===2?2:1);
        }
      }else{
        put(box(1,1,3),2);
        quarters(put,5,p=>{p(box(0,0),1);p(box(1,0,3,1),2)});
      }
    },fabric('how-to-piece-the-two-easy-blocks-used-in-making-a-scrappy-double-irish-chain-quilt-a-free-tutorial'),2);

  block('roman-square',9,3.9,'Horizontal strips|Vertical strips|Light strips|Center',
    '25547b 408883 f5edcf f3b444 882845 28374b',put=>{
      put(box(3,3,3),3);
      for(let y=0;y<3;y++)for(let x=0;x<3;x++){
        if(x===1&&y===1)continue;
        const v=(x+y)%2;
        for(let k=0;k<3;k++)put(v?box(3*x+k,3*y,1,3):box(3*x,3*y+k,3,1),k===1?2:v);
      }
    },fabric('how-to-sew-a-beggars-block-or-roman-square-quilt-block-a-free-tutorial'));

  block('shoofly',3,5,'Corners|Alternate corners|Center|Background',
    '305984 b83946 f3b341 fff2dd 72ae9f 343243',(put,i,j)=>{
      put(box(1,1),2);
      quarters(put,3,p=>{
        half(p,0,0,1,0,i^j,3);
        p(box(1,0),3);
      });
    },gen('shoofly-quilt-block'),2);

  block('buckeye-beauty',4,5,'Triangles|Corner checks|Inner checks|Ground',
    '42557a c24d39 30958c fef2da eeb15c 302d42',put=>{
      four(put,0,0,1,2,3);four(put,2,2,2,1,3);
      half(put,2,0,2,1,0,3);half(put,0,2,2,3,0,3);
    },gen('buckeye-beauty-quilt-block'));

  block('hourglass',2,7.5,'Top and bottom|Sides|Second hourglass|Second sides',
    '2c395b fef0cd 519899 e97750 e5a84d 392f41',(put,i,j)=>{
      quarters(put,2,(p,k)=>p([[0,0],[2,0],[1,1]],2*(i^j)+k%2));
    },gen('hourglass-quilt-block'),2);

  block('domino',5,4.4,'Tips|Center cross|Corners|Inner squares|Ground',
    '133e59 3c807b eca935 80bcc1 fff5df 244054',put=>{
      put(box(2,2),4);
      quarters(put,5,p=>{
        p(box(0,0),2);p(box(1,1),3);p(box(2,1),1);
        p([[1,0],[2,0],[1,1]],0);p([[3,0],[4,0],[4,1]],0);
        p([[1,1],[2,0],[3,0],[4,1]],4);
      });
    },fabric('how-to-make-the-traditional-domino-quilt-block'));

  block('snowball',3,6.7,'First snowball|Second snowball|Third snowball|Fourth snowball|Corners',
    'f9c465 ee8063 75b7a8 fff1c9 223452 2c3347',(put,i,j)=>{
      put([[1,0],[2,0],[3,1],[3,2],[2,3],[1,3],[0,2],[0,1]],i+2*j);
      quarters(put,3,p=>p([[0,0],[1,0],[0,1]],4));
    },fabric('how-to-sew-a-basic-snowball-block'),2);

  block('indian-hatchet',4,6.3,'First sash|Second sash|Inner corners|Outer corners',
    'b64340 efac41 fff3dd 253f57 729989 3a2a35',(put,i,j)=>{
      const p=turn(put,4,i+2*j);
      p([[0,0],[3,0],[0,3]],2);
      p([[1,4],[4,1],[4,4]],3);
      p([[3,0],[4,0],[4,1],[1,4],[0,4],[0,3]],i^j);
    },gen('indian-hatchet-quilt-block'),2);

  block('double-pinwheel',4,4.6,'Long blades|Short blades|Background',
    '006e76 ef7159 fff3ca eab849 39446b 24394c',put=>{
      quarters(put,4,p=>{
        p([[0,0],[2,0],[2,2]],0);
        p([[0,0],[1,1],[0,2]],1);
        p([[0,2],[1,1],[2,2]],2);
      });
    },gen('double-pinwheel-quilt-block'));

  // A flock is a triangular lattice of small triangles opposite one large one.
  function flock(put,n,large,small,light){
    put([[n,0],[n,n],[0,n]],large);
    for(let y=0;y<n;y++)for(let x=0;x<n-y;x++){
      put([[x,y],[x+1,y],[x,y+1]],small);
      if(x+y<n-1)put([[x+1,y],[x+1,y+1],[x,y+1]],light);
    }
  }
  block('flock-of-geese',3,6,'Geese|Second flock|Sky',
    '254268 58a7a3 fff4d3 e9ad56 e97650 2d3741',(put,i,j)=>{
      flock(turn(put,3,2*j),3,2,i^j,2);
    },gen('flock-of-geese-quilt-block'),2);
  block('birds-in-the-air',2,6,'Large wings|Small wings|Sky|Alternate wings',
    '902950 ecb45b fff2d8 e36550 5d9e95 432644',(put,i,j)=>{
      flock(turn(put,2,[[0,1],[3,2]][j][i]),2,i===j?0:3,2,1);
    },fabric('birds-in-the-air-quilt-block-pattern'),2);

  block('delectable-mountains',8,3.6,'First peak|Second peak|Sky|Lowlands',
    '21465b 387c76 f8ecd0 e89550 a7433a 253743',(put,i,j)=>{
      // Reverse the four strips in each half-square unit, then mirror the peak.
      for(let k=0;k<4;k++)for(const sign of [-1,1]){
        const p=(pts,g)=>put(pts.map(([x,y])=>[4+sign*x,j?8-y:y]),g);
        const y=2*k;
        p(k===3?[[k,8],[k+1,y],[k+1,8]]:[[k,y+2],[k+1,y],[k+1,8],[k,8]],j?3:i);
        p(k?[[k,0],[k+1,0],[k+1,y],[k,y+2]]:[[0,0],[1,0],[0,2]],2);
      }
    },null,2);

  block('chinese-coins',24,1.55,'Indigo coins|Teal coins|Gold coins|Coral coins|Sashing',
    '2b3e67 378c96 f0b657 d3594d fff1d5 26324a',put=>{
      for(let i=0;i<3;i++){
        const order=[0,1,2,0,3,2,1,3,1,0,2,3];
        for(let j=0;j<12;j++)put(box(8*i,2*j,6,2),order[(j+5*i)%12]);
        put(box(8*i+6,0,2,24),4);
      }
    },{publisher:'Baltimore Quilters',url:'https://www.baltimorequilters.com/wp/wp-content/uploads/Chinese-Coin-Quilt-Pattern-1-48-x-60.pdf'});

  block('windowpane-plaid',12,3.4,'Field|Wide bands|Narrow bands|Crossings|Pinstripes',
    'f6e9c9 87a89c de6544 243952 e6af4f 464237',put=>{
      const widths=[2,2,1,2,2,1,2],lines=[0,1,2,0,1,4,0];
      let y=0;
      lines.forEach((a,j)=>{
        let x=0;
        lines.forEach((b,i)=>{
          put(box(x,y,widths[i],widths[j]),a&&b?3:a||b);
          x+=widths[i];
        });
        y+=widths[j];
      });
    });

  block('bento-box',8,3.7,'First center|Opposite center|First frame|Opposite frame|Outer frame',
    'c35141 2d365f f9edc9 64a5a1 edaf47 393143',put=>{
      quarters(put,8,(p,k)=>{
        p(box(2,2,2),k%2);
        p(box(1,1,3,1),2+k%2);p(box(1,2,1,2),2+k%2);
        p(box(0,0,4,1),k%2?4:0);p(box(0,1,1,3),k%2?4:0);
      });
    });

  block('running-bond',12,2.4,'Brick|Clay|Ochre|Slate|Linen',
    'b65144 e08854 f6c569 31545f f8e6bf 552d31',put=>{
      const rows=[[3,2,4,0],[1,4,3,1],[2,0,1,4],[4,3,2,0],[0,1,4,3],[3,4,0,2]];
      rows.forEach((row,j)=>row.forEach((g,i)=>put(box(i*3+j%2*1.5,2*j,3,2),g)));
    });

  block('plus-signs',5,4.1,'First cross|Second cross|Third cross|Fourth cross|Fifth cross',
    '295172 e7754b 72aca7 fff0d4 d49945 293947',put=>{
      for(let i=0;i<5;i++){
        const x=2*i%5;
        put(box(x-1,i,3,1),i);
        put(box(x,i-1),i);put(box(x,i+1),i);
      }
    });

  block('prairie-lattice',10,4.5,'Slats|Knots|Lattice|First panel|Second panel',
    '21556e b44335 e0a341 fff1d6 91c1b5 303749',(put,i,j)=>{
      put([[0,1.5],[1.5,0],[3,1.5],[1.5,3]],1);
      quarters(put,3,p=>p([[0,0],[1.5,0],[0,1.5]],3));
      put(box(3,3,7),3+(i^j));
      for(const flip of [false,true]){
        const p=(pts,g)=>put(flip?pts.map(([x,y])=>[y,x]):pts,g);
        p(box(3,0,7,1),0);p(box(3,1,7,1),2);p(box(3,2,7,1),0);
      }
    },null,2);

  block('zigzag-steps',12,2.3,'Navy band|Teal band|Aqua band|Pale band|Gold band',
    '1a3656 327578 80bfae fdf2cc e7a940 384148',put=>{
      const colors=[0,1,2,3,4,3];
      for(let i=0;i<12;i++)for(let j=0;j<6;j++){
        const step=i<6?i:11-i;
        put(box(i,2*j+step,1,2),colors[j]);
      }
    });

  function star(put,x,y,w,points,field){
    const a=w/4;
    quarters((pts,g)=>put(pts.map(([u,v])=>[x+u,y+v]),g),w,p=>{
      p(box(0,0,a),field);
      p([[a,0],[3*a,0],[2*a,a]],field);
      p([[a,0],[2*a,a],[a,a]],points);
      p([[3*a,0],[3*a,a],[2*a,a]],points);
    });
  }
  block('rising-star',8,3.6,'Outer star|Inner star|Sky',
    '30568f f9b741 fdf2dc 994540 3c8d8c 283752',put=>{
      star(put,0,0,8,0,2);star(put,2,2,4,1,0);put(box(3,3,2),1);
    },{publisher:'Quiltspiration',url:'https://myquiltspiration.com/blocks/rising-star'});

  block('nordic-snowflake',17,3,'Snow|Branch tips|Ground|Border',
    'fdf3db 99cfe5 163c63 9d3645 e7a849 253448',put=>{
      // Reflect one octant to place matching branches on all eight rays.
      for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){
        const a=Math.max(Math.abs(x),Math.abs(y)),b=Math.min(Math.abs(x),Math.abs(y));
        const arms=[[0],[0,1],[0,2],[0,1,2,3],[0,1,4],[0,2,4,5],[0,1,6],[0],[]];
        const g=arms[a].includes(b)?+(a>=5):a===8&&(b===4||b===8)?3:2;
        put(box(x+8.5,y+8.5),g);
      }
    });

  block('evening-bloom',8,3.4,'Petals|Petal folds|Leaves|Pollen|Ground',
    'e06867 a33154 22817e f2b847 fff1d1 542e3b',put=>{
      put([[3,4],[4,3],[5,4],[4,5]],3);
      quarters(put,8,p=>{
        p([[0,0],[2,0],[0,2]],4);
        p([[0,2],[2,0],[2,2]],2);
        p([[2,0],[4,0],[3,1]],4);
        p([[4,0],[4,3],[3,1]],1);
        p([[3,1],[4,3],[2,2]],0);
        p([[2,0],[3,1],[2,2]],1);
        p([[2,2],[4,3],[3,4]],0);
        p([[0,2],[0,4],[1,3]],4);
        p([[0,4],[3,4],[1,3]],0);
        p([[1,3],[3,4],[2,2]],1);
        p([[0,2],[1,3],[2,2]],0);
      });
    });

  block('starlight-chain',8,5,'Star points|Star centers|Crossing chains|First links|Ground',
    'b9374a f6af47 267777 1e3e63 fff0d7 2f3445',(put,i,j)=>{
      if(i===j){
        star(put,0,0,8,0,4);
        put(box(2,2,4),1);
      }else{
        for(let y=0;y<4;y++)for(let x=0;x<4;x++){
          const chain=x===y||x+y===3;
          put(box(2*x,2*y,2),chain?(x%3?2:3):4);
        }
      }
    },null,2);

  block('wonky-star',6,4,'First star|Second star|Third star|Centers|Sky',
    'ed9751 e55f55 65bfae fff0b9 283852 273147',(put,i,j)=>{
      put(box(2,2,2),3);
      quarters(put,6,(p,k)=>{
        const a=(k+i+2*j)%4;
        const l=[2,[.2,.6,.1,.4][a]],r=[4,[.7,.3,.9,.1][a]],m=[[2.4,2.8,3.5,3.1][a],2];
        p(box(0,0,2),4);
        p([[2,0],[4,0],r,m,l],4);
        p([l,m,[2,2]],(i+j)%3);
        p([m,r,[4,2]],(i+j+1)%3);
      });
    },null,2);

  block('folded-star',10,3.1,'Bright folds|Shadow folds|Inner folds|Center|Ground',
    'f39e38 c74945 9c3250 fff2b8 222e50 332841',put=>{
      const at=(r,i)=>[5+r*Math.cos(i*Math.PI/4),5+r*Math.sin(i*Math.PI/4)];
      const points=Array.from({length:8},(_,i)=>at(1,i));
      put(points,3);
      for(let k=0;k<8;k++){
        const side=i=>at(i%2?5*Math.SQRT2:5,i);
        for(let n=0;n<3;n++){
          const r=1+n*.87,tip=at(r+1.37,k+.5);
          const a=at(r,k),b=at(r,k+1);
          const inner=n?at(r+.5,k+.5):[(a[0]+b[0])/2,(a[1]+b[1])/2];
          if(n){
            put([at(r-.87,k),a,inner],n===1?0:1);
            put([at(r-.87,k+1),b,inner],n===1?2:0);
          }
          put([a,tip,inner],n===0?2:n===1?1:0);
          put([inner,tip,b],n===0?1:n===1?0:2);
        }
        put([at(2.74,k),at(4.11,k+.5),at(2.74,k+1),side(k+1),side(k)],4);
      }
    });

  block('festival-pennants',12,1.8,'First flags|Second flags|Third flags|Cord|Sky',
    'c83e4e e9a32d 328a93 2c3a53 fff0cb 3a3452',put=>{
      for(let j=0;j<3;j++){
        const y=j*4;
        put(box(0,y,12,.28),3);
        put(box(0,y+3.5,12,.5),4);
        for(let k=0;k<4;k++){
          const x=k*3;
          put([[x,y+.28],[x+3,y+.28],[x+1.5,y+3.5]],(k+2*j)%3);
          put([[x,y+.28],[x+1.5,y+3.5],[x,y+3.5]],4);
          put([[x+3,y+.28],[x+3,y+3.5],[x+1.5,y+3.5]],4);
        }
      }
    });

  block('crossed-canoes',8,3.6,'First hulls|Second hulls|Light ends|Dark ends|Ground',
    '0f737b e27653 ffd16e 213b5b fff1d2 21374a',put=>{
      quarters(put,8,(p,k)=>{
        const a=[1.5,2.5],b=[2.5,1.5];
        p([[0,0],b,[4,4],a],k%2);
        p([[0,0],[4,0],b],4);
        p([[0,0],a,[0,4]],4);
        p([b,[4,0],[4,4]],2);
        p([a,[4,4],[0,4]],3);
      });
    });

  block('desert-diamonds',12,2.35,'Daylight|Shade|Sand|Sky|Points',
    'e78b46 932f45 f9cc8b 235064 52a8a2 3e3547',put=>{
      for(let i=0;i<3;i++){
        const x=4*i,y=3*(i%2);
        for(let j=0;j<2;j++){
          const center=[x+2,y+6*j+3];
          const diamond=[[0,-3],[2,0],[0,3],[-2,0]];
          const at=([a,b],r=1)=>[center[0]+a*r,center[1]+b*r];
          for(let k=0;k<4;k++){
            const a=diamond[k],b=diamond[(k+1)%4];
            put([center,at(a,.5),at(b,.5)],(i+j)%2?4:2);
            put([at(a,.5),at(b,.5),at(b),at(a)],k<2?0:1);
            put([at(a),at(b),at([a[0]+b[0],a[1]+b[1]])],3);
          }
        }
      }
    });

  block('turning-tiles',10,3.5,'Dark frames|Bright frames|Inner frames|Windows|Ground',
    '302849 e8724f f6bf57 247e86 fff1db 382f43',put=>{
      put(box(4,4,2),3);
      quarters(put,10,(p,k)=>{
        p(box(0,0,8,2),k%2);
        p(box(2,2,5,1),4);
        p(box(3,3,3,1),2);
      });
    });

  block('maltese-cross',8,3.8,'Left facets|Right facets|Alternate facets|Highlights|Ground',
    'ae3350 e4745b 255f77 63a89e fff2d5 382f43',(put,i,j)=>{
      quarters(put,8,p=>{
        p([[0,0],[2,0],[4,4]],4);
        p([[2,0],[4,1.5],[4,4]],2*(i^j));
        p([[6,0],[4,1.5],[4,4]],2*(i^j)+1);
        p([[2,0],[6,0],[4,1.5]],4);
        p([[6,0],[8,0],[4,4]],4);
      });
    },null,2);

  block('stained-glass',8,3.7,'Ruby|Sapphire|Amber|Jade|Leading',
    'c04056 416db2 f5b04b 259890 21243a 1d2331',put=>{
      const points=[[0,0],[5,0],[8,0],[8,3],[8,8],[5,8],[0,8],[0,3]];
      const center=[3.2,4.9];
      for(let k=0;k<8;k++){
        const tri=[center,points[k],points[(k+1)%8]];
        const glass=tri.map(([x,y],i)=>{
          const [u,v]=tri[(i+1)%3],[a,b]=tri[(i+2)%3];
          return [.84*x+.08*(u+a),.84*y+.08*(v+b)];
        });
        put(glass,[0,2,1,3,0,1,2,3][k]);
        for(let i=0;i<3;i++){
          const j=(i+1)%3;
          put([tri[i],tri[j],glass[j],glass[i]],4);
        }
      }
    });
  return patterns;
})();
