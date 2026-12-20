// Phông gỗ, khung ảnh, cửa sổ và ghế chỉ vẽ một lần ở hệ tọa độ 960 × 600.
function room(c, photo) {
  const rect = (a,b,w,h,color,r=0) => {
    c.fillStyle = color;
    c.beginPath(); c.roundRect(a,b,w,h,r); c.fill();
  };
  const oval = (a,b,x,y,color,rot=0) => {
    c.fillStyle = color; c.beginPath(); c.ellipse(a,b,x,y,rot,0,2*Math.PI); c.fill();
  };
  const wood = (a,b,w,h) => {
    rect(a,b,w,h,'#2d1313',3); rect(a+2,b+1,w-4,h-5,'#80402a',3);
    rect(a+3,b+2,w-6,3,'#ce7951',2);
    for (let i=0;i<5;i++) rect(a+10+i*11,b+6+(h-13)*i/5,Math.max(0,w-80-i*4),1.5,'#4b1f1866');
  };
  const garland = (start,y,width,drop) => {
    for(let i=0; i<=width; i+=4){
      const x=start+i, b=y+drop*Math.sin(i*Math.PI/width);
      oval(x,b,16,5,['#0c2626','#204b3d','#34664a'][i%3],Math.sin(i)*.8);
      if(i%32===0) {
        glow(c,x,b+7,26,'#ffad3388');
        oval(x,b+7,4,5,'#fff4a1');
      } else if(i%44===0) oval(x,b+9,8,9,'#c5382b');
    }
  };
  const wall = c.createLinearGradient(0,0,0,600);
  wall.addColorStop(0,'#1c1119'); wall.addColorStop(.65,'#834024'); wall.addColorStop(1,'#1e1016');
  rect(0,0,960,600,wall);
  for(let i=0;i<960;i+=52) {
    rect(i,0,3,445,'#230e1666'); rect(i+3,0,2,445,'#ee9d5530');
    oval(i+20,134+i%147,3,34,'#1a0b1622',.02);
  }
  wood(0,424,960,38);
  for(let i=0;i<6;i++) wood(-5,454+i*31,970,32);
  oval(492,554,420,69,'#401520');
  oval(492,551,390,59,'#a2492e'); oval(492,551,364,53,'#641c27');
  for(let i=0;i<56;i++) oval(492+375*Math.cos(i*.1122),551+56*Math.sin(i*.1122),6,2,'#e59552');
  // Cửa sổ đêm và đồi thông
  rect(28,45,248,307,'#25131a',26); rect(36,53,232,290,'#945130',21);
  const sky=c.createLinearGradient(0,68,0,323);
  sky.addColorStop(0,'#122246'); sky.addColorStop(1,'#658bb9');
  c.save(); rect(48,65,208,262,sky,12); c.clip();
  oval(193,119,26,26,'#fff1c6'); glow(c,193,119,62,'#f9eac866');
  oval(144,337,200,80,'#b0cbdd');
  for(let i=0;i<13;i++){
    const x=44+i*18, y=275+Math.sin(i)*16, h=38+(i*37)%92;
    c.fillStyle=i%2?'#153556':'#28496a';
    for(let j=0;j<3;j++){
      c.beginPath(); c.moveTo(x,y-h+j*h*.22); c.lineTo(x+h*(.16+j*.05),y-h*.52+j*h*.25);
      c.lineTo(x-h*(.16+j*.05),y-h*.52+j*h*.25); c.fill();
    }
  }
  oval(190,340,200,48,'#d8e2ef'); c.restore();
  rect(146,56,12,280,'#4b2925');rect(40,184,225,12,'#472525');wood(20,333,264,24);
  garland(32,42,242,32);
  // Gạch lò và đường vòm
  for(let j=0;j<12;j++) for(let i=0;i<5;i++){
    const x=290+i*78+(j%2?0:-23), y=j*40;
    rect(x,y,75,37,['#713325','#5a2b27','#864633','#66312c'][(i+j*3)%4],5);
    rect(x+3,y+2,68,2,'#ffb96936',1);
  }
  glow(c,468,272,296,'#ff87368c');
  rect(307,228,339,230,'#713524',[145,145,0,0]);
  rect(333,254,287,202,'#210f14',[120,120,0,0]);
  for(let i=0;i<13;i++){
    c.save();c.translate(477,376);c.rotate((i-6)*.231);
    rect(-15,-155,30,37,i%2?'#ae5733':'#92432b',4);c.restore();
  }
  wood(254,189,454,34); wood(271,219,413,14);
  wood(271,451,413,32);wood(258,477,439,19);
  garland(277,209,195,24);garland(474,209,197,24);
  for(const x of [325,361,592,628]){
    const y=x%5?158:144;
    rect(x,y,15,189-y,'#ffe2aa',4);oval(x+7,y-8,4,9,'#fff2b1');
    glow(c,x+7,y-7,48,'#ffc343a6');
  }
  rect(410,36,134,152,'#351615',5); rect(415,40,124,143,'#d1944a',4);
  rect(420,45,114,133,'#632a1d');rect(424,49,106,125,'#f9d99a');
  if(photo){
    const z=Math.max(92/photo.width,111/photo.height), w=92/z,h=111/z;
    c.drawImage(photo,(photo.width-w)/2,(photo.height-h)/2,w,h,431,56,92,111);
  }else{
    c.save(); rect(431,56,92,111,'#224656'); c.clip();
    oval(492,88,17,17,'#ffd896'); oval(476,165,68,38,'#e4edf8'); c.restore();
  }
  // Đèn đọc sách và ghế bành
  rect(831,118,8,287,'#46211d');oval(835,436,48,11,'#45231c');
  c.fillStyle='#f7af54';c.beginPath();c.moveTo(790,64);c.lineTo(880,64);c.lineTo(918,160);c.lineTo(752,160);c.fill();
  oval(835,160,83,10,'#ffe39c');glow(c,835,160,152,'#ffb34999');
  oval(812,499,148,29,'#260d15ab');
  for(const x of [719,881])rect(x,449,23,60,'#39161b',6);
  rect(724,209,176,219,'#56111a',60);rect(726,205,170,213,'#9d3230',57);
  rect(742,223,136,165,'#7f2225',45);
  for(const x of [777,841]) for(const y of [262,302]) oval(x,y,5,6,'#53131b');
  rect(706,375,196,89,'#691923',31);rect(704,360,204,59,'#b44834',30);
  for(const x of [684,868]) {
    rect(x,341,59,115,'#84222a',30);oval(x+29,348,32,23,'#c04a35');
  }
  c.save();c.translate(805,337);c.rotate(-.23);rect(-45,-43,90,83,'#266050',16);
  for(let i=-30;i<42;i+=22){rect(i,-43,6,83,'#ffda8059');rect(-45,i,90,5,'#ffda8059');}
  c.restore();
  // Củi dự trữ
  for(let i=0;i<7;i++){
    const x=72+i%4*49+(i>3?23:0), y=i>3?403:446;
    oval(x+10,y-8,36,27,'#481e1d');oval(x,y,26,26,'#b3643b');
    oval(x,y,18,18,'#974628');oval(x,y,13,13,'#c87b46');oval(x-1,y+1,5,6,'#904226');
  }
  for(let i=0;i<14;i++)oval(367+i*17,445-(i%3)*4,18,8,i%3?'#ab3820':'#ff9b2c');
  for(const dir of [1,-1]){
    c.save();c.translate(477,428);c.rotate(dir*.18);rect(-115,-7,230,27,'#431b17',10);
    rect(-109,-7,218,5,'#d65a25',3);c.restore();
  }
}

function glow(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}

export class Hearth {
  constructor(canvas, photo, calm) {
    this.calm = calm;
    const k = Math.min(1.75, (innerWidth * devicePixelRatio) / 960 + .35);
    const base = this.base = document.createElement('canvas');
    canvas.width = base.width = 960*k; canvas.height = base.height = 600*k;
    const bg = base.getContext('2d'); bg.scale(k,k); room(bg,photo);
    this.c=canvas.getContext('2d'); this.c.scale(k,k);
  }

  draw(time) {
    if (this.done || time < (this.next || 0)) return;
    this.next = time + .035;
    const c=this.c, t=this.calm ? 1 : time;
    const power=Math.min(1, .035+time*time*1.4), light=Math.min(1,Math.max(0,(time-.5)/1.85));
    c.clearRect(0,0,960,600);c.globalAlpha=light;
    c.drawImage(this.base,0,0,960,600);
    for(let i=0;i<60;i++){
      const x=54+(i*31)%195+Math.sin(i+t)*4, y=76+(i*71+t*(16+i%24))%237;
      if(x>143&&x<162||y>181&&y<199)continue;
      c.fillStyle='#fff';c.beginPath();c.arc(x,y,1+i%3*.6,0,Math.PI*2);c.fill();
    }
    c.globalAlpha=1;
    glow(c,476,409,power*(290+14*Math.sin(t*6)),'#ff8026a3');
    for(let i=0;i<12;i++){
      const x=476+power*(i-5.5)*14, y=423, dx=power*Math.sin(t*5+i)*23;
      const h=power*(125-11*Math.abs(i-5)+21*Math.sin(7*t+i*12.8)+12*Math.sin(i*4+t*11));
      const w=power*27;
      const g=c.createLinearGradient(x,y-h,x,y);
      g.addColorStop(0,'#ff632b');g.addColorStop(.53,'#ffb52b');g.addColorStop(1,'#fff6b5');
      c.beginPath();c.moveTo(x-w,y);
      c.bezierCurveTo(x-w*1.4,y-h*.4,x+dx,y-h*.56,x+dx*.55,y-h);
      c.bezierCurveTo(x+w+dx,y-h*.42,x+w*1.6,y-h*.31,x+w*.62,y);
      c.fillStyle=g;c.fill();
    }
    glow(c,476,413,power*85,'#fff299');
    if(this.calm && light===1) this.done=true;
  }
}
