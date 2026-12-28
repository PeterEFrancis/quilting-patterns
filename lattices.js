'use strict';
window.lattices=(()=>{
  const patterns={},pi=Math.PI;
  // Each pair of crossing lines in the multigrid gives one dual tile.
  // Half-integer offsets keep the center symmetric and avoid triple crossings.
  function multigrid(n,group){
    const dirs=Array.from({length:n},(_,i)=>[Math.cos(i*pi/n),Math.sin(i*pi/n)]);
    return (left,top,right,bottom,emit)=>{
      // Dual coordinates are n/2 times the crossing position, plus a sum
      // of n rounding errors of at most half an edge each.
      const bounds=dirs.map(([a,b])=>{
        const mid=(a*(left+right)+b*(top+bottom))/n;
        const radius=(Math.abs(a)*(right-left)+Math.abs(b)*(bottom-top))/n+1;
        return [Math.ceil(mid-radius-.5),Math.floor(mid+radius-.5)];
      });
      const k=[];
      for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
        const [a,b]=dirs[i],[c,d]=dirs[j],det=a*d-b*c;
        const step=Math.min(j-i,n-j+i),kind=n/2-step;
        for(let u=bounds[i][0];u<=bounds[i][1];u++)
          for(let v=bounds[j][0];v<=bounds[j][1];v++){
            const x=((u+.5)*d-(v+.5)*b)/det,y=((v+.5)*a-(u+.5)*c)/det;
            if(x*n/2<left-n/2||x*n/2>right+n/2||y*n/2<top-n/2||y*n/2>bottom+n/2)continue;
            let X=0,Y=0;
            for(let l=0;l<n;l++){
              const [dx,dy]=dirs[l];
              k[l]=l===i?u:l===j?v:Math.round(x*dx+y*dy);
              X+=k[l]*dx;Y+=k[l]*dy;
            }
            const points=[[X,Y],[X+a,Y+b],[X+a+c,Y+b+d],[X+c,Y+d]];
            emit(points,group(i,j,kind,k,points),i+':'+j+':'+u+':'+v,kind);
          }
      }
    };
  }

  patterns['ammann-beenker']={
    span:17,labels:['Upright squares','Tilted squares','First rhombs','Second rhombs','Eight-point stars'],
    shapeLabels:['Square','45° rhomb'],fabric:'183956 2c6c86 7bc5b3 fde9bc ef7454 122f45',
    visit:multigrid(4,(i,j,kind,k,points)=>{
      if(!kind)return i;
      // An eight-way vertex projects into the central octagon in internal space.
      function star(vertex){
        const [x,y]=points[vertex];
        const a=Math.abs(2*(k[0]+Number(i===0&&(vertex===1||vertex===2)))-x);
        const b=Math.abs(2*(k[2]+Number(i===2&&(vertex===1||vertex===2))+Number(j===2&&vertex>=2))-y);
        return Math.max(a,b,(a+b)/Math.SQRT2)<(Math.SQRT2-1)/2;
      }
      const end=j-i===1?0:1;
      return star(end)||star(end+2)?4:2+i%2;
    })
  };
  patterns['twelvefold-rhombs']={
    span:20,labels:['Squares','Broad diamonds','Broad shadows','Narrow diamonds','Narrow shadows'],
    shapeLabels:['Square','60° rhomb','30° rhomb'],fabric:'f8e8c2 983856 d66952 26616d 50a69b 3a2a40',
    visit:multigrid(6,(i,j,kind)=>kind===0?0:kind===1?1+i%2:3+((i+j)%4===1?0:1))
  };

  // Crossing two Fibonacci words gives three different rectangular templates.
  patterns['fibonacci-lattice']={
    span:23,labels:['Large squares','Verticals','Horizontals','Small squares','Accent squares'],
    shapeLabels:['Large square','Rectangle','Small square'],fabric:'286073 69b198 f5c258 feede0 e86855 263849',
    visit(left,top,right,bottom,emit){
      const phi=(1+Math.sqrt(5))/2,mean=1+1/(phi*phi);
      const boundary=i=>i+Math.floor(i/phi+.5)/phi;
      for(let j=Math.floor(top/mean)-1;j<=Math.ceil(bottom/mean);j++){
        const y=boundary(j),v=boundary(j+1),short=v-y<1.5;
        for(let i=Math.floor(left/mean)-1;i<=Math.ceil(right/mean);i++){
          const x=boundary(i),u=boundary(i+1),narrow=u-x<1.5;
          const kind=Number(narrow)+Number(short);
          const g=kind===0?((i+j)&1?4:0):kind===2?3:narrow?1:2;
          emit([[x,y],[u,y],[u,v],[x,v]],g,i+':'+j,kind);
        }
      }
    }
  };
  return patterns;
})();
