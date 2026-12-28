'use strict';
window.studioPictures=(()=>{
  const designs={};
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  // Consecutive paired coordinates describe sloping seams across a band.
  function tools(w,h,put){
    // Combine consecutive strips with a shared full edge into convex patches.
    const last=new Map();
    function patch(points,color){
      const [a,b]=points;
      const match=last.get([color,a,b].join());
      if(match&&a[1]===b[1]){
        const [above,i]=match;
        const merged=[...above.slice(0,i+1),...points.slice(2),...above.slice(i+1)];
        const turn=([x,y],[u,v],[s,t])=>(u-x)*(t-y)-(v-y)*(s-x);
        const corners=merged.map((p,n)=>turn(merged.at(n-1),p,merged[(n+1)%merged.length]));
        if(corners.every(t=>t>=-1e-9)){
          above.splice(0,above.length,...merged.filter((p,n)=>corners[n]>1e-9));
          points=above;
        }else put(points,color);
      }else put(points,color);
      for(let i=0;i<points.length-1;i++){
        const [u,v]=points[i],[x,y]=points[i+1];
        if(v===y&&x<u)last.set([color,x,y,u,v].join(),[points,i]);
      }
    }
    function band(vertical,lo,hi,colors,divisions){
      const stop=vertical?h:w;
      const cuts=[0,...divisions,stop].map(v=>typeof v==='number'?[v,v]:v);
      for(let i=0;i<colors.length;i++){
        const [a,b]=cuts[i],[c,d]=cuts[i+1];
        const points=[[a,lo],[c,lo],[d,hi],[b,hi]].filter((_,j)=>!(j===1&&a===c||j===3&&b===d));
        if(points.length>=3) vertical?put(points.map(([x,y])=>[y,x]),+colors[i]):patch(points,+colors[i]);
      }
    }
    const row=(y,z,g,...cuts)=>band(false,y,z,g,cuts);
    const col=(x,z,g,...cuts)=>band(true,x,z,g,cuts);
    const sym=(y,z,g,...cuts)=>row(y,z,g+[...g.slice(0,-1)].reverse().join(''),...cuts,
      ...cuts.reverse().map(v=>typeof v==='number'?w-v:v.map(x=>w-x)));
    const box=(x,y,a,b,g=0)=>put(rect(x,y,a,b),g);
    function panel(x,y,a,b,draw){
      const sub=[];
      draw(tools(a,b,(pts,g)=>sub.push([pts,g])));
      for(const [points,color] of sub)put(points.map(([u,v])=>[x+u,y+v]),color);
    }
    function bevel(x,y,a,b,t,g,bg=0){
      const p=[[x+t,y],[x+a-t,y],[x+a,y+t],[x+a,y+b-t],[x+a-t,y+b],[x+t,y+b],[x,y+b-t],[x,y+t]];
      put(p,g);
      rect(x,y,a,b).forEach((v,i)=>put([p[(2*i+7)%8],v,p[2*i]],bg));
    }
    return {row,col,sym,box,panel,bevel,put};
  }
  function block(key,w,h,span,labels,fabric,draw,repeat=''){
    const across=repeat.includes('x')?2:1,down=repeat.includes('y')?2:1;
    designs[key]={width:w*across,height:h*down,span,labels:labels.split('|'),fabric,build(add){
      for(let j=0;j<down;j++)for(let i=0;i<across;i++){
        const alt=i^j;
        const pieces=[];
        const place=(points,g)=>pieces.push([points,g]);
        draw(tools(w,h,place),alt);
        for(const [points,g] of pieces)add(points.map(([x,y])=>[
          (i-.5)*w+(alt&&repeat.includes('m')?w-x:x),
          (j-.5)*h+(alt&&repeat.includes('v')?h-y:y)
        ]),g);
      }
    }};
  }
  block('woodland-fox',12,11,48,'Forest|Fur|Ear tips|Cheeks|Eyes and nose',
    '39746b e46b31 933f30 fff0cf 182a38 453634',({sym})=>{
      sym(0,1,'0');
      sym(1,3.5,'0210',[1,1],[1,2],[1,4]);
      sym(3.5,5,'031',1,[1,2.5]);
      sym(5,6,'03431',1,3,4,[4.2,4.7]);
      sym(6,8,'031',[1,3],[4.7,5.5]);
      sym(8,9.5,'034',[3,6],[5,6]);
      sym(9.5,11,'0');
    });
  block('night-owls',12,14,47,'Night|Wings|Breast|Eyes|Pupils',
    '232749 96518b f4a53b fff0cc 1b1832 412645',({sym,box,bevel,panel})=>{
      sym(0,1,'0');
      sym(1,3,'010',1,[1,4]);
      sym(3,3.5,'01',1);
      for(const x of [0,11])box(x,3.5,1,4);
      for(const x of [1,6]){
        panel(x,3.5,5,4,({sym})=>{
          sym(0,1,'13',[1,0]);
          sym(1,3,'34',1.65);
          sym(3,4,'13',[0,1]);
        });
      }
      sym(7.5,9,'0124',1,[2,2.5],[5,6]);
      sym(9,10,'012',[1,1.25],[2.5,3]);
      sym(10,12,'012',[1.25,2.5],[3,4]);
      sym(12,13,'020',3,5);
      sym(13,14,'0');
    });
  block('cottontails',10,14,41,'Sky|Fur|Inner ears|Nose and scarf|Eyes',
    '9fcbc2 fff1dc ecaaa4 c35150 31354c 675252',({sym})=>{
      sym(0,1,'0');
      sym(1,2,'010',[2.5,1.5],[3,4]);
      sym(2,6,'01210',[1.5,2],[2.25,2.75],[3.25,3.25],4);
      sym(6,8,'01',[2,.75]);
      sym(8,9,'0141',.75,2.75,3.5);
      sym(9,10,'013',.75,[4,5]);
      sym(10,11.5,'01',[.75,2.5]);
      sym(11.5,12.5,'03',2.5);
      sym(12.5,14,'0');
    });
  block('penguin-parade',11,15,48,'Ice|Feathers|Breast|Beak and feet|Scarf',
    '9cdae3 233552 fff8e7 fba840 df5664 31405b',({sym,row})=>{
      sym(0,1,'0');
      sym(1,3,'01',[4,2]);
      sym(3,4,'0121',2,[3.5,3],[4.5,5.5]);
      sym(4,5,'01212',2,3,3.75,4.5);
      sym(5,6,'0123',2,3,[4.5,5.5]);
      sym(6,7,'04',2);
      row(7,9,'014210',[2,.5],3,4.25,8,[9,10.5]);
      sym(9,11,'01012',.5,[2,.5],2.25,3);
      sym(11,13,'012',[2.25,3],[3,4]);
      sym(13,14,'030',[3,2.5],5);
      sym(14,15,'0');
    });
  block('blue-whales',18,12,65,'Water|Whales|Bellies|Eyes|Spray',
    '4c95af 213e70 91d2d4 131f39 ffe7bc 234667',({row,box,panel})=>{
      row(0,1,'0');
      row(1,3,'04040',[4,6],[5,7],[9,7],[10,8]);
      row(3,4,'01410',[4,2],6,8,[10,11]);
      row(4,6,'0101010',[2,1],[11,12],[12,14],[14,15],[16,15],17);
      row(6,7,'0131010',1,3,4,[12,13],[14,13],[17,16]);
      row(7,8,'010',1,[16,15]);
      row(8,10,'0210',[1,3],[9,7],[15,11]);
      row(10,11,'020',[3,5],[11,8]);
      row(11,12,'0');
    },'ym');
  block('honeybees',14,10,60,'Sky|Wings|Stripes|Honey|Eyes',
    'a3d6d3 fffbe9 563440 f8b428 211630 48343e',({row})=>{
      row(0,1,'0');
      row(1,2,'01010',[3,2],[5,6],[9,8],[11,12]);
      row(2,4,'01010',[2,5],[6,7],[8,7],[12,9]);
      row(4,5,'0323230',[4,3],4,5,7,8,[11,12]);
      row(5,6,'0323230',[3,1],4,5,7,8,[12,13]);
      row(6,7,'032323430',[1,3],4,5,7,8,10,11,[13,12]);
      row(7,8.5,'0323230',[3,4],4,5,7,8,[12,10.5]);
      row(8.5,10,'0');
    },'ym');
  block('garden-sparrows',14,12,52,'Morning|Breast|Crown and wing|Beak and legs|Eyes and bough',
    'f7e9cc ec7142 486173 e7ab4e 222f43 4b4238',({row})=>{
      row(0,1,'0');
      row(1,2,'020',[8,7],[10,11]);
      row(2,3,'02420',7,9,10,11);
      row(3,4,'0230',7,11,[11,13]);
      row(4,5,'0202130',[1,2],[3,4],[7,6],[8,7],11,[13,11]);
      row(5,6,'02210',[2,3],[4,5],[7,8],11);
      row(6,8,'0210',[3,5],[8,6],[11,9]);
      row(8,9,'010',[5,6],[9,8]);
      row(9,10,'03030',6.25,6.75,7.25,7.75);
      row(10,10.5,'4');
      row(10.5,12,'0');
    },'ym');
  block('sea-turtles',16,14,52,'Ocean|Flippers|Shell|Scutes|Eyes',
    '206480 9ed7ac 286652 d6d76f 163649 1f464b',({sym,box,panel,put})=>{
      sym(0,1,'0');
      sym(1,2,'01',[7,6]);
      sym(2,3,'0141',6,6.5,7.25);
      sym(3,4,'0101',[5,3],[5,6],[6,7]);
      sym(4,6,'0102',[3,1],[6,4],[6,4]);
      for(const side of [0,12])panel(side,6,4,4,({row})=>{
        const reflect=a=>side?4-a:a;
        const band=(y,z,a,b)=>row(y,z,'010',...((side?[b,a]:[a,b]).map(v=>v.map(reflect))));
        band(0,2,[1,.5],[4,1.5]);
        band(2,4,[4,2],[4,4]);
      });
      panel(4,6,8,4,({sym})=>{
        sym(0,2,'23',[3,1]);
        sym(2,4,'23',[1,3]);
      });
      sym(10,12,'0102',[2,1],[4,3],[4,6]);
      sym(12,13,'010',[1,1],[3,1]);
      sym(13,14,'0');
    });
  block('toadstools',12,12,45,'Woodland|Caps|Spots|Gills|Grass',
    '294a4b e4533e fff1cb eaba83 8ba55f 573734',({sym,row,box,bevel})=>{
      sym(0,1,'0');
      sym(1,3,'01',[4,2]);
      sym(3,4,'012',[2,1.5],[5.5,5]);
      sym(4,5.5,'01212',[1.5,.75],2.5,4,[5,5.5]);
      sym(5.5,6.5,'01',[.75,1.75]);
      sym(6.5,7.5,'032',[1.75,3],4.5);
      sym(7.5,9,'02',[4.5,4]);
      sym(9,11,'0402',[1,3],[1,3.5],[4,3.5]);
      sym(11,12,'4');
    });
  block('desert-cactus',12,16,51,'Sand|Cactus|New growth|Clay pots|Painted bands',
    'fff0ce 246955 86af5b d85a3c 7c3450 524434',({row,sym})=>{
      sym(0,1,'0');
      sym(1,2,'01',[5.75,4.75]);
      row(2,3,'01020',4.75,7.25,[9.5,9],[10.5,11]);
      row(3,4,'0201020',[1.5,1],[2.5,3],4.75,7.25,9,11);
      row(4,5.5,'0201020',1,3,4.75,7.25,9,11);
      row(5.5,7,'020120',1,3,4.75,7.25,[11,9.5]);
      row(7,8.5,'0210',[1,2.5],4.75,7.25);
      sym(8.5,10,'01',4.75);
      sym(10,11,'04',2);
      sym(11,12,'03',[2.5,2.75]);
      sym(12,13,'0343',[2.75,3],[4,5],[4,6]);
      sym(13,15,'03',[3,3.5]);
      sym(15,16,'0');
    });
  block('carrot-patch',8,14,44,'Linen|Carrots|Root shadows|Foliage|Middle leaves',
    'fff0d5 ed7423 ca482b 688d3c 295f49 684a31',({sym,row})=>{
      sym(0,.5,'0');
      sym(.5,2,'04',[4,3]);
      sym(2,4,'0304',[.5,3],[2,4],[3,4]);
      sym(4,5,'01',[2,1]);
      row(5,7,'0210',[1,1.5],[1,3],[7,6.5]);
      row(7,9,'0120',[1.5,2],[4.75,6],[6.5,6]);
      row(9,10,'0210',[2,2.5],[3.75,2.5],[6,5.5]);
      sym(10,13.5,'01',[2.5,4]);
      sym(13.5,14,'0');
    },'xv');
  block('poppy-field',12,15,47,'Sky|Outer petals|Inner petals|Centers|Leaves',
    'fae9cb b73441 f26d41 37284a 418674 643844',({box,put,sym})=>{
      box(0,0,12,1);
      box(0,1,2,8);
      box(10,1,2,8);
      for(let k=0;k<4;k++){
        const turn=(pts,g)=>put(pts.map(([u,v])=>{
          for(let j=0;j<k;j++)[u,v]=[-v,u];
          return [6+u,5+v];
        }),g);
        turn([[-4,-4],[-1.5,-4],[-2.5,-2.5]],0);
        turn([[4,-4],[1.5,-4],[2.5,-2.5]],0);
        turn([[-2.5,-2.5],[-1.5,-4],[1.5,-4],[2.5,-2.5]],1+k%2);
        turn([[-2.5,-2.5],[2.5,-2.5],[1,-1],[-1,-1]],2-k%2);
      }
      box(5,4,2,2,3);
      sym(9,10,'04',5.5);
      sym(10,13.5,'0404',[1,4.5],[2.5,5.5],5.5);
      sym(13.5,15,'04',5.5);
    });
  block('hot-air-balloons',12,16,46,'Sky|Outer panels|Inner panels|Central panels|Basket',
    '9fdaeb d54246 f69939 fff3d4 754250 553b46',({sym})=>{
      sym(0,1,'0');
      sym(1,3.5,'0123',[4,1.5],[4.75,3.25],[5.5,5]);
      sym(3.5,6,'0123',[1.5,1],[3.25,3],[5,4.75]);
      sym(6,8,'0123',[1,2],[3,3.5],[4.75,5]);
      sym(8,11,'0123',[2,4.5],[3.5,5],[5,5.5]);
      sym(11,13,'040',4.5,5);
      sym(13,15,'04',[4.25,4.75]);
      sym(15,16,'0');
    });
  block('rocket-ships',12,18,52,'Space|Metal|Fins and nose|Window|Fire',
    '17274c f2f1dc e34d4d 47b7c7 f8b632 272944',({sym,row,box,bevel})=>{
      sym(0,1,'0');
      sym(1,5,'02',[6,3]);
      box(0,5,3,5);box(9,5,3,5);
      box(3,5,.5,5,1);box(8.5,5,.5,5,1);
      bevel(3.5,5,5,5,1.5,3,1);
      sym(10,13,'021',[3,1],3);
      sym(13,14,'0204',[1,1],[3,1],4);
      sym(14,17,'04',[4,6]);
      sym(17,18,'0');
    });
  block('camping-trailers',18,12,59,'Sky|Bodywork|Windows|Wheels|Sun stripe',
    '9cd7ce fff4cb 287988 252d46 e97643 2a4654',({row,box,bevel,panel})=>{
      row(0,1,'0');
      row(1,3,'010',[3,1],[13,15]);
      for(const [x,w] of [[0,1],[15,3]])box(x,3,w,5.5);
      for(const [x,w] of [[1,1],[8,2],[13,2]])box(x,3,w,3,1);
      bevel(2,3,6,3,.5,2,1);
      box(10,3,3,3,2);
      box(1,6,9,2.5,4);
      box(10,6,3,2.5,1);
      box(13,6,2,2.5,4);
      row(8.5,9,'030',1,17);
      row(9,10,'03130',4.5,5.5,6.5,7.5);
      row(10,11,'030',[4.5,5.5],[7.5,6.5]);
      row(11,12,'0');
    },'ym');
  block('lighthouses',14,18,56,'Dusk|Whitewash|Beacon red|Light beams|Ocean',
    '253958 f4edce d54d4d f6bd54 26838e 243752',({sym,row})=>{
      sym(0,1,'0');
      sym(1,3,'02',[7,4.5]);
      sym(3,3.75,'0303',[0,5],5,5.5);
      sym(3.75,4.25,'303',5,5.5);
      sym(4.25,5,'0303',[5,0],5,5.5);
      sym(5,6,'02',4);
      for(let i=0;i<4;i++)sym(6+2*i,8+2*i,'0'+(1+i%2),[5-i*.5,4.5-i*.5]);
      sym(14,15,'04',[3,1]);
      row(15,16,'41414',[0,2],[2,4],[7,9],[9,11]);
      row(16,18,'4');
    });
  block('coffee-break',14,13,56,'Ground|Mugs|Hearts|Steam|Saucers',
    'efce9b b94b39 fff3d9 f9ede3 225650 5b3631',({row,panel,box})=>{
      row(0,1,'0');
      row(1,2.5,'03030',[5,4],[6,5],[8,7],[9,8]);
      row(2.5,4,'03030',[4,5],[5,6],[7,8],[8,9]);
      row(4,5,'010',2,10);
      panel(2,5,8,4,({sym})=>{
        sym(0,1,'121',[2.5,1.5],[3,4]);
        sym(1,1.5,'12',1.5);
        sym(1.5,4,'12',[1.5,4]);
      });
      box(0,5,2,4);
      panel(10,5,4,4,({row})=>{
        row(0,1,'10',[2,3]);
        row(1,3,'010',2,3);
        row(3,4,'10',[3,2]);
      });
      row(9,10.5,'010',[2,3.5],[10,8.5]);
      row(10.5,11.5,'040',[.5,1.5],[12.5,11.5]);
      row(11.5,13,'0');
    },'ym');
  block('ice-cream-cones',12,17,53,'Ground|Cherry|Berry scoop|Mint scoop|Cone',
    'fff0de c62f49 e885a0 7ccdb6 c8894c 824538',({sym,box,bevel})=>{
      sym(0,1,'0');
      box(0,1,5,2);box(7,1,5,2);
      bevel(5,1,2,2,.5,1);
      sym(3,5,'02',[4.5,2.5]);
      sym(5,6,'02',2.5);
      sym(6,8,'03',[3,1]);
      sym(8,9,'03',1);
      sym(9,10,'04',2);
      sym(10,13,'044',[2,4],[4,6]);
      sym(13,16,'04',[4,6]);
      sym(16,17,'0');
    });
  block('watermelon-wedges',14,10,55,'Ground|Fruit|Pith|Rind|Seeds',
    'fbe9c9 f35d5f c0df94 25816e 3f253a 613e39',({sym,row})=>{
      sym(0,1,'0');
      sym(1,2,'031',[1,1.25],[2.5,2.75]);
      sym(2,3,'0321414',[1.25,1.5],[2.25,2.5],[2.75,3],[4,3.5],[4,4.5],[7,6.5]);
      sym(3,4,'0321',[1.5,2],[2.5,3],[3,3.5]);
      sym(4,5,'032141',[2,2.5],[3,3.5],[3.5,4],[5,4.5],[5,5.5]);
      sym(5,6.5,'0321',[2.5,4],[3.5,5],[4,6]);
      sym(6.5,7,'032',[4,4.5],[5,5.5]);
      sym(7,8,'03',[4.5,5.5]);
      sym(8,10,'0');
    },'xv');
  block('jam-jars',10,13,44,'Ground|Cherry jam|Plum jam|Labels|Lid checks',
    'eddfb9 b83251 703357 fff7e5 2d867d 523038',({row,sym,box,panel},alt)=>{
      const jam=1+alt;
      sym(0,1,'0');
      for(let k=0;k<2;k++){
        box(0,1+k,2,1);box(8,1+k,2,1);
        for(let i=0;i<6;i++)box(2+i,1+k,1,1,3+(k+i)%2);
      }
      sym(3,4,'0'+jam,[2,1]);
      sym(4,5,'0'+jam,1);
      for(const x of [0,9])box(x,5,1,4);
      for(const x of [1,8])box(x,5,1,4,jam);
      panel(2,5,6,4,({sym})=>{
        sym(0,1,'3');
        sym(1,2,'3'+jam,[3,2]);
        sym(2,3,'3'+jam,[2,3]);
        sym(3,4,'3');
      });
      sym(9,11,'0'+jam,1);
      sym(11,12,'0'+jam,[1,2]);
      sym(12,13,'0');
    },'xy');
  block('love-letters',14,11,54,'Ground|Paper|Folds|Flaps|Heart seals',
    'b4d9dc fff4da e2b389 f1d6b9 cb4050 57414b',({sym,box,put})=>{
      sym(0,1,'0');
      for(const x of [0,13])box(x,1,1,9);
      for(const mirror of [false,true]){
        const sew=(p,g)=>put(p.map(([x,y])=>[mirror?14-x:x,y]),g);
        sew([[1,1],[7,1],[7,5],[6,4],[5,5]],3);
        sew([[1,1],[5,5],[7,7],[1,10]],2);
        sew([[5,5],[6,4],[7,5],[7,7]],4);
        sew([[1,10],[7,7],[7,10]],1);
      }
      sym(10,11,'0');
    });
  block('pencil-box',16,17,54,'Ground|Graphite and bands|Wood|Warm pencils|Cool pencils',
    'fff1d0 242c4e e4b47f e9664e 299a93 373a4f',({panel})=>{
      [1,3,2,4].forEach((y,i)=>panel(4*i,0,4,17,({sym})=>{
        sym(0,y,'0');
        sym(y,y+1,'01',[2,1.5]);
        sym(y+1,y+3,'02',[1.5,.5]);
        sym(y+3,13,'0'+(3+i%2),.5);
        sym(13,14,'01',.5);
        sym(14,16,'03',.5);
        sym(16,17,'0');
      }));
    });
  block('library-shelves',22,13,58,'Ground|Bindings|Dark covers|Light covers|Gilt bands',
    'ffe5bd b54844 184552 479582 e8aa45 453733',({box,panel})=>{
      function book(x,w,y,c){
        box(x,0,w,y);
        box(x,y,w,1,c);
        box(x,y+1,w,.5,4);
        box(x,y+1.5,w,9.5-y,c);
        box(x,11,w,1,c);
      }
      book(0,2,2,1);book(2,2,3,3);book(4,3,1,2);
      panel(7,0,6,12,({put})=>{
        put([[0,0],[6,0],[6,2],[3,1]],0);
        put([[0,0],[3,1],[0,11]],0);
        put([[0,11],[3,1],[6,2],[3,12]],1);
        put([[6,2],[6,12],[3,12]],0);
        put([[0,11],[3,12],[0,12]],0);
      });
      book(13,2,2,3);
      box(15,0,7,5);
      box(15,5,7,2,2);
      box(15,7,7,2,1);
      box(15,9,7,3,3);
      box(0,12,22,1,4);
    });
  block('winter-mittens',11,14,43,'Ground|Wool|Cuffs|Snow diamonds|Thumbs',
    'd7e5ed b43949 254d69 fff9df f36557 503745',({row,box,panel})=>{
      row(0,1,'0');
      row(1,3,'010',[3,1],[5,7]);
      row(3,4,'010',1,7);
      box(0,4,1,6);
      panel(1,4,6,6,({sym})=>{
        sym(0,1,'13',[3,2]);
        sym(1,2.5,'131',[2,.5],[3,1.5]);
        sym(2.5,4,'131',[.5,2],[1.5,3]);
        sym(4,5,'13',[2,3]);
        sym(5,6,'1');
      });
      panel(7,4,4,6,({row})=>{
        row(0,1,'0');
        row(1,2,'040',[2,1],[2,3]);
        row(2,3,'040',[1,0],3);
        row(3,6,'40',[3,0]);
      });
      row(10,11,'010',[1,2],[7,6]);
      row(11,13,'020',2,6);
      row(13,14,'0');
    },'xm');
  return designs;
})();
