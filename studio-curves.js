window.studioCurves=(()=>{
  const rad=Math.PI/180;
  const polar=(r,a)=>[r*Math.cos(a*rad),r*Math.sin(a*rad)];
  const back=([x,y,r,a,b])=>[x,y,r,b,a];
  const arc=(r,a=0,b=360)=>[0,0,r,a,b];
  function bow([x,y],[u,v],turn){
    const k=.5/Math.tan(turn*rad/2),cx=(x+u)/2-k*(v-y),cy=(y+v)/2+k*(u-x);
    const a=Math.atan2(y-cy,x-cx)/rad;
    return [cx,cy,Math.hypot(x-cx,y-cy),a,a+turn];
  }
  // Endpoints, circular arcs, and optional separate inner contours.
  function at(add,x=0,y=0,angle=0,flip=1){
    const Path=add.Path||Path2D,mat=new DOMMatrix().translate(x,y).rotate(angle).scale(flip,1);
    return (group,...seams)=>{
      const out=new Path();
      let p=new Path();
      for(const e of seams){
        if(!e){p.closePath();out.addPath(p,mat);p=new Path()}
        else if(e.length===2) p.lineTo(...e);
        else p.arc(e[0],e[1],e[2],e[3]*rad,e[4]*rad,e[4]<e[3]);
      }
      p.closePath();
      out.addPath(p,mat);
      add(out,group);
    };
  }
  const design=(width,height,span,labels,fabric,build)=>({width,height,span,labels:labels.split('|'),fabric,build});
  const square=(group,x,y,w,h)=>[group,[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  // Split arcs at matching seam junctions so printed neighbors share samples.
  const split=(r,...angles)=>angles.slice(1).map((a,i)=>arc(r,angles[i],a));
  function surround(add,x,y,r,color,splitAt45=false){
    for(let k=0;k<4;k++) at(add,x,y,k*90)(color,[.5,0],[.5,.5],[0,.5],...split(r,...(splitAt45?[90,45,0]:[90,0])));
  }
  return {
    'tidal-ribbons':design(2,1.5,7,'Deep water|Surf|Shallows|Foam|Coral',
      '244260 359b9d 81d6c0 fff1d9 ea6c55 1e4652',add=>{
        const p=at(add),heights=[0,.31,.51,.6,.82,1.03,1.14,1.37,1.5];
        for(let i=0;i<2;i++){
          const curves=heights.map(y=>bow([i,y],[i+1,y],i?-90:90));
          [0,1,3,2,1,3,4,3].forEach((color,j)=>p(color,curves[j],back(curves[j+1])));
        }
      }),
    'seigaiha':design(2,2,12,'Indigo|Foam|Blue|Sea glass|Inner waves',
      '163961 fff8e9 3576a8 84c2ce 1c587e 152f52',add=>{
        // Trim each band where the next two rows of waves meet it.
        const rings=[1,.936,.827,.757,.652,.592,.493].map(r=>{
          const s=(r*r+1)/2,x=(s+Math.sqrt(2*r*r-s*s))/2,y=s-x;
          const a=Math.atan2(y,x)/rad,b=Math.atan2(1-x,1-y)/rad;
          return {arc:arc(r,-180-a,a),b};
        });
        for(let k=0;k<2;k++){
          const p=at(add,k,k);
          rings.forEach(({arc:a,b},i)=>{
            const n=rings[i+1],d=n?n.b:90;
            const angles=rings.map(r=>r.b);
            const top=i?[a]:split(1,-180,...angles.map(t=>-90-t).reverse(),...angles.slice(1).map(t=>-90+t),0);
            const edges=[...top,[1,1,1,-90-b,-90-d]];
            if(n) edges.push(back(n.arc));
            edges.push([-1,1,1,-90+d,-90+b]);
            p([1,0,1,2,1,3,4][i],...edges);
          });
        }
      }),
    'moorish-arches':design(2,1,6,'Stone|Mosaic|Arch trim|Inner court|Evening sky',
      'f9da9c 248889 163e56 d46e41 913950 52283c',add=>{
        for(let x=0;x<2;x++){
          for(const side of [-1,1]){
            const q=at(add,x,0,0,side);
            const arcs=[.44,.39,.30].map(r=>bow([0,-r],[r,0],76));
            q(0,[0,-.5],[.5,-.5],[.5,0],back(arcs[0]));
            q(2,arcs[0],back(arcs[1]));
            q(1,arcs[1],back(arcs[2]));
            q(3+x,arcs[2],[.30,.5],[0,.5]);
            q(...square(0,.44,0,.06,.5));
            q(...square(2,.30,0,.14,.075));
            q(...square(1,.30,.075,.14,.35));
            q(...square(2,.30,.425,.14,.075));
          }
        }
      }),
    'acorns':design(2,1,5.6,'Caps|Stems|Linen|Chestnut|Amber',
      '844729 493521 fff0cd bd692e e6a744 512f1e',add=>{
        for(let x=0;x<2;x++){
          const p=at(add,x),stem=.04,r=.33,y=-.065;
          p(...square(1,-stem,-.445,2*stem,.145));
          for(let s of [-1,1]){
            const q=at(add,x,0,0,s),top=bow([stem,-.3],[r,y],80);
            const nut=bow([.26,y],[0,.42],84);
            q(0,[0,-.3],top,[0,y]);
            q(2,[0,-.5],[.5,-.5],[.5,y],back(top),[stem,-.445],[0,-.445]);
            q(2,[.5,y],[.5,.5],[0,.5],back(nut));
          }
          p(3+x,bow([.26,y],[0,.42],84),bow([0,.42],[-.26,y],84));
        }
      }),
    'umbrellas':design(2,1,5,'Canopy|Contrasting panels|Handle|Rain|Alternating canopy',
      'e25939 ffe7a6 263b59 99ccdc 297687 243948',add=>{
        for(let x=0;x<2;x++){
          const p=at(add,x),r=.44,h=.024;
          const outer=[-.10,.31,.124,0,180],inner=[-.10,.31,.076,0,180];
          p(2,[h,0],outer,back(inner),[-h,0]);
          p(3,[-.5,0],[-h,0],inner,back(outer),[h,0],[.5,0],[.5,.5],[-.5,.5]);
          for(const side of [-1,1]){
            const q=at(add,x,0,0,side),rib=bow([0,-r],[r/2,0],48);
            const hem=bow([h,0],[r/2,0],75),edge=bow([r/2,0],[r,0],75);
            q(3,[0,-.5],[.5,-.5],[.5,0],arc(r,0,-90));
            q(3,hem);q(3,edge);
            q(1,rib,back(hem),[0,0]);
            q(x?4:0,arc(r,-90,0),back(edge),back(rib));
          }
        }
      }),
    'patchwork-hearts':design(2,2,5.8,'Rose|Cherry|Blush|Pearl|Plum',
      'ed685f b42146 f7a89a fff0dc 75274a 6c2637',add=>{
        const colors=[0,1,2,4];
        for(let y=0;y<2;y++) for(let x=0;x<2;x++){
          const p=at(add,x,y),k=2*y+x;
          p(3,[-.5,-.08],[-.5,-.5],[.5,-.5],[.5,-.08],[.22,-.08,.22,360,180],[-.22,-.08,.22,360,180]);
          for(const s of [-1,1]){
            const q=at(add,x,y,0,s),c=colors[(k+(s>0?1:0))%4];
            q(c,[.22,-.08,.22,180,360]);
            q(3,[.44,-.08],[.5,-.08],[.5,.5],[0,.5],[0,.4]);
            q(colors[(k+(s>0?2:3))%4],[0,-.08],[.44,-.08],[.22,.16],[0,.16]);
            q(c,[0,.16],[.22,.16],[0,.4]);
          }
        }
      }),
    'sunrise-bay':design(1,1,4.8,'Sun|First rays|Second rays|Deep sea|Reflections',
      'ffcd40 ee6d36 fff0b5 275377 48a6a7 593946',add=>{
        const p=at(add,0,.06),r=.217;

        const rim=[[-.5,0],[-.5,-.22],[-.5,-.56],[-.245,-.56],[0,-.56],[.245,-.56],[.5,-.56],[.5,-.22],[.5,0]];
        const theta=([x,y])=>y===0?(x<0?180:360):360+Math.atan2(y,x)/rad;
        p(0,...split(r,...rim.map(theta)));
        for(let i=0;i<8;i++) p(i%2+1,rim[i],rim[i+1],arc(r,theta(rim[i+1]),theta(rim[i])));
        for(let j=0;j<4;j++){
          const a=j/4-.5,b=a+.25;
          const levels=[0,.105,.215,.33,.44].map((h,i)=>i===0||i===4?null:bow([a,h],[b,h],j%2?70:-70));
          for(let i=0;i<4;i++){
            const upper=levels[i]?[levels[i]]:[[a,0],[b,0]];
            const lower=levels[i+1]?[back(levels[i+1])]:[[b,.44],[a,.44]];
            p((i===0||i===2)&&(j===1||j===2)?0:3+(i%2),...upper,...lower);
          }
        }
      }),
    'tennis-balls':design(2,2,6.5,'Felt|Seam tape|Court|Side panels',
      'd0e54b fffde6 185e55 aac734 f6b462 305137',add=>{
        for(let x=0;x<2;x++) for(let y=0;y<2;y++){
          const r=.412,t=(x+y)%2?68:-22;
          surround(add,x,y,r,2);
          const p=at(add,x,y,t);
          const seams=[46,54].map(a=>bow(polar(r,-a),polar(r,a),-76));
          const opposite=seams.map(([u,v,r,a,b])=>[-u,-v,r,a+180,b+180]);
          p(0,seams[1],arc(r,54,126),opposite[1],arc(r,234,306));
          for(const side of [0,180]){
            const q=at(add,x,y,t+side);
            q(3,arc(r,-46,46),back(seams[0]));
            q(1,seams[0],arc(r,46,54),back(seams[1]),arc(r,-54,-46));
          }
        }
      }),
    'citrus-wheels':design(2,2,5.6,'Grapefruit|Lime|Orange|Pith|Ground',
      'ea6454 94aa47 f6a122 fff3d5 205a63 554026',add=>{
        for(let x=0;x<2;x++) for(let y=0;y<2;y++){
          const color=[[2,1],[0,2]][y][x];
          surround(add,x,y,.45,4,true);
          at(add,x,y)(3,...split(.07,...Array.from({length:17},(_,i)=>Math.floor(i/2)*45+(i%2?9:-9))));
          for(let k=0;k<8;k++){
            const p=at(add,x,y,k*45);
            p(color,arc(.45,0,45),arc(.391,45,0));
            p(3,arc(.391,0,45),...split(.355,45,43,2,0));
            p(color,arc(.355,2,43),arc(.07,36,9));
            p(3,...split(.355,-2,0,2),arc(.07,9,-9));
          }
        }
      }),
    'ginkgo-leaves':design(2,1,5.6,'Gold leaves|Green leaves|Leaf ribs|Slate|Stems',
      'f5c856 83ae6a fbe5a5 304857 be9142 303f48',add=>{
        for(let x=0;x<2;x++){
          const p=at(add,x);
          p(...square(4,-.016,.135,.032,.31));
          for(const side of [-1,1]){
            const q=at(add,x,0,0,side);
            const rim=[[0,-.18],[.075,-.365],[.228,-.34],[.364,-.258],[.45,-.107]];
            const base=[0,.135],curves=rim.slice(1).map((v,i)=>bow(rim[i],v,i?37:-22));
            const ribs=rim.map((v,i)=>i?bow(base,v,6*i):null);
            q(x,base,rim[0],curves[0],back(ribs[1]));
            for(let i=1;i<4;i++) q(i===2?2:x,ribs[i],curves[i],back(ribs[i+1]));
            q(3,[0,-.5],[.5,-.5],[.5,.5],[0,.5],[0,.445],[.016,.445],[.016,.135],ribs[4],...curves.map(back).reverse());
          }
        }
      }),
    'cathedral-windows':design(2,2,6,'Sashes|Rose glass|Jade glass|Sky glass|Amber glass',
      'fff1d1 b93d64 247579 3361a1 eea32f 573549',add=>{
        for(let x=0;x<2;x++)for(let y=0;y<2;y++){
          const seams=[];
          for(let k=0;k<4;k++){
            const p=at(add,x,y,k*90);
            const a=bow([0,-.5],[.5,0],-64),b=bow([0,-.5],[.5,0],64);
            p(0,a,back(b));
            p(3+((x+y+(k===0||k===2?0:1))%2),[0,-.5],[.5,-.5],back(b));
            seams.push(bow(polar(.5,90*k-90),polar(.5,90*k),-64));
          }
          at(add,x,y)(1+(x+y)%2,...seams);
        }
      }),
    'celtic-rings':design(2,1.5,6.2,'Gold links|Coral links|Ground',
      'f7bd56 ec7050 143c4c e9ece2 588e81 102f34',add=>{
        // The left ring crosses in front above the axis, its neighbor below.
        const R=.677,r=.542;
        const meet=(p,q)=>Math.acos((1+p*p-q*q)/(2*p))/rad;
        const a=meet(R,R),b=meet(R,r),c=meet(r,R),d=meet(r,r);
        for(let x=0;x<2;x++){
          const p=at(add,x);
          p(2,arc(r,c,180-c),[-1,0,R,b,-b],arc(r,180+c,360-c),[1,0,R,180+b,180-b]);
          p(2,arc(r,-d,d),[1,0,r,180-d,180+d]);
          for(const flip of [0,180]){
            const q=at(add,x,0,flip);
            q(x,...split(R,a,180-a,180-b,180+b),[-1,0,r,-c,-d],...split(r,180+d,180-d,180-c,c),[1,0,R,180-b,180-a]);
            q(2,arc(R,a,180-a),[-.5,.75],[.5,.75]);
          }
        }
      }),
    'yin-yang':design(2,1,6.2,'Ink|Porcelain|Background|Alternate background',
      '17213e fff7df ed9650 d76a4d 8dcebe 282032',add=>{
        for(let x=0;x<2;x++){
          const r=.423;
          surround(add,x,0,r,2+x);
          for(let k=0;k<2;k++){
            const p=at(add,x,0,k*180+(x?45:-45));
            p(k,arc(r,-90,90),[0,r/2,r/2,90,270],[0,-r/2,r/2,90,-90],null,[0,r/2,.066,360,0]);
            p(1-k,[0,r/2,.066,0,360]);
          }
        }
      }),
    'bubble-bath':design(2,2,6.5,'Lagoon|Aqua|Glints|Small bubbles|Ground',
      '1b7899 57c2c2 d3f4e6 f1b974 173f64 19384f',add=>{
        const t=Math.SQRT1_2-.5;
        for(let x=0;x<2;x++)for(let y=0;y<2;y++){
          const p=at(add,x,y),light=bow(polar(.5,180),polar(.5,270),22);
          p(2,...split(.5,180,225,270),back(light));
          p((x+y)%2,...split(.5,270,315,360,405,450,495,540),light);
          p(3,[.5,.5,t,0,360]);
          for(let k=0;k<4;k++) at(add,x,y,k*90)(4,arc(.5,45,0),[1,0,.5,180,135],[.5,.5,t,-45,-135]);
        }
      }),
    'lotus-pond':design(1,1,5.2,'Heart petals|Middle petals|Outer petals|Leaves|Pond',
      'fff0db f79393 b33258 77a66b 174f59 3f3648',add=>{
        for(const side of [-1,1]){
          const p=at(add,0,0,0,side);
          const root=[0,.185],v=[.134,-.15],w=[.285,-.034];
          const middle=bow(root,v,-46),outer=bow(root,w,-43);
          const a=bow([0,-.403],v,40),b=bow(v,[.307,-.253],-19);
          const c=bow([.307,-.253],w,38),d=bow(w,[.459,-.077],-16),e=bow([.459,-.077],root,78);
          p(0,root,a,back(middle));
          p(1,middle,b,c,back(outer));
          p(2,outer,d,e);
          p(4,[0,-.5],[.5,-.5],[.5,.204],[0,.204],back(e),back(d),back(c),back(b),back(a));
        }
        const p=at(add),leaf=bow([-.47,.31],[.47,.31],43),lower=bow([.47,.31],[-.47,.31],62);
        p(3,leaf,lower);
        p(4,[-.5,.204],[.5,.204],[.5,.31],back(leaf),[-.5,.31]);
        p(4,[-.5,.31],back(lower),[.5,.31],[.5,.5],[-.5,.5]);
      }),
    'raindrops':design(2,2,6.2,'Rain|Light rain|Highlights|Deep rain|Sky',
      '148394 87ced6 fffcf1 204d77 e4f0e8 284556',add=>{
        for(let y=0;y<2;y++) for(let x=0;x<2;x++){
          const p=at(add,x+y*.5,y),tip=[0,-.42],r=.265;
          const glint=bow([r*Math.cos(24*rad),.11+r*Math.sin(24*rad)],
            [r*Math.cos(89*rad),.11+r*Math.sin(89*rad)],32);
          const seam=bow(tip,[0,.375],38);
          p(x===y?0:x?3:1,tip,[0,.11,r,-30,24],glint,[0,.11,r,89,90],back(seam));
          p(2,[0,.11,r,24,89],back(glint));
          p(x===y?1:0,seam,[0,.11,r,90,210]);
          for(const side of [-1,1]){
            const q=at(add,x+y*.5,y,0,side);
            const edge=side>0?[90,89,24,-30]:[90,-30];
            q(4,[0,-.5],[.5,-.5],[.5,.5],[0,.5],...edge.slice(1).map((a,i)=>[0,.11,r,edge[i],a]),tip);
          }
        }
      }),
    'shell-spirals':design(13,8,41,'Shell|Coil|Lip|First ground|Second ground',
      'f5b141 853849 fff4d2 408681 215c64 3c4041',add=>{
        // Inward Fibonacci squares with a continuous, constant-width spiral.
        for(const [x,y,n,q] of [[8,8,8,2],[8,5,5,3],[10,5,3,0],[10,6,2,1],[9,6,1,2],[9,6,1,3]]){
          const p=at(add,x-6.5,y-4,90*q);
          p(q%2?3:4,[n,0],[n,n],[0,n],arc(n,90,0));
          p(2,arc(n,0,90),arc(n-.22,90,0));
          p(1,arc(n-.22,0,90),arc(n-.79,90,0));
          p(0,[0,0],arc(n-.79,0,90));
        }
      }),
    'scalloped-stars':design(1,1,5.2,'Long points|Short points|Rim|Ground|Stars',
      'f8c347 84b7d1 465795 202f63 fff6de 24204c',add=>{
        at(add)(4,...split(.113,...Array.from({length:9},(_,i)=>i*45-22.5)));
        for(let i=0;i<8;i++){
          const p=at(add,0,0,i*45),r=i%2?.383:.475;
          const a=bow(polar(.239,-22.5),[r,0],-42),b=bow([r,0],polar(.239,22.5),-42);
          const radius=.5/Math.cos(22.5*rad);
          const edge=[polar(radius,-22.5),...(i%2?[[Math.SQRT1_2,0]]:[]),polar(radius,22.5)];
          p(i%2,a,b,arc(.163,22.5,-22.5));
          p(2,arc(.113,-22.5,22.5),arc(.163,22.5,-22.5));
          p(3,...edge,back(b),back(a));
        }
      }),
    'hourglass-waves':design(2,2,8,'First bulbs|Second bulbs|Left folds|Right folds|Waists',
      'a43858 e67d43 ffe8be 6e3c69 eaca8d 4a2b43',add=>{
        for(let y=0;y<2;y++)for(let x=0;x<2;x++){
          const p=at(add,x,y),k=(x+y)%2;
          const left=bow([-.5,-.5],[-.5,.5],k?-115:115);
          const right=bow([.5,-.5],[.5,.5],k?115:-115);
          const cut=([u,v,r,a,b],i,j)=>[u,v,r,a+(b-a)*i,a+(b-a)*j];
          p(2+k,cut(left,0,.425),cut(right,.425,0));
          p(4,cut(left,.425,.575),cut(right,.575,.425));
          p(k,cut(left,.575,1),cut(right,1,.575));
        }
      }),
    'pocket-fans':design(2,1,5.8,'Outer folds|Inner folds|Ribs|Fan pins|Ground',
      'b44242 f4a04c f7df9e 254543 487665 562f31',add=>{
        for(let x=0;x<2;x++){
          const p=at(add,x,0,x?180:0),r=.421;
          const rim=[];
          for(let k=0;k<8;k++){
            const a=180+k*22.5,b=a+22.5;
            const scallop=bow(polar(r,a),polar(r,b),138);
            p((k+x)%2,scallop,arc(.205,b,a));
            p(2,arc(.205,a,b),arc(.081,b,a));
            rim.unshift(back(scallop));
          }
          p(3,...split(.081,...Array.from({length:9},(_,i)=>180+i*22.5)));
          p(4,[-.5,0],[-.5,-.5],[.5,-.5],[.5,0],...rim);
          for(const side of [-1,1]){
            const q=at(add,x,0,x?180:0,side);
            q(3,[0,0],[.222,.408],[.117,.408]);
            q(4,[0,0],[.5,0],[.5,.5],[0,.5],[0,.408],[.222,.408]);
            q(4,[0,0],[.117,.408],[0,.408]);
          }
        }
      })
  };
})();
