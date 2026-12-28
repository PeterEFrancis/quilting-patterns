'use strict';
window.lattices=(()=>{
  const patterns={},pi=Math.PI;
  // Each pair of crossing lines in the multigrid gives one dual tile.
  // Half-integer offsets keep the center symmetric and avoid triple crossings.
  function multigrid(n,group){
    const dirs=Array.from({length:n},(_,i)=>[Math.cos(i*pi/n),Math.sin(i*pi/n)]);
    // A crossing and its four-step neighborhood are determined by the
    // other four grid residuals, which have only two free coordinates.
    // Lines below separate the possible crossing orders. The decision tree
    // assigns colors satisfying every neighbor constraint across regions.
    const s=Math.sqrt(3);
    const cuts=[
      [12,-6*s,-9+3*s],[12,-8*s,-12+4*s],[12,-8*s,-12+6*s],[12,0,-24+12*s],[12,-12*s,18-12*s],
      [12,-4*s,-18+8*s],[0,12,18-12*s],[12,-6*s,-18+9*s],[12,-4*s,6-6*s],[12,-6*s,3-3*s],
      [12,-8*s,-2*s],[12,-4*s,-6+2*s],[12,-6*s,-6+3*s],[12,-12*s,0],[12,-6*s,-3*s],
      [12,-4*s,6-4*s],[12,-12*s,-6],[12,-8*s,-12+2*s],[12,-6*s,-12+3*s],[0,12,-18+12*s],
      [12,-12*s,-12],[12,-6*s,-3-3*s],[12,-4*s,-6],[12,-8*s,-4*s],[12,-12,6-2*s],
      [12,0,6-2*s],[12,-24,12-6*s],[12,-12,6-4*s],[0,12,-6+2*s],[0,12,6-6*s],
      [12,12,12-12*s],[12,-12,-6+4*s],[12,-6,0],[12,0,6-6*s],[12,-24,-6+6*s],
      [12,12,-6],[12,-12,-6+6*s],[12,-24,6*s],[12,-6,-9+6*s],[12,-24,18-6*s],
      [12,0,6-4*s],[12,12,0],[12,0,-6+4*s],[12,12,18-12*s],[12,0,-6+2*s],
      [12,-6,-3],[12,-12,-6+2*s],[12,-6,9-6*s],[12,-24,-12+6*s],[0,12,-6+6*s],
      [12,-24,-6*s],[12,-12,6-6*s],[12,-24,-18+6*s],[12,-24,6-6*s],[12,0,-6+6*s],
      [0,12,6-2*s],[12,12,-18+12*s],[12,12,6],[0,12,-6+4*s],[0,12,6-4*s],
      [12,-6,3],[12,-12,-18+4*s],[12,-24,-6-6*s],[12,-12,-6-2*s],[12,-24,-24+6*s],
      [0,12,18-8*s],[12,-12,-18+6*s],[12,-12,6-8*s],[12,-6,3-6*s],[12,-6,-6],
      [12,12*s,-6],[12,4*s,-12+4*s],[12,0,-12+6*s],[12,4*s,12-10*s],[12,0,9-6*s],
      [12,12*s,12-12*s],[12,-4*s,6-2*s],[12,-12*s,18-6*s],[12,12*s,-12],[12,0,-3],
      [12,-4*s,-6+4*s],[12,4*s,-2*s],[0,12,-3],[0,12,9-6*s],[0,12,-12+6*s],
      [12,-12*s,6-6*s],[12,4*s,-4*s],[12,-12*s,12-6*s],[12,12*s,-30+12*s],[12,4*s,-12+2*s],
      [12,12*s,6-12*s],[12,-12*s,-12+6*s],[12,-12*s,-6+6*s]
    ];
    // Each branch stores [cut, negative child, positive child]. 0–2 are leaves.
    const branches=[null,null,null,
      [0,2,0],[1,3,0],[2,2,0],[3,1,0],[4,0,2],[5,7,0],[6,8,1],[3,1,9],
      [7,6,10],[8,11,0],[2,2,12],[9,5,13],[0,14,0],[10,15,4],[11,0,16],[12,0,17],
      [13,2,18],[14,19,0],[15,1,0],[12,0,21],[10,0,2],[9,22,23],[16,24,2],[17,2,1],
      [18,2,26],[19,27,2],[20,28,1],[18,1,2],[19,2,30],[21,31,2],[20,32,1],[22,29,33],
      [23,2,34],[16,2,35],[14,25,36],[24,0,2],[25,38,2],[26,0,2],[27,40,0],[28,41,0],
      [29,2,38],[30,43,38],[31,44,2],[32,0,45],[33,46,2],[34,47,2],[28,2,48],[35,42,49],
      [29,2,0],[36,2,0],[37,2,0],[36,53,0],[38,54,2],[39,55,2],[29,2,56],[40,52,57],
      [24,58,0],[32,59,51],[41,2,1],[42,61,2],[40,1,2],[32,1,2],[42,1,2],[43,2,1],
      [38,65,66],[40,67,64],[28,68,63],[24,62,69],[38,0,2],[28,71,2],[36,66,2],[42,73,2],
      [38,74,2],[39,75,2],[29,76,2],[40,77,2],[28,2,78],[41,2,79],[24,80,72],[32,81,2],
      [34,82,70],[35,83,60],[31,84,0],[44,85,50],[45,86,2],[46,87,0],[44,2,0],[42,0,1],
      [38,0,90],[26,91,0],[24,2,92],[25,0,93],[40,1,0],[41,1,95],[47,96,0],[48,0,97],
      [46,98,2],[27,0,99],[31,94,100],[49,0,2],[50,0,2],[51,0,103],[51,0,2],[42,104,105],
      [47,2,106],[52,2,107],[46,0,108],[32,102,109],[46,2,0],[27,2,111],[53,2,112],[54,2,113],
      [32,114,0],[25,115,110],[55,116,2],[48,2,0],[47,2,0],[55,2,119],[42,2,1],[40,2,1],
      [41,122,1],[56,1,2],[42,1,124],[47,125,123],[55,121,126],[53,127,120],[41,122,2],[56,122,2],
      [49,2,130],[42,2,131],[47,2,132],[52,2,133],[55,134,2],[41,135,2],[53,129,136],[46,128,137],
      [32,2,138],[27,0,139],[25,118,140],[31,0,141],[57,117,142],[58,143,101],[44,144,0],[45,145,89],
      [59,146,88],[60,39,147],[61,1,0],[62,1,149],[63,1,150],[64,1,0],[65,0,152],[62,153,0],
      [64,2,0],[33,0,155],[43,2,0],[66,1,0],[67,158,2],[50,158,159],[43,160,1],[68,161,157],
      [33,0,162],[65,156,163],[55,164,2],[63,165,154],[52,2,166],[41,151,167],[69,2,168],[70,0,1],
      [71,1,2],[72,1,171],[73,172,2],[74,1,173],[75,1,174],[76,1,174],[77,176,175],[78,177,2],
      [29,1,178],[78,1,2],[29,1,180],[72,2,1],[74,2,182],[73,182,1],[75,183,184],[29,185,180],
      [79,186,181],[80,179,187],[33,188,2],[81,170,189],[82,0,190],[83,2,0],[84,192,0],[79,193,2],
      [71,2,0],[8,2,195],[33,0,196],[85,197,0],[11,194,198],[11,0,2],[80,0,200],[79,201,2],
      [81,202,199],[86,0,2],[78,204,2],[29,205,2],[87,206,2],[79,1,0],[82,208,1],[86,0,1],
      [78,0,210],[15,2,211],[88,2,1],[71,2,213],[73,214,213],[75,0,215],[15,2,216],[29,217,212],
      [79,1,218],[82,208,219],[87,220,209],[33,221,207],[81,1,222],[89,0,2],[90,224,1],[29,0,225],
      [87,226,0],[91,227,0],[33,0,228],[11,223,229],[70,203,230],[92,191,231]
    ];
    function twelvefold(i,j,k,x,y){
      const start=j-i>3?j:i,step=Math.min(j-i,6-j+i);
      const distance=l=>{
        const n=(start+l)%6,[a,b]=dirs[n];
        return (x*a+y*b-k[n])*(start+l<6?1:-1);
      };
      let u=distance(step===2?1:2),v=distance(step===3?1:3);
      // Opposite crossings agree. A square is also invariant under quarter turns.
      if(u<0){u=-u;v=-v}
      if(step===3&&v<0)[u,v]=[.5+v,.5-u];
      let node=step===1?(v>0?20:37):step===2?(u-v<.5?148:169):232;
      while(node>2){
        const [cut,lo,hi]=branches[node],[a,b,c]=cuts[cut];
        node=a*u+b*v+c>0?hi:lo;
      }
      return (node+start)%3;
    }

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
            // In the octagonal grid, crossings within each pair of families
            // are isolated. Between pairs, successive crossings flip parity.
            const minimum=n===4?((i>>1)===(j>>1)?2:(k[0]+k[1]+k[2]+k[3])&1):twelvefold(i,j,k,x,y);
            emit(points,group(i,j,kind,k,points),i+':'+j+':'+u+':'+v,kind,kind,minimum);
          }
      }
    };
  }

  patterns['ammann-beenker']={
    minimum:{count:3},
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
    minimum:{count:3},
    span:20,labels:['Squares','Broad diamonds','Broad shadows','Narrow diamonds','Narrow shadows'],
    shapeLabels:['Square','60° rhomb','30° rhomb'],fabric:'f8e8c2 983856 d66952 26616d 50a69b 3a2a40',
    visit:multigrid(6,(i,j,kind)=>kind===0?0:kind===1?1+i%2:3+((i+j)%4===1?0:1))
  };

  // Crossing two Fibonacci words gives three different rectangular templates.
  patterns['fibonacci-lattice']={
    minimum:{count:2},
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
          emit([[x,y],[u,y],[u,v],[x,v]],g,i+':'+j,kind,kind,(i+j)&1);
        }
      }
    }
  };
  return patterns;
})();
