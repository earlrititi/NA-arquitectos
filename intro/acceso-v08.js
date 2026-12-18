/* Casa del Bosque · V08. Dimensions are drawing units from the geometric
   elevation, not surveyed metres. x runs right, depth runs away from us,
   z is height above the threshold. Only the rear entrance lives here. */
window.createAccessV08 = function createAccessV08(svg, phase) {
  const { Cam, proj, fit, mk, open, poly, clamp, lerp } = HL;
  const root = mk('g', { id: 'acceso-v08', 'aria-hidden': 'true', display: 'none' }, svg);
  const clip = mk('clipPath', { id: 'v08-reveal' }, svg.querySelector('defs'));
  const aperture = mk('path', {}, clip);
  const skyline = mk('clipPath', { id: 'v08-skyline' }, svg.querySelector('defs'));
  const aboveLintel = mk('path', {}, skyline);
  const parts = [];
  const group = id => mk('g', { id }, root);
  const on = (depth, points) => points.map(([x, z]) => [x, depth, z]);
  const box = (a, b, l, h) => [[a,l], [a,h], [b,h], [b,l], [a,l]];
  const samples = (n, fn) => Array.from({length: n + 1}, (_, i) => fn(i / n));
  const arc = (cx, z, r) => samples(48, t => [cx - r * Math.cos(Math.PI*t), z + r * Math.sin(Math.PI*t)]);
  const opening = (cx, z, r, base) => [[cx-r,base], ...arc(cx,z,r), [cx+r,base], [cx-r,base]];
  // Accumulate lengths once in object space. A moving camera must not restart
  // a stroke or need a layout measurement to find its tip.
  function path(parent, pts, at, span, cls = '', id) {
    const node = mk('path', { class: cls, display: 'none' }, parent);
    if (id) node.id = id;
    let length = 0;
    const dist = pts.map(([x,d,z], i) => {
      if (!i) return 0;
      const [a,b,c] = pts[i-1];
      return length += Math.hypot(x-a,d-b,z-c);
    });
    parts.push({node, pts, at, span, dist, length, cover: cls === 'fo', last: -1});
  }
  const line = (g,d,pts,...style) => path(g,on(d,pts),...style);
  const mask = (g,pts,at) => path(g,pts,at,0,'fo');
  const jamb = 93.5, pier = 125.5, depth = 82, wall = 32, lintel = 209;
  const eye = 98, perspective = .0016;
  const frame = box(-jamb,jamb,0,lintel);
  const guides = group('v08-ejes');
  const wings = group('v08-fachada');
  const porch = group('v08-portico');
  const back = group('v08-fondo');
  back.setAttribute('clip-path','url(#v08-reveal)');
  const door = mk('g', { id: 'v08-puerta-doble' }, back);
  const front = group('v08-dintel');
  const roof = group('v08-boveda');
  roof.setAttribute('clip-path','url(#v08-skyline)');
  const dims = group('v08-cotas');

  // Axes, extensions and tick marks use the same anchors as the masonry.
  for (const x of [-pier,-jamb,0,jamb,pier]) {
    const delay = Math.abs(x) / 1400;
    line(guides,0,[[x,-54],[x,343]],.433+delay*.52,.094,'dash');
    line(dims,0,[[x,-29],[x,-60]],.50+delay*.35,.055,'lo');
    line(dims,0,[[x-4,-54],[x+4,-46]],.56+delay*.35,.026);
  }
  for (const z of [-19,0,112,lintel,258]) {
    line(guides,0,[[-215,z],[213,z]],.443+Math.abs(z)/5400,.085,'dash');
    line(dims,0,[[jamb+2,z],[pier-2,z]],.49+z/5000,.06,'lo');
    line(dims,0,[[106,z-4],[114,z+4]],.555+z/5000,.025);
  }
  line(dims,0,[[-pier-13,-50],[pier+13,-50]],.525,.08,'lo');
  line(dims,0,[[110,-26],[110,267]],.51,.1,'lo');
  line(dims,0,[[-154,0],[-166,9],[-142,9],[-154,0],[-193,0]],.54,.06);
  const radial = 70 / Math.sqrt(2);
  line(dims,depth,[[0,112],[radial,112+radial]],.555,.074,'lo');
  line(dims,depth,[[radial-7,111+radial],[radial,112+radial],[radial-1,105+radial]],.61,.022);
  line(dims,depth,[[0,106],[0,118]],.54,.034);
  line(dims,depth,[[-6,112],[6,112]],.55,.034);

  // Final rear elevation: reference 20261217-161455, normalized to portal width.
  const roofPlan = group('v08-cubiertas-cad');
  const patio = group('v08-patio-piscina');
  // CAD-01 roof plan: draw the full footprint before the elevation.
  root.insertBefore(roofPlan,wings);
  const planScale=251/136.3;
  const planPoint=([x,y],z)=>[(x-853.1)*planScale,depth+(y-190)*planScale,z];
  const footprints=[
    [[784.95,456.8],[668.95,456.8],[668.95,477.1],[551.5,477.1],[551.5,494.5],[415.2,494.5],[381.85,535.1],[165.8,665.6],[70.1,497.4],[305,262.5],[415.2,221.9],[415.2,190],[551.5,190],[551.5,204.5],[668.95,204.5],[784.95,190],[784.95,456.8]],
    [[921.25,456.8],[1247.5,456.8],[1266.35,488.7],[1543.838,796.882],[1673.146,680.453],[1395.657,372.271],[1247.5,190],[921.25,190],[921.25,456.8]],
    [[784.95,190],[921.25,190],[921.25,456.8],[784.95,456.8],[784.95,190]]
  ];
  // Grow from the two portal corners into the axial barrel and then the wings.
  const portalRear=190;
  const axialEnd=456.8;
  for(const side of [-1,1]){
    const x=side<0?784.95:921.25;
    const start=[side*pier,0,258];
    const join=planPoint([x,portalRear],258);
    path(roofPlan,[start,join,planPoint([x,axialEnd],258)],.19,.13,'sil');
    path(roofPlan,[[side*pier,0,-19],planPoint([x,portalRear],-19),planPoint([x,axialEnd],-19)],.205,.15,'lo');
  }
  path(roofPlan,[[0,0,310],planPoint([853.1,portalRear],310),planPoint([853.1,axialEnd],310)],.20,.14,'sil');
  // Open the left-hand junction wall so the central porch volume connects
  // cleanly to the left wing. Preserve the remaining perimeter geometry.
  const isOpenJunction = (a,b) => Math.abs(a[0]-784.95)<.01 && Math.abs(b[0]-784.95)<.01 && Math.abs(Math.abs(a[1]-b[1])-266.8)<.1;
  footprints.forEach((run,i)=>{
    const t=.245+i*.012;
    for(let j=0;j<run.length-1;j++){
      const a=run[j],b=run[j+1];
      if(isOpenJunction(a,b)) continue;
      for(const [z,offset,cls] of [[232,0,'sil'],[225,.025,'lo'],[-19,.045,'lo']]) path(roofPlan,[planPoint(a,z),planPoint(b,z)],t+offset,.15,cls);
      if(!(i===0||i===2) || !(Math.abs(a[0]-784.95)<.01||Math.abs(b[0]-784.95)<.01)) path(roofPlan,[planPoint(a,-19),planPoint(a,232)],t+.045+j*.003,.07,'lo');
    }
  });
  // Continuous construction chains start at the actual portal and branch
  // along the CAD wall runs; each stroke grows outward in object space.
  for(const [side,run] of [[-1,footprints[0]],[1,footprints[1]]]){
    const anchor=[side*pier,0,258];
    const vertices=run.slice(0,-1); const j0=vertices.reduce((best,p,j)=>p[1]<vertices[best][1]?j:best,0); const ordered=[...vertices.slice(j0),...vertices.slice(0,j0),vertices[j0]]; const chain=[anchor,[side*pier,depth,258],...ordered.map(p=>planPoint(p,232))];
    for(let j=1;j<chain.length;j++){const a=chain[j-1],b=chain[j];if(!(Math.abs(a[0]-b[0])<.01&&Math.abs(a[0]-planPoint([784.95,190],0)[0])<.01))path(roofPlan,[a,b],.205,.28,'sil');}
    const baseChain=chain.map(([x,d,z])=>[x,d,-19]);
    for(let j=1;j<baseChain.length;j++){const a=baseChain[j-1],b=baseChain[j];if(!(Math.abs(a[0]-b[0])<.01&&Math.abs(a[0]-planPoint([784.95,190],0)[0])<.01))path(roofPlan,[a,b],.23,.29,'lo');}
    for(let j=1;j<chain.length-1;j++){
      const [x,d,z]=chain[j], [nx,nd]=chain[j+1];
      if(Math.abs(x-nx)<.01&&Math.abs(x-planPoint([784.95,190],0)[0])<.01) continue;
      path(roofPlan,[[x,d,z],[nx,nd,z],[nx,nd,-19]],.28+j*.009,.09,'lo');
      const dx=nx-x,dd=nd-d,L=Math.hypot(dx,dd);
      if(L>20)path(roofPlan,[[x-dd/L*9,d+dx/L*9,232],[nx-dd/L*9,nd+dx/L*9,232]],.32+j*.009,.08,'lo');
    }
  }
  // Longitudinal vault ribs, using the same circular crown as the entrance.
  for(let j=0;j<=5;j++){
    const y=portalRear+(axialEnd-portalRear)*j/5;
    path(roofPlan,samples(32,u=>{const x=(2*u-1)*89,r=(89*89+52*52)/104;return [x,planPoint([853.1,y],0)[1],258+52-r+Math.sqrt(r*r-x*x)];}),.28+j*.012,.065,'lo');
  }
  // The roof outline is the primary drawing; the terrace and L-shaped porch
  // are secondary construction lines, not a second unrelated elevation.
  const siteRuns=[
    [[932.85,456.8],[1243.15,456.8],[1243.15,567],[932.85,567],[932.85,456.8]],
    [[1269.261,491.933],[1204.607,550.147],[1533.518,915.44],[1727.479,740.797],[1673.146,680.453],[1543.838,796.882],[1269.261,491.933]],
    [[215.1,674.3],[360.1,585.85],[421,516.25],[551.5,516.25],[667.5,494.5],[789.3,494.5],[789.3,754.05],[450,754.05],[450,857],[328.2,848.3],[238.3,796.1],[215.1,674.3]]
  ];
  siteRuns.forEach((r,i)=>path(roofPlan,r.map(p=>planPoint(p,-19)),.34+i*.015,.13,'lo'));
  // Interior partitions and porch: schematic CAD construction, not surveyed.
  const interior = mk('g',{id:'v08-interior-cad'},roofPlan);
  const partitions = [
    [[305,262.5],[415.2,494.5]],
    [[415.2,221.9],[415.2,494.5]],
    [[551.5,190],[551.5,477.1]],
    [[668.95,204.5],[668.95,456.8]],
    [[921.25,323.4],[1247.5,323.4]]
  ];
  partitions.forEach(([a,b],i)=>{
    const t=.275+i*.012, dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
    const off=p=>[p[0]-dy/L*7,p[1]+dx/L*7];
    for(const z of [-19,232]){
      path(interior,[a,b].map(p=>planPoint(p,z)),t,.12,'lo');
      path(interior,[off(a),off(b)].map(p=>planPoint(p,z)),t+.025,.11,'lo');
    }
    for(const p of [a,b,off(a),off(b)])path(interior,[planPoint(p,-19),planPoint(p,232)],t+.035,.075,'lo');
  });
  const porchRuns=[[[932.85,567],[1243.15,567]],[[1204.607,550.147],[1533.518,915.44],[1727.479,740.797]]];
  porchRuns.forEach((run,i)=>{
    path(interior,run.map(p=>planPoint(p,225)),.32+i*.02,.14,'sil');
    run.slice(1).forEach((b,j)=>{
      const a=run[j];
      for(let k=0;k<=3;k++){
        const p=a.map((v,n)=>lerp(v,b[n],k/3));
        path(interior,[planPoint(p,-19),planPoint(p,225)],.35+k*.012,.09,'lo');
      }
    });
  });
  const annotations=[];
  function cadDim(a,b,offset,t){
    const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
    const shift=(p,n)=>[p[0]-dy/L*n,p[1]+dx/L*n];
    const A=shift(a,offset),B=shift(b,offset),z=235;
    for(const p of [a,b]){
      path(interior,[shift(p,0),shift(p,offset+12)].map(q=>planPoint(q,z)),t,.07,'lo');
      const q=shift(p,offset);
      path(interior,[[q[0]-5,q[1]-5],[q[0]+5,q[1]+5]].map(q=>planPoint(q,z)),t+.045,.035,'lo');
    }
    path(interior,[A,B].map(p=>planPoint(p,z)),t+.025,.09,'lo');
    const label=mk('text',{fill:'#315b78',stroke:'none','font-size':'8','text-anchor':'middle','font-family':'monospace'},interior);
    label.textContent=Math.round(L*planScale)+' u';
    annotations.push({label,point:planPoint([(A[0]+B[0])/2,(A[1]+B[1])/2],z+9),t:t+.08});
  }
  cadDim([415.2,190],[551.5,190],-42,.35);
  cadDim([551.5,190],[668.95,204.5],-42,.36);
  cadDim([668.95,204.5],[784.95,190],-42,.37);
  cadDim([932.85,456.8],[932.85,567],35,.38);
  cadDim([932.85,567],[1243.15,567],40,.39);
  const X = x => (x-1220)*251/400;
  const Z = y => (542-y)*251/400;
  const trace = (pts,t=.44,span=.12,cls='') => line(wings,wall,pts.map(([x,y])=>[X(x),Z(y)]),t,span,cls);
  const rect = (a,b,c,d,t,cls='') => trace([[a,b],[a,d],[c,d],[c,b],[a,b]],t,.09,cls);
  trace([[1020,140],[195,140],[195,574]],.32,.14,'sil');
  trace([[1420,140],[1992,140],[1992,574]],.32,.14,'sil');
  trace([[1020,148],[195,148],[195,140]],.35,.13);
  trace([[1420,148],[1992,148],[1992,140]],.35,.13);
  trace([[115,574],[2035,574]],.39,.16,'sil');
  for(const [i,c] of [585,756,928,1519,1690,1862].entries()){
    const t=.39+i*.018;
    for(const [r,b] of [[72,510],[64,505]]){
      trace([[c-r,b],...samples(48,u=>[c-r*Math.cos(Math.PI*u),298-r*Math.sin(Math.PI*u)]),[c+r,b],[c-r,b]],t,.12,r===72?'sil':'lo');
    }
    trace([[c-64,365],[c+64,365]],t+.04,.05,'lo');
    trace([[c,290],[c,505]],t+.05,.06,'lo');
    for(const [dx,y] of [[-25,305],[8,420],[-17,460]]) {
      trace([[c+dx,y],[c+dx+16,y-16]],t+.09,.035,'lo');
      trace([[c+dx+4,y+5],[c+dx+15,y-6]],t+.10,.03,'lo');
    }
  }
  rect(257,236,461,510,.43,'sil'); rect(264,241,455,505,.45);
  for(const x of [314,363,410]) trace([[x,241],[x,505]],.49,.08,'lo');
  for(const y of [303,365,427]) trace([[264,y],[455,y]],.49,.08,'lo');
  rect(465,158,488,181,.49);
  trace([[465,181],[472,188],[472,508],[481,508],[481,188],[488,181]],.51,.10);
  trace([...samples(32,u=>[180+840*u,497+77*Math.sin(u*Math.PI/2)])],.52,.13);
  trace([[180,497],[180,574]],.54,.06);
  trace([[195,152],[1020,152]],.46,.10,"lo");
  trace([[1420,152],[1992,152]],.46,.10,"lo");
  for(const c of [585,756,928,1519,1690,1862]){
    trace([[c-76,513],[c+76,513],[c+76,508]],.55,.07,"lo");
    trace([[c-3,365],[c-3,505]],.56,.07,"lo");
  }
  for(const c of [214,710,914,1574,1769,1979]) rect(c-8,545,c+8,574,.62,'lo');
  // Build the portico around the completed door as the camera moves in.
  mask(porch,[[-pier,0,-19],[-pier,depth,-19],[-pier,depth,258],[-pier,0,258]],.398);
  path(porch,[[-pier,0,-19],[-pier,depth,-19],[-pier,depth,258],[-pier,0,258]],.399,.063);
  mask(porch,on(0,box(-pier,pier,-19,258)),.39);
  for (const s of [-1,1]) {
    line(front,0,[[s*pier,-19],[s*pier,258],[0,258]],.37,.067,'sil');
    line(front,0,[[s*pier,-19],[s*jamb,-19]],.375,.027);
    line(front,0,[[s*jamb,0],[s*jamb,lintel],[0,lintel]],.186,.099,'hi');
    for (const z of [0,lintel]) path(back,[[s*jamb,0,z],[s*jamb,depth,z]],.394+z/13000,.053);
  }
  line(back,depth,frame,.377,.079,'lo');
  line(front,0,[[-pier,253],[pier,253]],.407,.042);
  line(front,0,box(-jamb,jamb,-27,0),.352,.055,'sil');
  line(front,0,[[-jamb,-15],[jamb,-15]],.368,.045);
  line(front,0,[[-jamb,-3],[jamb,-3]],.38,.044,'lo');

  // A barrel vault. The front segment hides the lower half of its far rim.
  const crown = samples(64,t => {
    const x = (2*t-1)*89;
    const r = (89*89 + 52*52)/104;
    return [x,258+52-r+Math.sqrt(r*r-x*x)];
  });
  const cap = [[-pier,0,258],[-pier,depth,258],[pier,depth,258],[pier,0,258]];
  mask(roof,cap,.432);
  path(roof,cap,.432,.059);
  line(roof,depth,crown,.432,.065);
  for (const i of [0,16,32,48,64]) {
    const [x,z] = crown[i];
    path(roof,[[x,0,z],[x,depth,z]],.436+.00038*i,.053,'lo');
  }
  mask(roof,on(0,crown),.418);
  line(roof,0,crown,.408,.065,'sil');

  // Both uprights reach the arched glazing. Only the opaque leaves meet at
  // the centre, below the transom. Viewed from outside, the pull is on the left.
  const rail = 38.5, springZ = 112, inner = 66, transom = 110;
  const radius = 70, threshold = 1;
  const outline = opening(0,springZ,radius,threshold);
  // Hide the diagonal edge of the N behind the arched glazing.
  mask(door,on(depth,outline),.22);
  line(door,depth,outline,.186,.099,'sil');
  line(door,depth,opening(0,springZ,inner,3),.225,.068);
  for (const z of [transom,114]) line(door,depth,[[-inner,z],[inner,z]],.247,.044);
  for (const s of [-1,1]) {
    for (const x of [s*(rail-1.5),s*(rail+1.5)]) {
      line(door,depth,[[x,3],[x,springZ + Math.sqrt(inner*inner-x*x)]],.253+.006*s,.052);
    }
  }
  line(door,depth,[[0,transom],[0,3]],.277,.037,'sil','v08-junta');
  const pull = samples(20,t => [-rail/2 + 2.4 - 4.8*Math.sin(t*Math.PI), 70-27*t]);
  line(door,depth,[...pull,...pull.map(([x,z])=>[x+2,z]).reverse(),pull[0]],.296,.034,'hi','v08-tirador');

  // Bind the photographic reveal to the back of the rectangular recess.
  // The door's arched frame is never used as a mask for the hallway.
  function framing(w,h) {
    const px = Math.min(w*.79/(2*jamb+7),h*.74/lintel);
    const rear = px/(1+depth*perspective);
    return { px, side: jamb*rear, above: (lintel-eye)*rear, below: eye*rear };
  }

  // The door jambs start on the two edges of the N. Stretch only the straight
  // section up to the top edge, keeping the semicircle above it round.
  function camera(x, rise, view, face) {
    const { width:w, height:h, unit, opening: {px} } = view;
    const site = phase(x,.117,.18);
    const travel = phase(x,.185,.10);
    const turn = phase(x,.32,.41);
    const move = phase(x,.48,.52);
    const attach = face.width/(2*jamb);
    const sill = 0;
    const relief = phase(x,.185,.10);
    const extra = (face.height - lintel*attach) * (1-relief);
    const focus = lerp(-84,0,move), height = lerp(138,eye,move); const planHold=0;
    const wide = lerp(Math.min(w*.86/3100,h*.70/1800),Math.min(w*.90/1250,h*.72/410),phase(x,.31,.42));
    const base = 1 - .13*rise + .17*site;
    // Preserve the original framing at the threshold, with forward velocity
    // carried through to the next shot. Only the last approach is retimed.
    const exitRate = 2;
    const runIn = (1-x)*phase(x,.74,.26);
    const scale = base * Math.pow(wide/(unit*attach*base),travel)
      * Math.pow(px/wide,move) * Math.exp(-exitRate*runIn);
    const az = lerp(-.2*rise-.018*site,-Math.PI/12*(1-turn),travel);
    // Match the supplied oblique logo pose at x=.185 (about 52 degrees
    // above horizontal), then descend without ever pitching back upwards.
    // Overlapping monotone eases keep the tilt moving through the handoff.
    const tilt = .715*phase(x,0,.24) + (Math.PI/2-.715)*phase(x,.06,.94);
    const k = x >= 1 ? 0 : Math.cos(tilt);
    const cam = Cam(az*180/Math.PI,k,scale);
    fit(cam,[[0,0,0]],361,93+18*rise*(1-site));
    const P = proj(cam);
    const cx = lerp(361,face.mid+focus*attach,travel);
    const cy = lerp(93+43*site,face.y-120*attach*planHold,travel);
    const cz = lerp(13*site,sill+height*attach,travel);
    const projectLogo = ([u,v],z=0) => P(u-cx,v-cy,z-cz);
    const project = ([u,d,z]) => {
      const q = 1/(1+Math.max(0,d)*relief*perspective*(1-planHold)*turn);
      const lift = extra*clamp(z/lintel,0,1);
      return projectLogo([
        face.mid+(focus+(u-focus)*q)*attach,
        face.y-d*relief*q*attach
      ],sill+(height+(z-height)*q)*attach+lift);
    };
    return { projectLogo, project, az, move, exitRate, width:face.width*scale*unit };
  }

  function render(x, camera) {
    if (x <= .185) { root.setAttribute('display','none'); return; }
    root.removeAttribute('display');
    const {project, width} = camera;
    root.style.setProperty('--pen', String(.56+.44*phase(width,30,108)));
    const drafting = 1-phase(x,.677,.105);
    guides.style.opacity = String(.8*drafting);
    dims.style.opacity = String(drafting);
    wings.style.opacity = String(phase(x,.45,.20));
    roofPlan.style.opacity = String(1-phase(x,.52,.21)); patio.style.opacity = String(phase(x,.45,.20)*(1-phase(x,.985,.015)));
    for(const {label,point,t} of annotations){
      const p=project(point);
      label.setAttribute('x',p[0]); label.setAttribute('y',p[1]);
      label.style.opacity=String(phase(x,t,.06));
    }
    // The top plane disappears behind the cornice when the eye drops below it.
    aboveLintel.setAttribute('d',poly(on(0,box(-180,180,258,370)).map(project)));
    aperture.setAttribute('d',poly(on(0,frame).map(project)));
    for (const part of parts) {
      const {node,pts,dist,length,at,span,cover} = part;
      // Hard-exclude the remaining vertical return at the left junction.
      // This is the wall panel circled in the reference, not a window mullion.
      const leftJunctionX = planPoint([784.95,190],0)[0];
      const isJunctionWall = node.closest('#v08-cubiertas-cad') && pts.some((p,i)=>{
        if (!i) return false;
        const prev=pts[i-1];
        return Math.abs(p[0]-leftJunctionX)<.1 && Math.abs(prev[0]-leftJunctionX)<.1 &&
          Math.abs(p[1]-prev[1])<.1 && Math.abs(p[2]-prev[2])>200;
      });
      if (isJunctionWall) { node.setAttribute('display','none'); continue; }      const amount = phase(x,at,cover ? .052 : span);
      if (!amount) {
        if (part.last > 0) node.setAttribute('display','none');
        part.last = 0;
        continue;
      }
      if (part.last<=0) node.removeAttribute('display');
      part.last = amount;
      let points = pts;
      if (cover) node.style.opacity = String(amount);
      else if (amount < 1) {
        const end = length * amount;
        const i = dist.findIndex(v=>v>=end);
        const t = clamp((end-dist[i-1])/(dist[i]-dist[i-1]),0,1);
        points = pts.slice(0,i);
        points.push(pts[i-1].map((v,j)=>lerp(v,pts[i][j],t)));
      }
      const d = (cover ? poly : open)(points.map(project));
      if (d!==part.d) { node.setAttribute('d',d); part.d=d; }
    }
  }
  // Separate physical leaves from the fixed glazing. The rectilinear
  // opening is the centre bay below the transom; the distant hall arch is
  // a different architectural element and never rotates.
  function passageGeometry(camera, amount) {
    const half = rail - 1.5;
    // At full opening each leaf aligns with the sight line to its hinge.
    const angle = amount * (Math.PI/2 + Math.atan(half*perspective/(1+depth*perspective)));
    const project = camera.project;
    const panel = (side, x, z) => {
      const hinge = side * half;
      const distance = Math.abs(x - hinge);
      return project([hinge - side * distance * Math.cos(angle),
        depth + distance * Math.sin(angle), z]);
    };
    const left = box(-half, 0, 3, transom).map(([x,z]) => panel(-1,x,z));
    const right = box(0, half, 3, transom).map(([x,z]) => panel(1,x,z));
    const handle = [...pull,...pull.map(([x,z])=>[x+2,z]).reverse(),pull[0]]
      .map(([x,z]) => panel(-1,x,z));
    return {
      aperture: on(depth,box(-half,half,3,transom)).map(project),
      left, right, handle
    };
  }
  function passageActive(active) {
    for (const id of ['v08-junta','v08-tirador']) {
      const node = door.querySelector('#'+id);
      node.style.visibility = active ? 'hidden' : '';
    }
  }
  return { camera, render, framing, door, root, passageGeometry, passageActive };
};
