'use strict';
window.rice=(()=>{
  // Marjorie Rice, Type 9. Schattschneider, Fig. 8 (34), p. 37.
  // EA is the short edge. With the other four edges of length one,
  // 2A+C = D+2E = 360° gives sin A + sin(2A+E) = 2 sin E.
  const {cos,sin,atan2,asin,hypot,PI}=Math;
  const A=110*PI/180,u=2-cos(2*A),v=sin(2*A);
  const E=PI+atan2(v,u)-asin(sin(A)/hypot(u,v));
  const a=cos(A)+cos(2*A+E),h=2*sin(E);
  const pentagon=[[0,0],[a,0],[a-cos(A),sin(A)],[0,h],[cos(E),sin(E)]];
  const turn=(A+E-PI)/2,c=cos(turn),s=sin(turn);
  const dx=cos(E-turn),dy=-sin(E-turn);
  const width=2*(s*h+c*a),offset=c*h+s*a,height=2*(offset-dy);
  return {'rice-pentagons':{
    width,height,span:13,
    labels:['First slant','Second slant','First reflection','Second reflection'],
    fabric:'1b4361 7bc6b3 e36b45 ffe2a4 395576 192e43',
    source:{publisher:'Doris Schattschneider, Fig. 8 (34)',url:'https://www.polyhedra-world.nc/plane_sym/pentagon_tilings.pdf#page=9'},
    build(add){
      // Reflect each tile across EA, then half-turn both pairs about
      // the midpoint of the segment joining E to its neighboring D.
      for(const k of [1,-1])for(const m of [1,-1])for(const r of [1,-1]){
        const x=(k<0?dx:0)+(r<0?width/2:0);
        const y=(k<0?dy+height:0)+(r<0?k*offset:0);
        add(pentagon.map(([p,q])=>[x+k*(c*p-r*s*m*q),y+k*(r*s*p+c*m*q)]),
          (m<0?2:0)+(r*k<0?1:0));
      }
    }
  }};
})();
