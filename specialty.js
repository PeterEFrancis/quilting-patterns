window.specialty = (() => {
  const midpoint = ([x,y],[u,v]) => [(x+u)/2,(y+v)/2];
  const box = (x,y,w,h) => [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const inner = points => points.map((p,i) => midpoint(p,points[(i+1)%4]));

  const snail = {
    width:16, height:16, span:40,
    labels:['Trail 1','Trail 2','Trail 3','Trail 4'],
    build(add) {
      // Reverse the fabric order across block seams so each trail continues.
      for (let row=0; row<2; row++) for (let col=0; col<2; col++) {
        const piece = (pts,i) => add(pts.map(([x,y]) => [4+8*col+x,4+8*row+y]), i ^ col ^ (row*3));
        let corners=box(-1,-1,2,2);
        const mids=inner(corners);
        corners.forEach((p,i) => piece([p,mids[i],[0,0],mids[(i+3)%4]],i));
        // Each round turns the four arms by 45 degrees.
        for (let round=0; round<4; round++) {
          corners=corners.map(([x,y],i) => {
            const [u,v]=corners[(i+1)%4], tip=[x+u,y+v];
            piece([[x,y],tip,[u,v]],i);
            return tip;
          });
        }
      }
    }
  };

  const storm = {
    width:6, height:6, span:30,
    labels:['Long diamonds','Wave 1','Corner diamonds','Wave 2','Center squares'],
    build(add) {
      // Adjacent repeats share the corner units and the long diamonds.
      function inset(points,a,b) {
        const ring=inner(points);
        points.forEach((p,i) => add([p,ring[i],ring[(i+3)%4]], i%2 ? b : a));
        return ring;
      }
      add(inset(box(0,0,2,2),1,3),2);
      add(inset(box(2,0,4,2),3,1),0);
      add(inset(box(0,2,2,4),3,1),0);
      add(inset(inset(box(2,2,4,4),1,3),2,2),4);
    }
  };
  return {snail,storm};
})();
