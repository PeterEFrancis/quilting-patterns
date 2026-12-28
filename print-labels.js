'use strict';
window.PrintLabels=(()=>{
  // Single-line lettering in cap-height units, measured up from the baseline.
  const strokes={
    A:[[[0,0],[.28,1],[.32,1],[.6,0]],[[.1,.35],[.5,.35]]],
    B:[[[0,0],[0,1],[.38,1],[.51,.94],[.57,.83],[.57,.71],[.51,.6],[.38,.53],[0,.53]],[[.38,.53],[.53,.46],[.6,.34],[.6,.19],[.54,.07],[.4,0],[0,0]]],
    C:[[[.6,.86],[.51,.96],[.39,1],[.23,1],[.09,.93],[0,.76],[0,.24],[.09,.07],[.23,0],[.39,0],[.51,.04],[.6,.14]]],
    D:[[[0,0],[0,1],[.28,1],[.45,.95],[.56,.82],[.6,.65],[.6,.35],[.56,.18],[.45,.05],[.28,0],[0,0]]],
    E:[[[.6,1],[0,1],[0,0],[.6,0]],[[0,.52],[.48,.52]]],
    F:[[[.6,1],[0,1],[0,0]],[[0,.52],[.48,.52]]],
    G:[[[.6,.86],[.51,.96],[.39,1],[.23,1],[.09,.93],[0,.76],[0,.24],[.09,.07],[.23,0],[.4,0],[.54,.07],[.6,.2],[.6,.45],[.34,.45]]],
    H:[[[0,0],[0,1]],[[.6,0],[.6,1]],[[0,.5],[.6,.5]]],
    I:[[[0,1],[.6,1]],[[.3,1],[.3,0]],[[0,0],[.6,0]]],
    J:[[[.12,1],[.6,1]],[[.48,1],[.48,.23],[.43,.08],[.31,0],[.17,0],[.06,.06],[0,.17]]],
    K:[[[0,0],[0,1]],[[0,.38],[.6,1]],[[.23,.62],[.6,0]]],
    L:[[[0,1],[0,0],[.6,0]]],
    M:[[[0,0],[0,1],[.3,.43],[.6,1],[.6,0]]],
    N:[[[0,0],[0,1],[.6,0],[.6,1]]],
    O:[[[.22,0],[.07,.08],[0,.24],[0,.76],[.07,.92],[.22,1],[.38,1],[.53,.92],[.6,.76],[.6,.24],[.53,.08],[.38,0],[.22,0]]],
    P:[[[0,0],[0,1],[.38,1],[.53,.93],[.6,.8],[.6,.64],[.53,.51],[.38,.44],[0,.44]]],
    Q:[[[.22,0],[.07,.08],[0,.24],[0,.76],[.07,.92],[.22,1],[.38,1],[.53,.92],[.6,.76],[.6,.24],[.53,.08],[.38,0],[.22,0]],[[.34,.26],[.6,0]]],
    R:[[[0,0],[0,1],[.38,1],[.53,.93],[.6,.8],[.6,.64],[.53,.51],[.38,.44],[0,.44]],[[.31,.44],[.6,0]]],
    S:[[[.58,.88],[.48,.97],[.36,1],[.21,1],[.07,.93],[.01,.81],[.01,.71],[.08,.6],[.22,.54],[.42,.47],[.54,.39],[.6,.28],[.6,.19],[.53,.07],[.4,0],[.21,0],[.07,.06],[0,.16]]],
    T:[[[0,1],[.6,1]],[[.3,1],[.3,0]]],
    U:[[[0,1],[0,.25],[.06,.09],[.2,0],[.4,0],[.54,.09],[.6,.25],[.6,1]]],
    V:[[[0,1],[.3,0],[.6,1]]],
    W:[[[0,1],[.1,0],[.3,.56],[.5,0],[.6,1]]],
    X:[[[0,1],[.6,0]],[[0,0],[.6,1]]],
    Y:[[[0,1],[.3,.53],[.6,1]],[[.3,.53],[.3,0]]],
    Z:[[[0,1],[.6,1],[0,0],[.6,0]]],
    0:[[[.3,0],[.15,.04],[.05,.18],[0,.37],[0,.63],[.05,.82],[.15,.96],[.3,1],[.45,.96],[.55,.82],[.6,.63],[.6,.37],[.55,.18],[.45,.04],[.3,0]]],
    1:[[[.05,.8],[.32,1],[.32,0]],[[0,0],[.6,0]]],
    2:[[[0,.79],[.07,.93],[.21,1],[.39,1],[.53,.93],[.6,.8],[.6,.7],[.54,.57],[0,.06],[0,0],[.6,0]]],
    3:[[[0,.9],[.15,1],[.38,1],[.52,.93],[.58,.81],[.58,.71],[.51,.59],[.37,.52],[.21,.52]],[[.37,.52],[.52,.45],[.6,.32],[.6,.2],[.53,.07],[.39,0],[.16,0],[0,.11]]],
    4:[[[.46,0],[.46,1],[.4,1],[0,.34],[0,.29],[.6,.305]]],
    5:[[[.57,1],[.06,1],[.02,.54],[.17,.6],[.38,.6],[.53,.52],[.6,.39],[.6,.22],[.54,.09],[.39,0],[.16,0],[0,.1]]],
    6:[[[.52,.94],[.39,1],[.24,.99],[.11,.89],[.03,.7],[0,.42],[0,.23],[.06,.09],[.2,0],[.39,0],[.53,.08],[.6,.22],[.6,.35],[.53,.48],[.39,.56],[.21,.56],[.08,.5],[0,.38]]],
    7:[[[0,1],[.6,1],[.6,.94],[.18,0]]],
    8:[[[.2,.53],[.07,.61],[.02,.73],[.02,.82],[.09,.94],[.21,1],[.39,1],[.51,.94],[.58,.82],[.58,.73],[.53,.61],[.4,.53],[.2,.53]],[[.2,.53],[.06,.44],[0,.32],[0,.19],[.07,.07],[.2,0],[.4,0],[.53,.07],[.6,.19],[.6,.32],[.54,.44],[.4,.53]]],
    9:[[[.08,.06],[.21,0],[.36,.01],[.49,.11],[.57,.3],[.6,.58],[.6,.77],[.54,.91],[.4,1],[.21,1],[.07,.92],[0,.78],[0,.65],[.07,.52],[.21,.44],[.39,.44],[.52,.5],[.6,.62]]],
    '.':[[[0,0],[0,.02]]],
    '-':[[[0,.5],[.6,.5]]],
    '/':[[[0,0],[.6,1]]],
    "'":[[[0,.76],[.08,1]]],
    '&':[[[.78,0],[.13,.69],[.10,.82],[.16,.95],[.3,1],[.43,.95],[.48,.82],[.43,.7],[.06,.4],[0,.25],[.07,.08],[.22,0],[.39,.02],[.55,.15],[.78,.52]]],
    '×':[[[0,.8],[.6,.2]],[[0,.2],[.6,.8]]],
    m:[[[0,0],[0,.69]],[[0,.52],[.1,.65],[.22,.69],[.34,.67],[.42,.59],[.45,.47],[.45,0]],[[.45,.52],[.55,.65],[.67,.69],[.79,.67],[.87,.59],[.9,.47],[.9,0]]]
  };
  for(const [ch,base] of [['É','E'],['Ń','N'],['Ö','O']]){
    const accent=ch==='Ö'?[[[.1,.98],[.1,1]],[[.5,.98],[.5,1]]]:[[[.22,.91],[.42,1]]];
    strokes[ch]=strokes[base].map(path=>path.map(([x,y])=>[x,y*.65])).concat(accent);
  }
  const widths={'.':0,"'":.08,'&':.78,m:.9};

  const mm=1e6/25.4; // Clipper units per millimeter
  // Keep raised strokes wider than a 0.4 mm nozzle, even on a tight rim.
  const raised={max:2.2*mm,min:1.8*mm,stroke:.56*mm};
  const inset={max:2*mm/1.2,min:0};
  function line(text,gap){
    let width=0;
    const glyphs=[];
    for(const ch of text){
      if(ch===' '){width+=.45;continue}
      const w=widths[ch]??.6;
      glyphs.push({ch,w,x:width+w/2});
      width+=w+gap;
    }
    width-=gap;
    for(const g of glyphs)g.x-=width/2;
    return {glyphs,width};
  }

  // Expand the label box around an interior point until a side or corner
  // first meets an edge. Try both single-line and stacked dimensions.
  function straight(rings,spot,rows,vertical,style){
    const w=Math.max(...rows.map(r=>r.width))/2+(style===raised ? .2 : .22);
    const h=.82*rows.length-(style===raised ? .1 : 0);
    let scale=style.max;
    function local([X,Y]){
      const x=X-spot.x,y=Y-spot.y;
      return vertical?[y/w,-x/h]:[x/w,y/h];
    }
    for(const ring of rings){
      let [u,v]=local(ring.at(-1));
      for(const p of ring){
        const [x,y]=local(p);
        scale=Math.min(scale,Math.max(Math.abs(x),Math.abs(y)));
        for(const sign of [-1,1]){
          const a=u-sign*v,b=x-sign*y;
          if(a*b<0)scale=Math.min(scale,Math.abs(u+(x-u)*a/(a-b)));
        }
        u=x;v=y;
      }
    }
    if(scale<style.min)return {score:0};
    const glyphs=rows.flatMap((row,i)=>row.glyphs.map(g=>{
      const x=g.x*scale,y=((rows.length-1)/2-i)*1.64*scale;
      return {...g,X:spot.x+(vertical?-y:x),Y:spot.y+(vertical?x:y),u:vertical?0:1,v:vertical?1:0};
    }));
    return {glyphs,scale,score:scale*(vertical?.88:1)};
  }

  // A narrow stencil can have room along the rim but no central label area.
  // Follow an inset of the cutting edge, preferring straight, upright runs.
  function rim(outer,rings,text,best,style){
    const C=ClipperLib,offset=new C.ClipperOffset(2,.02*mm);
    offset.AddPath(outer,C.JoinType.jtRound,C.EndType.etClosedPolygon);
    for(let scale=style.max;scale>Math.max(best.score,.5*mm);scale=Math.max(style.min,scale*.88)){
      const compact=scale===style.min;
      const row=compact?line(text.replace('  ',' ').replace(' mm','mm'),.51):line(text,style===raised ? .64 : .54);
      const paths=[];
      offset.Execute(paths,-.87*scale);
      for(const path of paths){
        let length=0;
        // Walk clockwise so the tops of the letters face the outside.
        path.reverse();
        const edges=path.map((p,i)=>{
          const q=path.at(i-1),x=p.X-q.X,y=p.Y-q.Y,d=Math.hypot(x,y);
          const edge={q,u:x/d,v:y/d,start:length};
          length+=d;
          edge.end=length;
          return edge;
        });
        if(length<(row.width+1)*scale)continue;
        function at(s){
          const t=(s+length)%length;
          const e=edges.find(edge=>edge.end>=t);
          return [e.q.X+e.u*(t-e.start),e.q.Y+e.v*(t-e.start)];
        }
        for(let i=0;i<48;i++){
          const start=i*length/48,glyphs=[];
          let bend=0,extra=0;
          for(const g of row.glyphs){
            const prev=glyphs.at(-1);
            // Leave space between characters on opposite sides of a corner.
            for(let step=0;step<=(style===raised?6:0);step++){
              if(step)extra+=.25*scale;
              if((row.width+1)*scale+extra>length)break;
              const s=start+g.x*scale+extra,[X,Y]=at(s);
              const [a,b]=at(s-.35*scale),[c,d]=at(s+.35*scale);
              const len=Math.hypot(c-a,d-b),u=(c-a)/len,v=(d-b)/len;
              if(len<.65*scale)continue;
              const dot=prev?u*prev.u+v*prev.v:1;
              if(dot<.8){
                if(style===inset||Math.hypot(X-prev.X,Y-prev.Y)<1.75*scale)continue;
                // Prefer a turn between words, keeping each number together.
                if(g.x-prev.x-(g.w+prev.w)/2<.9&&g.ch!=='×'&&prev.ch!=='×')bend+=2;
              }
              bend+=1-dot;
              glyphs.push({...g,X,Y,u,v});
              break;
            }
            if(glyphs.at(-1)===prev)break;
          }
          if(glyphs.length!==row.glyphs.length)continue;
          const dir=glyphs[Math.floor(glyphs.length/2)].u;
          const score=scale*(.92+.075*dir-.055*bend);
          if(score<=best.score)continue;
          // Opposite sides of a concave rim can approach each other.
          if(style===raised&&glyphs.some((g,i)=>glyphs.some((p,j)=>
            j>i+1&&(g.X-p.X)**2+(g.Y-p.Y)**2<(1.55*scale)**2)))continue;
          if(!glyphs.every(g=>clear(g,rings,(g.ch==='m' ? .8 : .75)*scale+(style===raised ? .08*mm : 0))))continue;
          best={glyphs,scale,score};
        }
      }
      if(compact)break;
    }
    return best;
  }

  function clear({X,Y},rings,r){
    let inside=false;
    for(const ring of rings){
      let [a,b]=ring.at(-1);
      for(const [x,y] of ring){
        if((b>Y)!==(y>Y)&&X<a+(x-a)*(Y-b)/(y-b))inside=!inside;
        const u=x-a,v=y-b;
        const t=Math.min(1,Math.max(0,((X-a)*u+(Y-b)*v)/(u*u+v*v)));
        if((X-a-t*u)**2+(Y-b-t*v)**2<r*r)return false;
        a=x;b=y;
      }
    }
    return inside;
  }

  function make({outer,holes},piece,letter,title='',mode='raised',onShort){
    const rings=[outer,...holes].map(r=>r.map(p=>[p.X,p.Y]));
    const spot=PrintShapes.labelPoint(rings);
    const format=n=>String(+n.toFixed(n<1?2:1));
    const w=format(piece.width*25.4),h=format(piece.height*25.4);
    const name=title.toUpperCase().replace(/–/g,'-').replace(/’/g,"'").replace(/[^A-Z0-9ÉŃÖ&'./-]+/g,' ').trim();
    const size=letter+' '+w+'×'+h+' mm';
    const text=name?name+'  '+size:size;
    const layouts=[[text]];
    const stacked=[letter+' mm','W'+w,'H'+h];
    if(name){
      layouts.push([name,size],[name,...stacked]);
      // Wrap long design names at a word boundary on compact pieces.
      const words=name.split(' ');
      for(let i=1;i<words.length;i++){
        const split=[words.slice(0,i).join(' '),words.slice(i).join(' ')];
        layouts.push([...split,size],[...split,...stacked]);
      }
    }else layouts.push(stacked);
    const style=mode==='raised'?raised:inset;
    function fit(choices,around){
      let best={score:0};
      for(const rows of choices){
        const lines=rows.map(s=>line(s,style===raised ? .53 : .4));
        for(const vertical of [false,true]){
          const trial=straight(rings,spot,lines,vertical,style);
          if(trial.score>best.score)best=trial;
        }
      }
      return rim(outer,rings,around,best,style);
    }
    let layout=fit(layouts,text);
    if(!layout.glyphs){
      layout=fit([[size],stacked],size);
      if(!layout.glyphs&&name)layout=fit([[name,letter],[name+' '+letter]],name+' '+letter);
      if(!layout.glyphs)layout=fit([[letter]],letter);
      onShort?.(letter,!!layout.glyphs);
      if(!layout.glyphs)return [];
    }
    const {glyphs,scale}=layout;
    const C=ClipperLib,offset=new C.ClipperOffset(2,.008*scale);
    for(const {ch,w,X,Y,u,v} of glyphs){
      for(const stroke of strokes[ch]){
        const points=stroke.map(([a,b])=>{
          const x=(a-w/2)*scale,y=(b-.5)*scale;
          return {X:Math.round(X+u*x-v*y),Y:Math.round(Y+v*x+u*y)};
        });
        offset.AddPath(points,C.JoinType.jtRound,C.EndType.etOpenRound);
      }
    }
    const tree=new C.PolyTree();
    offset.Execute(tree,(style.stroke??scale*.2)/2);
    return C.JS.PolyTreeToExPolygons(tree);
  }
  return {make};
})();
