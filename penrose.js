// de Bruijn pentagrid. A crossing of two grid lines gives one dual rhomb.
// Equal shifts sum to one, preserving fivefold symmetry without triple crossings.
window.penrose=(()=>{
  const dirs=Array.from({length:5},(_,i)=>{
    const a=i*2*Math.PI/5;
    return [-Math.sin(a),Math.cos(a)];
  });
  const shift=.2, ratio=2*Math.cos(2*Math.PI/5);

  // The dual face has five thick rhombs around it exactly when each
  // of the five bounding lines cuts a positive-length edge.
  function star(k,i,j,up){
    const q=n=>up?1+shift-k[n]-(n===i||n===j):k[n]-shift;
    for(let n=0;n<5;n++)
      if(q((n+4)%5)+q((n+1)%5)<=ratio*q(n)) return false;
    return true;
  }

  function visit(left,top,right,bottom,emit){
    // The dual projection expands by 5/2, with rounding error below 2.
    const x0=(left-2)*.4, x1=(right+2)*.4, y0=(top-2)*.4, y1=(bottom+2)*.4;
    const k=new Array(5);
    for(let i=0;i<5;i++){
      const [a,b]=dirs[i];
      const lo=Math.min(a*x0,a*x1)+Math.min(b*y0,b*y1);
      const hi=Math.max(a*x0,a*x1)+Math.max(b*y0,b*y1);
      for(let m=Math.ceil(lo+shift);m<=hi+shift;m++){
        // Clip this grid line to the requested rectangle before crossing it.
        const t=m-shift, u=(a*t-x0)/b,v=(a*t-x1)/b;
        let start=Math.min(u,v),end=Math.max(u,v);
        if(a){
          const p=(y0-b*t)/a,q=(y1-b*t)/a;
          start=Math.max(start,Math.min(p,q));
          end=Math.min(end,Math.max(p,q));
        }
        for(let step=1;step<=2;step++){
          const j=(i+step)%5,[c,d]=dirs[j],det=a*d-b*c;
          const offset=(a*c+b*d)*t+shift;
          for(let n=Math.ceil(offset+start*det);n<=offset+end*det;n++){
            const s=(n-offset)/det,x=a*t-b*s,y=b*t+a*s;
            let X=0,Y=0,sum=0;
            for(let l=0;l<5;l++){
              const [dx,dy]=dirs[l];
              k[l]=l===i?m:l===j?n:Math.ceil(x*dx+y*dy+shift);
              X+=k[l]*dx; Y+=k[l]*dy; sum+=k[l];
            }
            if(X+Math.max(a,0)+Math.max(c,0)<left || X+Math.min(a,0)+Math.min(c,0)>right ||
               Y+Math.max(b,0)+Math.max(d,0)<top || Y+Math.min(b,0)+Math.min(d,0)>bottom) continue;
            const up=sum===3;
            const group=step===2?2:Number(up)+(star(k,i,j,up)?3:0);
            emit([[X,Y],[X+a,Y+b],[X+a+c,Y+b+d],[X+c,Y+d]],group,i+':'+j+':'+m+':'+n,step-1);
          }
        }
      }
    }
  }
  return {visit};
})();
