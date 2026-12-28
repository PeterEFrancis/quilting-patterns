'use strict';
// In the pentagrid construction, the first and third vertices span the
// long diagonal of a thick rhomb and the short diagonal of a thin rhomb.
window.robinson={
  'robinson-triangles':{
    minimum:{count:2,index:(group,id)=>Number(id.endsWith('b'))},
    span:12,labels:['Wide left','Wide right','Narrow left','Narrow right','Star centers'],
    shapeLabels:['Obtuse triangle','Acute triangle'],
    fabric:'295469 6cacaf d86346 ffd79b 972e50 2d3347',
    source:{publisher:'Tilings Encyclopedia',url:'https://tilings.math.uni-bielefeld.de/substitution/robinson-triangle/'},
    visit(left,top,right,bottom,emit){
      penrose.visit(left,top,right,bottom,([a,b,c,d],group,id,kind)=>{
        emit([a,b,c],group>=3?4:2*kind,id+'a',kind);
        emit([a,d,c],2*kind+1,id+'b',kind);
      });
    }
  }
};
