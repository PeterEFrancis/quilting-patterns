'use strict';
window.polyforms=(()=>{
  const patterns={};
  // Join the exposed unit edges into one outline per fabric piece.
  function outline(rows,id='#'){
    const next=new Map();
    rows.forEach((row,y)=>[...row].forEach((c,x)=>{
      if(c!==id)return;
      if(rows[y-1]?.[x]!==id)next.set([x,y].join(),[x+1,y]);
      if(row[x+1]!==id)next.set([x+1,y].join(),[x+1,y+1]);
      if(rows[y+1]?.[x]!==id)next.set([x+1,y+1].join(),[x,y+1]);
      if(row[x-1]!==id)next.set([x,y+1].join(),[x,y]);
    }));
    const points=[];
    let p=next.values().next().value;
    do{
      points.push(p);
      p=next.get(p.join());
    }while(p!==points[0]);
    return points;
  }
  function tile(slug,w,h,span,labels,fabric,draw,diagonal=false){
    // A square on point needs two copies per axis-aligned repeat.
    const width=diagonal?2*w:w,height=diagonal?2*h:h;
    patterns[slug]={width,height,span,labels:labels.split('|'),fabric,
      build(add){
        draw((p,g,x=0,y=0)=>{
          const pts=p.map(([a,b])=>diagonal?[x+a-y-b,x+a+y+b-h]:[x+a-w/2,y+b-h/2]);
          add(pts,g);
          if(diagonal)add(pts.map(([u,v])=>[u+w,v+h]),g);
        });
      }
    };
  }
  const square=n=>[[0,0],[n,0],[n,n],[0,n]];
  function wheel(put,size,draw){
    for(let k=0;k<4;k++)draw((pts,g)=>put(pts.map(([x,y])=>{
      for(let i=0;i<k;i++)[x,y]=[size-y,x];
      return [x,y];
    }),g),k);
  }

  tile('pentomino-sampler',10,6,21,'L and T|I, N and V|X and Y|F, W and Z|P and U',
    '1b5265 d77052 f5be4f f9efd7 4d9b91 213544',put=>{
      const grid=['FIIIIILVVV','FFFLLLLZZV','YFNNNUUUZV','YNNWTUXUZZ','YYWWTXXXPP','YWWTTTXPPP'];
      ['LT','INV','XY','FWZ','PU'].forEach((set,g)=>{
        for(const id of set)put(outline(grid,id),g);
      });
    });

  tile('tromino-quartets',8,8,18,'Outer corners|Side corners|Center elbows|Inner corners|Keystones',
    '2f3461 b64556 f7bf77 478995 fff2dc 342e40',put=>{
      const grid=['AABB','ACCB','DCEE','DDE.'];
      wheel(put,8,p=>{
        for(const [id,g] of Object.entries({A:0,B:1,C:2,D:1,E:3}))p(outline(grid,id),g);
      });
      put(square(2),4,3,3);
    });

  tile('pinwheel-pentominoes',5,5,26,'Upper vanes|Right vanes|Lower vanes|Left vanes|Diamond pins',
    'be4560 f48a69 145a6b 4aa895 ffdf94 323143',put=>{
      const vane=outline(['.##','##.','.#.']);
      wheel(put,5,(p,k)=>p(vane,k));
      put(square(1),4,2,2);
      put(square(2),4,-1,-1);
    },true);

  tile('cross-and-spur',10,10,21,'Light crosses|Dark crosses|First spurs|Second spurs|Third spurs',
    'fff0d8 263c57 d97a4c 92c0aa 54798e 24364a',put=>{
      const cross=outline(['.#.','###','.#.']),spur=outline(['#.','##','#.','#.']);
      for(let y=0;y<2;y++)for(let x=0;x<2;x++){
        const d=x^y;
        put(cross,d,x*5+1,y*5+1);
        wheel((pts,g)=>put(pts,g,x*5,y*5),5,(p,k)=>{
          p(d?spur.map(([u,v])=>[5-u,v]).reverse():spur,2+d+k%2);
        });
      }
    });

  tile('nested-clasps',16,16,32,'Outer clasps|Inner clasps|Outer shadows|Inner shadows|Centers',
    '7e2854 db5b58 195765 5aa18f ffd78e 362940',put=>{
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const d=i^j;
        wheel((pts,g)=>put(pts,g,i*8,j*8),8,(p,k)=>{
          if(k%2!==d)return;
          for(let b=0;b<3;b++)
            p([[b,b],[8-b,b],[8-b,4],[7-b,4],[7-b,b+1],[1+b,b+1],[1+b,4],[b,4]],2*d+(b+Number(k>1))%2);
        });
        put(square(2),4,i*8+3,j*8+3);
      }
    });

  tile('w-pentominoes',10,10,22,'Deep steps|Shaded steps|Midtone steps|Bright steps|Light steps',
    '20335c 2c688c 58aba6 f2a258 fff0ce 1e3047',put=>{
      const step=outline(['##.','.##','..#']);
      // The five squares have distinct x+y residues modulo five.
      for(let y=0;y<10;y++)for(let j=0;j<2;j++)
        put(step,(y+2*j)%5,(10-y)%5+j*5,y);
    });

  tile('zigzag-tetrominoes',8,8,29,'Light zigs|Dark zigs|Light zags|Dark zags',
    'ffd39a bf4148 72c2c6 23467a e9b447 20364c',put=>{
      const zig=outline(['##.','.##']);
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        const d=j%2;
        put(d?zig.map(([x,y])=>[x,2-y]).reverse():zig,2*d+(i+Math.floor(j/2))%2,2*i,2*j);
      }
    },true);

  tile('double-spirals',12,12,26,'First coils|Second coils|Third coils|Fourth coils',
    '164d60 f4c576 913955 ffe7cc 56b4a6 2a273d',put=>{
      const coil=outline(['######','.....#','.###.#','.#...#','.#####','......']);
      wheel(put,12,(p,k)=>{
        p(coil,2*(k%2));
        p(coil.map(([x,y])=>[6-x,6-y]),2*(k%2)+1);
      });
    });

  tile('stepped-star-lattice',14,14,34,'First stars|Second stars|First lattice|Second lattice',
    '193a62 ee7958 fcc966 fef0d8 a65460 31334a',put=>{
      const rows=['...#...','.#.#.#.','.#####.','#######','.#####.','.#.#.#.','...#...'];
      const star=outline(rows);
      const inverse=[4,5,6,0,1,2].map(y=>[4,5,6,0,1,2].map(x=>rows[y][x]).join(''));
      const link=outline(inverse,'.');
      for(let i=0;i<2;i++)for(let j=0;j<2;j++){
        put(star,i^j,7*i,7*j);
        put(link,2+(i^j),7*i-3,7*j-3);
      }
    });

  tile('p-pentomino-braid',7,7,34,'Outer braid|Inner braid|Outer folds|Inner folds|Diamond windows',
    '8d3e60 d45e5a 2d6685 68ada9 ffe6be 332940',put=>{
      const hook=outline(['##','##','#.']);
      wheel(put,7,(p,k)=>{
        p(hook,2*(k%2));
        p(hook.map(([x,y])=>[2-x,5-y]),2*(k%2)+1);
      });
      put(square(3),4,2,2);
    },true);
  return patterns;
})();
