window.curved = {
  drunkard: {
    width:4, height:4, span:12,
    labels:['Dark curve','Light curve','Background','Accent'],
    build(add){
      const Path=add.Path||Path2D;
      const turns=['2312','1201','0130','3023'];
      for(let y=0;y<4;y++) for(let x=0;x<4;x++){
        const rotation=turns[y][x]*Math.PI/2;
        const c=Math.cos(rotation),s=Math.sin(rotation);
        const xx=x+.5-(c-s)/2,yy=y+.5-(s+c)/2;
        const color=[3,1,0,0][(x+y)%4],reverse=(x-y+4)%4>=2;
        const quarter=new Path(),frame=new Path();
        quarter.moveTo(xx,yy);
        quarter.arc(xx,yy,.73,rotation,rotation+Math.PI/2);
        quarter.closePath();
        frame.moveTo(xx+c,yy+s);
        frame.lineTo(xx+c-s,yy+c+s);
        frame.lineTo(xx-s,yy+c);
        frame.arc(xx,yy,.73,rotation+Math.PI/2,rotation,true);
        frame.closePath();
        add(quarter,reverse?2:color);
        add(frame,reverse?color:2);
      }
    }
  },
  coat: {
    width:3, height:Math.sqrt(3), span:10,
    labels:['Horizontal petals','Flower rings','Background','Falling petals','Rising petals'],
    build(add){
      const Path=add.Path||Path2D;
      const h=Math.sqrt(3)/2;
      // An equilateral triangle shares a circular seam with each neighboring petal.
      function seam(path,[x,y],[u,v]){
        const angle=Math.atan2(v-y,u-x);
        path.arc((x+u)/2+h*(v-y),(y+v)/2-h*(u-x),1,
          angle+2*Math.PI/3,angle+Math.PI/3,true);
      }
      function piece(points,color){
        const path=new Path();
        points.forEach((point,i)=>seam(path,point,points[(i+1)%points.length]));
        path.closePath();
        add(path,color);
      }
      for(let j=0;j<2;j++) for(let i=0;i<3;i++){
        const x=i+j/2,y=j*h,phase=(i-j+3)%3;
        const a=[x,y],b=[x+1,y],c=[x+.5,y+h],d=[x+1.5,y+h];
        piece([a,b,c],2);
        piece([b,d,c],2);
        piece([a,b],phase===1?1:0);
        piece([a,c],phase===2?1:3);
        piece([b,c],phase===0?1:4);
      }
    }
  }
};
