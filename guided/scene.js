const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
const sky=document.createElement('canvas'), g=sky.getContext('2d')
const {sin,cos,PI,pow}=Math, tau=PI*2
let W,H,d,horizon,theme=0,stars=[],ripples=[]
const palettes=[
 ['#0c1030','#292758','#735696','#e48ba7','#ffbd9f','#ae7094','#714c80','#403361','#201e42','#100f29','#ffb4ab','#c594ff'],
 ['#031629','#0c3956','#24778c','#65c8be','#f6e9b2','#51989b','#326684','#173d59','#102c40','#061525','#82fbe0','#9ccfff'],
 ['#372244','#904564','#df766e','#ffae69','#ffe9b5','#ca7569','#994d5c','#622f50','#351d3a','#170f26','#ffcd80','#ffa38a']
]
function glow(c,x,y,r,color){
 const f=c.createRadialGradient(x,y,0,x,y,r)
 f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00')
 c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r)
}
function build(){
 let seed=513
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 W=canvas.clientWidth;H=canvas.clientHeight;d=Math.min(2,devicePixelRatio,Math.max(1,2200/W))
 canvas.width=sky.width=W*d;canvas.height=sky.height=H*d
 for(const c of [ctx,g])c.setTransform(d,0,0,d,0,0)
 const p=palettes[theme], h=horizon=Math.floor(H*.525)
 const grad=g.createLinearGradient(0,0,0,h)
 ;[0,.36,.69,.91,1].forEach((v,i)=>grad.addColorStop(v,p[i]))
 g.fillStyle=grad;g.fillRect(0,0,W,H)
 glow(g,W*.53,h,H*.48,p[4]+'99')
 stars=[]
 for(let i=0;i<W*H/740;i++){
   const x=rand()*W,y=rand()**1.3*h,r=rand()**4*1.1+.25
   g.fillStyle='rgba(255,248,254,'+rand()*(1-y/h)+')'
   g.beginPath();g.arc(x,y,r,0,tau);g.fill()
   if(r>1.14)stars.push([x,y,rand()*tau])
 }
 // Wisps of high cloud
 for(let i=0;i<110;i++){
   let x=rand()*W,y=(.54+rand()*.45)*h
   g.save();g.translate(x,y);g.scale(1,.012+rand()*.028)
   glow(g,0,0,rand()*W*.23,p[4]+'20');g.restore()
 }
 const mx=W*.79,my=H*.205,mr=Math.min(W*.025,H*.022)
 glow(g,mx,my,mr*4,'#fff1dc40')
 g.fillStyle='#fff3e4';g.beginPath()
 g.arc(mx,my,mr,0,PI*1.5);g.arc(mx+mr*.375,my-mr*.375,mr*.729,4.172,7.314,true);g.fill()
 // Successive ridgelines with fractal detail and tree silhouettes
 for(let k=0;k<5;k++){
   const bands=Array.from({length:9},(_,i)=>Array.from({length:2**(i+3)+2},rand))
   g.fillStyle=p[5+k];g.beginPath();g.moveTo(0,h)
   const trees=[]
   for(let x=0;x<=W+1;x++){
     const u=x/W,edge=Math.abs(2*u-1)
     let v=0
     bands.forEach((a,i)=>{
       const z=u*(a.length-2),n=Math.floor(z)
       v+=(a[n]+(a[n+1]-a[n])*(z-n)-.5)*pow(.56,i)
     })
     const level=(.052-k*.018)+pow(edge,1.1+k*.32)*(.13+.018*k)+v*(.07+edge*.12)
     const y=h-H*level
     g.lineTo(x,y)
     if(k>=2&&rand()<.48) trees.push([x,y,H*(.002+rand()**3*.006*pow(2.45,k-2))])
   }
   g.lineTo(W,h);g.fill()
   g.beginPath()
   for(const [x,y,s] of trees){
     g.moveTo(x,y-s)
     for(let n=1;n<=8;n++){
       const w=s*n*.022,b=y-s+n*s/8
       g.lineTo(x+w,b);g.lineTo(x+w*.39,b-s*.048)
     }
     g.lineTo(x,y+2)
     for(let n=8;n>0;n--){
       const w=s*n*.022,b=y-s+n*s/8
       g.lineTo(x-w,b);g.lineTo(x-w*.39,b-s*.135)
     }
     g.closePath()
   }
   g.fill()
 }
 // Mirror the sky in uneven bands of water
 for(let y=0;y<H-h;y++){
   const f=y/(H-h), sy=h-y-rand()*f*40
   const dx=(rand()-.5)*(3+f*80)
   g.drawImage(sky,0,Math.max(0,sy-1)*d,W*d,d,-45+dx,h+y,W+90,1.2)
 }
 const shade=g.createLinearGradient(0,h,0,H)
 shade.addColorStop(0,p[9]+'28');shade.addColorStop(.34,p[9]+'aa');shade.addColorStop(1,'#070718fa')
 g.fillStyle=shade;g.fillRect(0,h,W,H-h)
 ripples=[]
 for(let i=0;i<W*3;i++){
   const t=rand()**2,x=rand()*W,y=h+t*(H-h)
   const bright=Math.exp(-Math.abs(x/W-.5)*11)
   g.fillStyle=rand()<.5?'#0b0c222e':p[4]+'17'
   g.fillRect(x,y,rand()*(8+t*85),.4+t)
   if(rand()<bright)ripples.push([x,y,rand()*42+2,rand()*tau,(1-t)**3*bright])
 }
}
export function landscape(i){theme=i;build()}
window.addEventListener('resize',build)
export function render(t,breath){
 const c=ctx,p=palettes[theme]
 c.drawImage(sky,0,0,W,H)
 c.globalCompositeOperation='lighter'
 for(const [x,y,a] of stars){
   c.globalAlpha=.38+.32*sin(a+t);glow(c,x,y,4,'#c0acff88')
 }
 c.save();c.translate(W/2,horizon+H*.03);c.scale(1,.34);glow(c,0,0,H*.18,'#ffcfdf66');c.restore();c.fillStyle=p[4]
 for(const [x,y,w,a,b] of ripples){
   c.globalAlpha=b*(.32+.27*sin(a+t*1.4));c.fillRect(x+9*sin(a+t*.6),y,w,.9)
 }
 c.globalAlpha=1
 const R=Math.min(H*.166,W*.318)*(1+.14*breath)
 c.save();c.translate(W/2,H*.297)
 glow(c,0,0,R*1.55,p[11]+'55')
 c.rotate(.24*sin(t*.24))
 // Project a rippling spherical lattice. Depth changes perspective and luminance.
 const tilt=.65+.33*sin(t*.19),ct=cos(tilt),st=sin(tilt)
 for(let j=0;j<=94;j++){
   const v=PI*(j/94-.5),cv=cos(v),sv=sin(v)
   c.beginPath()
   for(let i=0;i<=160;i++){
     const u=i*tau/160
     const r=1+.117*sin(3*u+v*4+t*.56)*cv+.066*cos(5*u-3*v-t*.48)*cv+.038*sin(6*v+t)
     const a=u+t*.108, x=r*cv*cos(a),y=r*sv,z=r*cv*sin(a)
     const depth=y*st+z*ct,scale=R*4/(4-depth)
     const X=x*scale,Y=(y*ct-z*st)*scale
     c.lineTo(X,Y)
     if(i%2===0){
       const s=(1.1+depth*.55)*Math.min(1.35,R/125)
       c.fillStyle=j%3===0?'#fff5da':p[11]
       c.globalAlpha=.45+depth*.26;c.fillRect(X,Y,s,s)
     }
   }
   c.strokeStyle=j<48?p[10]:p[11];c.lineWidth=j%7===0?1.05:.64;c.globalAlpha=.39;c.stroke()
 }
 for(let i=1;i<=420;i++){
   const a=i*2.4+t*.045,r=R*(1+(i%67)/75+.08*sin(i+t*.5))
   c.fillStyle='#ffe4d7';c.globalAlpha=(.52+.48*sin(i*42+t))*(1-(i%67)/70)
   const s=i%11===0?2:1
   c.fillRect(r*cos(a),r*sin(a)*.88,s,s)
 }
 c.restore();c.globalCompositeOperation='source-over'
}
