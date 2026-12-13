// Where quote requests go once the site is live (Formspree or FormSubmit address). Empty = not connected yet.
window.ARK_FORM_ENDPOINT = window.ARK_FORM_ENDPOINT || '';
(function(){
  var root=document.documentElement; root.classList.add('js');
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(id){return document.getElementById(id);};
  $('yr').textContent=new Date().getFullYear();
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}


  // menu
  var mb=$('menuBtn'),nav=$('nav');
  mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu';});
  nav.addEventListener('click',function(e){if(e.target.closest('a')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.textContent='Menu';}});

  // hero: a power plant drawn as a slowly turning 3D wireframe
  (function(){
    var cv=$('scene'),ctx=cv.getContext('2d'),hero=$('hero'),W,H,DPR,S=1,ox=0,oy=0,run=true,t=0,mx=0,my=0,tx=0,ty=0,wide=true;
    var SEG=[]; // [x1,y1,z1,x2,y2,z2,kind] kind 0=structure 1=grid 2=detail
    function L(a,b,k){SEG.push([a[0],a[1],a[2],b[0],b[1],b[2],k||0]);}
    function poly(pts,k,close){for(var i=0;i<pts.length-1;i++)L(pts[i],pts[i+1],k);if(close)L(pts[pts.length-1],pts[0],k);}
    function circ(x,y,z,r,n){var p=[];for(var i=0;i<n;i++){var a=i/n*Math.PI*2;p.push([x+r*Math.cos(a),y,z+r*Math.sin(a)]);}return p;}
    // ground grid
    for(var gx=-6;gx<=6;gx+=.6)L([gx,0,-3.2],[gx,0,3.2],1);
    for(var gz=-3.2;gz<=3.21;gz+=.6)L([-6,0,gz],[6,0,gz],1);
    // cooling towers: hyperboloids drawn by their two families of straight rulings
    function tower(x,z,h,rb,rt,n){
      var tw=1.05;for(var i=0;i<n;i++){var a=i/n*Math.PI*2;
        L([x+rb*Math.cos(a),0,z+rb*Math.sin(a)],[x+rt*Math.cos(a+tw),h,z+rt*Math.sin(a+tw)]);
        L([x+rb*Math.cos(a),0,z+rb*Math.sin(a)],[x+rt*Math.cos(a-tw),h,z+rt*Math.sin(a-tw)],2);}
      poly(circ(x,0,z,rb,48),0,true);poly(circ(x,h,z,rt,48),0,true);poly(circ(x,h-.05,z,rt*1.0,48),2,true);
      TOPS.push([x,h,z,rt]);
    }
    var TOPS=[];
    tower(2.6,-1.2,3.1,1.05,.66,26);
    tower(4.4,.2,2.7,.92,.58,22);
    // chimney stack with bands
    (function(x,z,h,r){var n=14;for(var i=0;i<n;i++){var a=i/n*Math.PI*2;L([x+r*1.25*Math.cos(a),0,z+r*1.25*Math.sin(a)],[x+r*Math.cos(a),h,z+r*Math.sin(a)]);}
      for(var y=0;y<=h;y+=h/9){var rr=r*1.25-(r*.25)*(y/h);poly(circ(x,y,z,rr,24),y>h*.8?0:2,true);}TOPS.push([x,h,z,r,1]);})(.6,-1.9,4.4,.2);
    // turbine hall with a sawtooth roof
    (function(x0,x1,z0,z1,h){var c=[[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]];poly(c,0,true);
      var top=c.map(function(p){return [p[0],h,p[2]];});poly(top,0,true);c.forEach(function(p,i){L(p,top[i]);});
      var n=6,dx=(x1-x0)/n;for(var i=0;i<n;i++){var xa=x0+i*dx,xb=xa+dx;L([xa,h,z0],[xa,h+.42,z0]);L([xa,h+.42,z0],[xb,h,z0]);L([xa,h,z1],[xa,h+.42,z1],2);L([xa,h+.42,z1],[xb,h,z1],2);L([xa,h+.42,z0],[xa,h+.42,z1],2);}
      for(var w=0;w<10;w++){var xw=x0+.15+w*(x1-x0-.3)/9;L([xw,.35,z1],[xw,h-.25,z1],2);}
      L([x0,h*.55,z1],[x1,h*.55,z1],2);})(-2.2,.2,-1.1,.9,1.35);
    // boiler house, taller block
    (function(x0,x1,z0,z1,h){var c=[[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]];poly(c,0,true);var top=c.map(function(p){return [p[0],h,p[2]];});poly(top,0,true);c.forEach(function(p,i){L(p,top[i]);});
      for(var y=.4;y<h;y+=.4)L([x0,y,z1],[x1,y,z1],2);})(.35,1.45,-1.0,.6,2.3);
    // storage tanks with domed roofs
    function tank(x,z,r,h){var n=16;for(var i=0;i<n;i++){var a=i/n*Math.PI*2;L([x+r*Math.cos(a),0,z+r*Math.sin(a)],[x+r*Math.cos(a),h,z+r*Math.sin(a)],i%2?2:0);}
      poly(circ(x,0,z,r,32),0,true);poly(circ(x,h,z,r,32),0,true);poly(circ(x,h*.5,z,r,32),2,true);
      for(var k=0;k<4;k++){var a=k/4*Math.PI,pts=[];for(var j=0;j<=12;j++){var b=j/12*Math.PI;pts.push([x+r*Math.cos(b)*Math.cos(a),h+r*.35*Math.sin(b),z+r*Math.cos(b)*Math.sin(a)]);}poly(pts,2);}}
    tank(-4.3,-1.3,.62,1.0);tank(-4.3,.4,.62,1.0);tank(-3.0,1.7,.45,.8);
    // pipe rack from the tanks into the hall
    var PIPE=[[-3.6,.62,-.45],[-2.9,.62,-.45],[-2.2,.62,-.45]];
    for(var px=-3.65;px<=-2.2;px+=.36){L([px,0,-.62],[px,.75,-.62],0);L([px,0,-.28],[px,.75,-.28],0);L([px,.75,-.62],[px,.75,-.28],2);}
    [.55,.66].forEach(function(y,i){poly([[-3.75,y,-.45+i*.1],[-2.2,y,-.45+i*.1]],0);});
    poly([[-3.7,.66,-.35],[-3.7,.66,.4],[-3.75,.6,.4]],2);
    // flow pulse along the pipe rack, then up into the hall
    var ROUTE=[[-3.75,.55,-.45],[-2.2,.55,-.45],[-1.4,.55,-.45],[-1.4,1.35,-.45]];
    function routeAt(f){var d=[],tot=0;for(var i=0;i<ROUTE.length-1;i++){var a=ROUTE[i],b=ROUTE[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);d.push(l);tot+=l;}var s=f*tot;for(i=0;i<d.length;i++){if(s<=d[i]){var a=ROUTE[i],b=ROUTE[i+1],k=s/d[i];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];}s-=d[i];}return ROUTE[ROUTE.length-1];}
    // steam: drifting points above the towers and stack
    var STEAM=[];TOPS.forEach(function(tp){for(var i=0;i<(tp[4]?14:34);i++)STEAM.push({o:tp,ph:Math.random(),a:Math.random()*Math.PI*2,r:Math.random()});});
    var CY=1.5; // look at the middle of the plant
    function proj(x,y,z,ry,rx){var c=Math.cos(ry),s=Math.sin(ry);var x1=x*c-z*s,z1=x*s+z*c;y-=CY;c=Math.cos(rx);s=Math.sin(rx);var y1=y*c-z1*s,z2=y*s+z1*c;var f=16/(16+z2);return [ox+x1*S*f,oy-y1*S*f,z2];}
    var YAW=-.62,PITCH=.36;
    function fit(){ // scale the plant to the free area beside the text
      var col=hero.querySelector('.hero-in>div'),cr=col?col.getBoundingClientRect().right-hero.getBoundingClientRect().left:0,bx=Math.max(W*.43,cr+24);var box=W>=900?{x:bx,y:H*.03,w:W-bx-8,h:H*.88}:{x:8,y:20,w:W-16,h:Math.min(W*.8,520)-20};
      S=1;ox=0;oy=0;var mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;
      SEG.forEach(function(g){if(g[6]===1)return;[[g[0],g[1],g[2]],[g[3],g[4],g[5]]].forEach(function(p){var q=proj(p[0],p[1],p[2],YAW,PITCH);mnx=Math.min(mnx,q[0]);mxx=Math.max(mxx,q[0]);mny=Math.min(mny,q[1]);mxy=Math.max(mxy,q[1]);});});
      S=Math.min(box.w/(mxx-mnx),box.h/(mxy-mny+1.4))*.94;ox=box.x+box.w/2-(mnx+mxx)/2*S;oy=box.y+box.h/2-(mny+mxy)/2*S+S*.35;
    }
    var SLOW=innerWidth<900,last=0,ready=false;function size(){SLOW=innerWidth<900;DPR=Math.min(window.devicePixelRatio||1,SLOW?1.5:2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);fit();}
    var B=[[],[],[],[],[],[]];
    function frame(now){
      if(now&&SLOW&&now-last<31){if(run&&!RM)requestAnimationFrame(frame);return;}var dt=now&&last?Math.min(.05,(now-last)/1000):.016;if(now)last=now;
      tx+=(mx-tx)*.04;ty+=(my-ty)*.04;
      var ry=YAW+Math.sin(t*.12)*.16+tx*.35,rx=PITCH+ty*.12;
      ctx.clearRect(0,0,W,H);
      for(var b=0;b<6;b++)B[b].length=0;
      for(var i=0;i<SEG.length;i++){var g=SEG[i],p=proj(g[0],g[1],g[2],ry,rx),q=proj(g[3],g[4],g[5],ry,rx),z=(p[2]+q[2])/2;
        var near=z<-1.2?2:z<1.2?1:0;B[g[6]===1?3+(near>0?1:0):g[6]===2?(near>1?1:0):near].push(p[0],p[1],q[0],q[1]);}
      var st=[['rgba(214,168,79,.28)',.8],['rgba(214,168,79,.5)',.9],['rgba(214,168,79,.85)',1.1],['rgba(169,180,194,.06)',.7],['rgba(169,180,194,.12)',.7]];
      // draw order: grid, then far to near structure
      [3,4,0,1,2].forEach(function(k){var a=B[k];if(!a.length)return;ctx.beginPath();for(var n=0;n<a.length;n+=4){ctx.moveTo(a[n],a[n+1]);ctx.lineTo(a[n+2],a[n+3]);}ctx.strokeStyle=st[k][0];ctx.lineWidth=st[k][1];ctx.stroke();});
      // steam
      STEAM.forEach(function(s){var life=(s.ph+t*(s.o[4]?.05:.035))%1,o=s.o,rr=o[3]*(.5+life*1.6)*s.r,y=o[1]+life*(o[4]?1.6:2.2),x=o[0]+Math.cos(s.a)*rr+life*life*1.2,z=o[2]+Math.sin(s.a)*rr;var p=proj(x,y,z,ry,rx);var al=(1-life)*Math.min(1,life*6)*.5;ctx.fillStyle='rgba(232,236,241,'+al.toFixed(3)+')';ctx.beginPath();ctx.arc(p[0],p[1],(.8+life*2.2)*S/60,0,6.283);ctx.fill();});
      // flow pulse
      for(var k=0;k<3;k++){var f=((t*.09)+k/3)%1,p=proj.apply(null,routeAt(f).concat([ry,rx]));var gr=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],S/9);gr.addColorStop(0,'rgba(230,191,114,.95)');gr.addColorStop(1,'rgba(230,191,114,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p[0],p[1],S/9,0,6.283);ctx.fill();}
      if(run&&!RM&&ready){t+=dt;requestAnimationFrame(frame);}
    }
    size();frame();
    function go(){ready=true;if(run&&!RM)requestAnimationFrame(frame);}
    if(document.readyState==='complete')setTimeout(go,400);else addEventListener('load',function(){setTimeout(go,400);});
    addEventListener('resize',function(){size();if(!run||RM||!ready)frame();});
    hero.addEventListener('pointermove',function(e){var b=hero.getBoundingClientRect();mx=(e.clientX-b.left)/b.width-.5;my=(e.clientY-b.top)/b.height-.5;});
    if('IntersectionObserver' in window&&!RM){new IntersectionObserver(function(es){var v=es[0].isIntersecting&&!document.hidden;if(v&&!run&&ready){run=true;requestAnimationFrame(frame);}run=v;}).observe(hero);}
    document.addEventListener('visibilitychange',function(){if(document.hidden)run=false;else if(!RM&&!run&&ready){run=true;requestAnimationFrame(frame);}});
  })();

  // packages: a small shipping crate turning in 3D beside the heading
  (function(){
    var cv=$('crate');if(!cv)return;var ctx=cv.getContext('2d'),W,H,DPR,t=0,run=true,E=[];
    function L(a,b,k){E.push([a,b,k||0]);}
    var s=1,c=[[-s,-s,-s],[s,-s,-s],[s,s,-s],[-s,s,-s],[-s,-s,s],[s,-s,s],[s,s,s],[-s,s,s]];
    [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(function(e){L(c[e[0]],c[e[1]]);});
    function face(o,u,v){ // planks and a cross brace on one face
      for(var k=1;k<4;k++){var f=-1+k*.5;L([o[0]+u[0]*-1+v[0]*f,o[1]+u[1]*-1+v[1]*f,o[2]+u[2]*-1+v[2]*f],[o[0]+u[0]+v[0]*f,o[1]+u[1]+v[1]*f,o[2]+u[2]+v[2]*f],1);}
      L([o[0]-u[0]-v[0],o[1]-u[1]-v[1],o[2]-u[2]-v[2]],[o[0]+u[0]+v[0],o[1]+u[1]+v[1],o[2]+u[2]+v[2]],2);
      var m=.86;[[-1,-1,1,-1],[-1,1,1,1]].forEach(function(r){L([o[0]+u[0]*r[0]*m+v[0]*r[1]*m,o[1]+u[1]*r[0]*m+v[1]*r[1]*m,o[2]+u[2]*r[0]*m+v[2]*r[1]*m],[o[0]+u[0]*r[2]*m+v[0]*r[3]*m,o[1]+u[1]*r[2]*m+v[1]*r[3]*m,o[2]+u[2]*r[2]*m+v[2]*r[3]*m],2);});}
    face([0,0,-s],[1,0,0],[0,1,0]);face([0,0,s],[1,0,0],[0,1,0]);face([-s,0,0],[0,0,1],[0,1,0]);face([s,0,0],[0,0,1],[0,1,0]);face([0,s,0],[1,0,0],[0,0,1]);
    function size(){DPR=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);}
    function P(p,ry,rx,S,cx,cy){var x=p[0],y=p[1],z=p[2],co=Math.cos(ry),si=Math.sin(ry),x1=x*co+z*si,z1=-x*si+z*co;co=Math.cos(rx);si=Math.sin(rx);var y1=y*co-z1*si,z2=y*si+z1*co,f=5/(5+z2);return [cx+x1*S*f,cy-y1*S*f,z2];}
    function frame(){
      ctx.clearRect(0,0,W,H);var S=Math.min(W,H)*.24,cx=W/2,cy=H/2-S*.08+Math.sin(t*1.2)*S*.06,ry=t*.5,rx=-.42;
      var sh=ctx.createRadialGradient(cx,H*.86,0,cx,H*.86,S*1.5);sh.addColorStop(0,'rgba(214,168,79,.18)');sh.addColorStop(1,'rgba(214,168,79,0)');ctx.fillStyle=sh;ctx.fillRect(0,0,W,H);
      var B=[[],[],[]];E.forEach(function(e){var a=P(e[0],ry,rx,S,cx,cy),b=P(e[1],ry,rx,S,cx,cy),z=(a[2]+b[2])/2,k=e[2]===0?(z<0?2:1):(z<0?1:0);B[k].push(a,b);});
      [['rgba(214,168,79,.18)',.8],['rgba(214,168,79,.45)',1],['rgba(230,191,114,.95)',1.4]].forEach(function(st,k){ctx.beginPath();for(var n=0;n<B[k].length;n+=2){ctx.moveTo(B[k][n][0],B[k][n][1]);ctx.lineTo(B[k][n+1][0],B[k][n+1][1]);}ctx.strokeStyle=st[0];ctx.lineWidth=st[1];ctx.stroke();});
      if(run&&!RM){t+=.016;requestAnimationFrame(frame);}
    }
    size();frame();addEventListener('resize',function(){size();if(!run||RM)frame();});
    if('IntersectionObserver' in window&&!RM){new IntersectionObserver(function(es){var v=es[0].isIntersecting&&!document.hidden;if(v&&!run){run=true;requestAnimationFrame(frame);}run=v;}).observe(cv);}
  })();

  // stacking cards: earlier cards ease back as the next one slides over
  (function(){
    var cards=[].slice.call(document.querySelectorAll('.card')),wide=matchMedia('(min-width:881px)'),tick=false;
    function upd(){tick=false;if(!wide.matches||RM){cards.forEach(function(c){c.style.transform='';c.style.filter='';});return;}
      cards.forEach(function(c,i){var n=cards[i+1];if(!n){c.style.transform='';return;}var a=c.getBoundingClientRect(),b=n.getBoundingClientRect();var p=Math.min(1,Math.max(0,1-(b.top-a.top)/a.height));c.style.transform='scale('+(1-p*.05)+')';c.style.filter='brightness('+(1-p*.35)+')';});}
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});addEventListener('resize',upd);upd();
  })();

  // reveals and phone dock
  if('IntersectionObserver' in window){
    var ups=[].slice.call(document.querySelectorAll('.up'));
    var rv=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('pre');rv.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
    ups.forEach(function(el){if(el.getBoundingClientRect().top>innerHeight&&!RM){el.classList.add('pre');rv.observe(el);}});
  }


  // industries
  var IND=['Power generation','Oil and gas','Chemical processing','Food and beverage','Water and utilities','Manufacturing','Steel and metal','Cement','Mining'];
  $('ind').innerHTML=IND.map(function(t,i){return '<li>'+esc(t)+'</li>';}).join('');

  // catalog
  var CAT=[{"name": "Process instrumentation and field instruments", "short": "Instrumentation", "intro": "Field instruments for flow, pressure, temperature and level, selected from your process data.", "groups": [{"title": "Flowmeters", "tag": "FT · FE", "items": ["Electromagnetic flowmeters", "Coriolis flowmeters", "Turbine flowmeters", "Vortex flowmeters", "Ultrasonic flowmeters", "Positive displacement flowmeters"]}, {"title": "Water meters", "tag": "FQ", "items": ["Multi-jet water meters", "Single-jet water meters", "Woltman bulk meters", "Electromagnetic water meters", "Ultrasonic water meters"]}, {"title": "Pressure", "tag": "PT · PDT · PI · PS", "items": ["Pressure transmitters", "Differential pressure transmitters", "Pressure gauges with diaphragm seals", "Pressure switches"]}, {"title": "Temperature", "tag": "TT · TE · TW", "items": ["RTD assemblies (Pt100, Pt1000)", "Thermocouple assemblies", "Thermowells", "Temperature transmitters"]}, {"title": "Level", "tag": "LT · LS", "items": ["Radar level transmitters", "Guided wave radar level transmitters", "Ultrasonic level transmitters", "Hydrostatic level transmitters", "Point level switches"]}, {"title": "Switches and gauges", "tag": "FS · FI · TI", "items": ["Flow switches", "Pressure switches", "Temperature switches", "Level switches", "Local indicators"]}]}, {"name": "Electrical and process control solutions", "short": "Electrical &amp; control", "intro": "Switching, protection and control for motors and panels, and the valves and automation that act on the process.", "groups": [{"title": "Electrical control", "items": ["Contactors and motor starters", "Overload relays", "Circuit breakers and fuses", "Control relays and timers", "Pilot devices"]}, {"title": "Control systems", "items": ["PID controllers", "Panel meters", "Variable speed drives", "Soft starters", "Panel accessories"]}, {"title": "Control valves", "tag": "FV · PCV · TCV", "items": ["Globe control valves", "Actuated ball valves", "Actuated butterfly valves", "Self-acting regulators"]}, {"title": "Safety valves", "tag": "PSV", "items": ["Safety valves", "Breather valves for storage tanks", "Fusible link valves"]}, {"title": "Automation", "items": ["Actuators and positioners", "Solenoid valves", "Limit switch boxes", "Air filter regulators"]}]}, {"name": "Industrial equipment and machinery", "short": "Industrial equipment", "intro": "Pumps, motors and compressor parts, supplied with the motor, starter and spares they need.", "groups": [{"title": "Industrial pumps", "items": ["Centrifugal pumps", "Submersible and sump pumps", "Positive displacement pumps", "Dosing pumps"]}, {"title": "Electric motors", "items": ["Low-voltage induction motors", "Hazardous-area motors", "Gear motors", "Replacement motors from ABB, Siemens and other international brands"]}, {"title": "Ammonia compressor parts", "items": ["Pistons, rings and liners", "Compressor valves", "Shaft seals", "Bearings", "Gaskets", "Oil system parts", "For reciprocating and screw compressors"]}]}, {"name": "Scientific and laboratory equipment", "short": "Laboratory", "intro": "General and analytical laboratory equipment for QC and process labs.", "groups": [{"title": "General laboratory", "items": ["Analytical and precision balances", "Ovens", "Incubators and furnaces", "Baths", "Hot plates and stirrers", "Centrifuges", "Autoclaves"]}, {"title": "Analytical instruments", "tag": "AT · AI", "items": ["pH meters", "Conductivity meters", "Dissolved oxygen meters", "Turbidity meters", "UV-visible spectrophotometers", "Moisture analyzers", "Viscometers", "Online process analyzers"]}]}];
  var tabs=$('tabs'),panel=$('catPanel'),q=$('q'),ci=0,total=0;
  CAT.forEach(function(c){c.n=0;c.groups.forEach(function(g){c.n+=g.items.length;});total+=c.n;});
  q.placeholder='Search '+total+' products';
  function hl(s,t){var e=esc(s);if(!t)return e;var i=s.toLowerCase().indexOf(t);if(i<0)return e;return esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+t.length))+'</mark>'+esc(s.slice(i+t.length));}
  CAT.forEach(function(c,i){var b=document.createElement('button');b.type='button';b.className='tab';b.setAttribute('role','tab');b.id='tab'+i;b.setAttribute('aria-controls','catPanel');b.innerHTML='<b class="tl">'+esc(c.name)+'</b><b class="ts">'+c.short+'</b><span>'+c.n+'</span>';b.addEventListener('click',function(){ci=i;q.value='';render();});tabs.appendChild(b);});
  var foot='<div class="cat-foot"><p>Not on the list? Send your process data or the nameplate details of the unit you need to replace.</p><a class="btn btn-dark btn-sm" href="#contact" data-need="Product supply">Ask for a product</a></div>';
  function groupsHTML(groups,t){return '<div class="groups">'+groups.map(function(g){var cut=(!t&&g.items.length>8)?6:g.items.length;return '<div class="group"><h4>'+esc(g.title)+(g.tag?'<small>'+esc(g.tag)+'</small>':'')+'</h4><ul>'+g.items.map(function(it,i){return '<li'+(i>=cut?' hidden':'')+'>'+hl(it,t)+'</li>';}).join('')+'</ul>'+(cut<g.items.length?'<button type="button" class="more">Show '+(g.items.length-cut)+' more</button>':'')+'</div>';}).join('')+'</div>';}
  panel.addEventListener('click',function(e){var b=e.target.closest('.more');if(!b)return;[].forEach.call(b.previousElementSibling.children,function(li){li.hidden=false;});b.remove();});
  function render(){
    var t=q.value.trim().toLowerCase();
    [].forEach.call(tabs.children,function(b,i){var on=!t&&i===ci;b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;});
    [].forEach.call(document.querySelectorAll('#famArt img'),function(im,k){im.classList.toggle('on',k===ci);});
    if(!t){var c=CAT[ci];panel.setAttribute('aria-labelledby','tab'+ci);panel.innerHTML='<h3>'+esc(c.name)+'</h3><p class="cat-intro">'+esc(c.intro)+'</p>'+groupsHTML(c.groups,'')+foot;return;}
    panel.removeAttribute('aria-labelledby');var hits=[],n=0;
    CAT.forEach(function(c){c.groups.forEach(function(g){var m=g.items.filter(function(it){return it.toLowerCase().indexOf(t)>-1;});if(m.length){n+=m.length;hits.push({title:c.name+': '+g.title,items:m});}});});
    panel.innerHTML='<h3>'+n+' match'+(n===1?'':'es')+'</h3>'+(n?groupsHTML(hits,t):'<p class="empty">Nothing in our list matches “'+esc(q.value.trim())+'” yet. Send your process data or the nameplate details, and we will reply with our recommendation and quotation.</p>')+foot;
  }
  q.addEventListener('input',render);
  tabs.addEventListener('keydown',function(e){var k=e.key;if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].indexOf(k)<0)return;e.preventDefault();ci=(ci+((k==='ArrowRight'||k==='ArrowDown')?1:-1)+CAT.length)%CAT.length;q.value='';render();tabs.children[ci].focus();});
  render();

  // downtime calculator
  var peso=function(n){return '₱'+Math.round(n).toLocaleString('en-PH');};
  function calc(){var o=+$('cOut').value,h=+$('cHrs').value,l=+$('cLines').value;$('cOutV').textContent=peso(o);$('cHrsV').textContent=h<48?h+' h':h+' h ('+Math.round(h/24*10)/10+' days)';$('cLinesV').textContent=l;$('cTotal').textContent=peso(o*h*l);}
  ['cOut','cHrs','cLines'].forEach(function(id){$(id).addEventListener('input',calc);});calc();

// three-step quote: every "quote" link in the page feeds into it
  var need=$('fNeed'),opts=$('opts'),stp=1,steps=[].slice.call(document.querySelectorAll('.st'));
  function go(n,focus){stp=n;steps.forEach(function(f){f.hidden=+f.dataset.st!==n;});$('wizStep').textContent='Step '+n+' of 3';$('wizBar').style.width=(n*33.34)+'%';
    $('fErr').hidden=true;if(n===2)$('recap').innerHTML='You chose <b>'+esc(need.value||'Something else')+'</b>. <a href="#contact" data-go="1">Change</a>';
    if(focus){var el=n===1?opts.querySelector('[aria-checked="true"]')||opts.children[0]:n===2?$('fMsg'):$('fName');setTimeout(function(){el.focus({preventScroll:true});},350);}}
  function choose(v){need.value=v;[].forEach.call(opts.children,function(b){b.setAttribute('aria-checked',b.dataset.v===v?'true':'false');});}
  [].forEach.call(opts.children,function(b){b.addEventListener('click',function(){choose(b.dataset.v);go(2,true);});});
  document.addEventListener('click',function(e){
    var g=e.target.closest('[data-go]');if(g){e.preventDefault();var n=+g.dataset.go;if(n===3&&!$('fMsg').value.trim()&&need.value!=='Something else'){$('fMsg').setAttribute('aria-invalid','false');}go(n,true);return;}
    var a=e.target.closest('[data-need]');if(a){var v=a.getAttribute('data-need');if(v){choose(v);go(2,true);}else go(need.value?2:1,true);}
  });
  var seg=$('fReply');
  function pick(btn){[].forEach.call(seg.children,function(b){b.setAttribute('aria-checked',b===btn?'true':'false');b.tabIndex=b===btn?0:-1;});}
  [].forEach.call(seg.children,function(b,i){b.tabIndex=i?-1:0;b.addEventListener('click',function(){pick(b);});});
  seg.addEventListener('keydown',function(e){var k=e.key;if(k!=='ArrowRight'&&k!=='ArrowLeft')return;e.preventDefault();var l=[].slice.call(seg.children),i=l.indexOf(document.activeElement),j=(i+(k==='ArrowRight'?1:-1)+l.length)%l.length;pick(l[j]);l[j].focus();});
  var form=$('rfq'),err=$('fErr'),done=$('fDone'),sub=$('fSubmit');
  form.addEventListener('submit',function(e){
    e.preventDefault();err.hidden=true;done.hidden=true;var bad=[];
    [['fName','your name'],['fCo','your company'],['fEmail','your email']].forEach(function(p){var el=$(p[0]);var v=el.value.trim();var ok=v!==''&&(p[0]!=='fEmail'||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));el.setAttribute('aria-invalid',ok?'false':'true');if(!ok)bad.push(p[1]);});
    if(bad.length){err.textContent='Please add '+bad.join(', ').replace(/, ([^,]*)$/,' and $1')+'.';err.hidden=false;var f=form.querySelector('[aria-invalid="true"]');if(f)f.focus();return;}
    if($('fHp').value){done.className='msg ok';done.textContent='Thanks. Your request is in.';done.hidden=false;return;}
    var now=Date.now();if(form._last&&now-form._last<30000){err.textContent='Your request was just sent. Please wait a moment before sending another.';err.hidden=false;return;}
    var one=function(v){return String(v).replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,120);};
    var reply=seg.querySelector('[aria-checked="true"]').getAttribute('data-v'),when=$('fWhen').value,urg=when.indexOf('Urgent')===0;
    var data={need:need.value||'Something else',details:$('fMsg').value.trim(),when:when,site:$('fSite').value.trim(),name:$('fName').value.trim(),company:$('fCo').value.trim(),email:$('fEmail').value.trim(),phone:$('fPhone').value.trim(),reply_by:reply,_honey:'',_template:'table',_subject:one((urg?'URGENT ':'')+'Quote request: '+(need.value||'Something else')+' ('+$('fCo').value.trim()+')')};
    if(!window.ARK_FORM_ENDPOINT){done.className='msg note';done.textContent='This form is not connected to an inbox yet, so nothing was sent. Please call +63 962 503 4631 or email sales@arkindustrialsolutions.com.';done.hidden=false;return;}
    sub.disabled=true;sub.textContent='Sending…';form._last=now;
    fetch(window.ARK_FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
      .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok||String(j.success)==='false')throw 0;return j;});}).then(function(){form.reset();choose('');pick(seg.children[0]);go(1);done.className='msg ok';done.textContent='Request sent. An engineer will get back to you by '+reply.toLowerCase()+(urg?'. It is marked urgent.':'.');done.hidden=false;})
      .catch(function(){form._last=0;err.textContent='Your request didn\'t go through. Check your connection and try again, or call +63 962 503 4631.';err.hidden=false;})
      .then(function(){sub.disabled=false;sub.textContent='Send my request';});
  });
  // dock: shows after the hero, steps aside at the quote form
  (function(){var dock=$('dock'),past=false,atForm=false;function u(){dock.classList.toggle('show',past&&!atForm);}
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){past=!es[0].isIntersecting;u();}).observe($('hero'));new IntersectionObserver(function(es){atForm=es[0].isIntersecting;u();},{threshold:.15}).observe($('contact'));}})();
})();
