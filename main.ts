import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env,V=['#VALUE!'],NU=['#NUM!'],NA=['#N/A'],RF=['#REF!'],NM=['#NAME?'],D0=['#DIV/0!'],z=Array.isArray,F=x=>Number.isFinite(x)?x:NU,ty=v=>typeof v,mn=Math.min,mx=Math.max,S='string',U='number',B='boolean',ar=(a,l,h)=>a.length>=l&&a.length<=h,TK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y,co=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const P=s=>{let t=[],m,i=0;TK.lastIndex=0;while(TK.lastIndex<s.length&&(m=TK.exec(s)))t.push(m);
const o=v=>t[i]?.[5]==v,OPS=['= <> < > <= >=','&','+-','*/','^'],
pr=()=>{let x=t[i++];
if(x[1]!=null)return['l',+x[1]];if(x[2]!=null)return['l',x[2].slice(1,-1).replaceAll('""','"')];
if(x[3]!=null){let[p,q]=x[3].replaceAll('$','').split(':').map(co);return q?['g',mn(p[0],q[0]),mn(p[1],q[1]),mx(p[0],q[0]),mx(p[1],q[1])]:['r',...p]}
if(x[4]!=null){let w=x[4].toUpperCase();if(!o('('))return w=='TRUE'||w=='FALSE'?['l',w=='TRUE']:['n'];i++;let a=[];if(!o(')'))do a.push(cm());while(o(',')&&i++);i++;return['f',w,a]}
let e=cm();i++;return e},
sg=()=>o('-')||o('+')?['u',t[i++][5],sg()]:pr(),pc=()=>{let a=sg();while(o('%')){i++;a=['%',a]}return a},
cm=(k=0)=>{if(k>4)return pc();let a=cm(k+1);while(OPS[k].includes(t[i]?.[5]))a=['b',t[i++][5],a,cm(k+1)];return a};return cm()};
const W=text=>{const cells=[],fs=[],col=(n,out)=>{if(n?.[0]=='r'){let h=cells[n[2]*32+n[1]];h?.ast&&out.push(h)}
else if(n?.[0]=='g')for(let h of fs)h.c>=n[1]&&h.c<=n[3]&&h.r>=n[2]&&h.r<=n[4]&&out.push(h);else n?.forEach?.(x=>col(x,out))};
for(let line of text.split('\n')){if(!line)continue;let t=line.indexOf('\t'),ref=line.slice(0,t),b=line.slice(t+1),[c,r]=co(ref),x={c,r,ref};
if(b[0]=='='){x.ast=P(b.slice(1));fs.push(x)}else x.val=b[0]=="'"?b.slice(1):b=='TRUE'||b=='FALSE'?b=='TRUE':/^-?\d+\.?\d*$/.test(b)?+b:b;cells[r*32+c]=x}
for(let f of fs){let out=[];col(f.ast,out);f.d=out}
for(let f of fs){let seen=new Set(),st=[...f.d];while(st.length){let x=st.pop();if(x==f){f.circ=1;break}if(!seen.has(x)){seen.add(x);st.push(...x.d)}}}
const cv=(c,r)=>{let x=cells[r*32+c];if(!x)return null;if(!x.ast)return x.val;if(x.circ)return['#CIRC!'];x.val??=ev(x.ast)??0;return x.val},
NT=/^\s*([+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?)\s*(%?)\s*$/i,
tn=v=>ty(v)==U||z(v)?v:v===null?0:ty(v)==B?v?1:0:(m=>m?m[4]?+m[1]/100:+m[1]:V)(NT.exec(v)),
tt=v=>ty(v)==S||z(v)?v:v===null?'':ty(v)==B?v?'TRUE':'FALSE':''+Number(v.toPrecision(15)),
tb=v=>ty(v)==B||z(v)?v:v===null?false:ty(v)==U?v!==0:(u=>u=='TRUE'||u=='FALSE'?u=='TRUE':V)(v.toUpperCase()),
wh=v=>z(v)?v:Math.trunc(v),ia=(a,i)=>wh(tn(ev(a[i]))),rk=v=>ty(v)==U?0:ty(v)==S?1:2,
ord=(a,b)=>{a=a??(ty(b)==U?0:ty(b)==S?'':false);b=b??(ty(a)==U?0:ty(a)==S?'':false);
let d=rk(a)-rk(b);if(d)return d<0?-1:1;if(ty(a)==S){a=a.toLowerCase();b=b.toLowerCase()}else{a=+a;b=+b}return a<b?-1:a>b?1:0},
rect=n=>n[0]=='g'?n.slice(1):n[0]=='r'?[n[1],n[2],n[1],n[2]]:null,
rc=q=>{let o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(cv(c,r));return o},
nums=a=>{let o=[];for(let x of a){let q=rect(x);if(q){for(let v of rc(q)){if(z(v))return v;if(ty(v)==U)o.push(v)}}else{let v=tn(ev(x));if(z(v))return v;o.push(v)}}return o},
look=(v,l,tp)=>{let f=-1;for(let k=0;k<l.length;k++){let x=l[k];if(x===null||z(x)||rk(x)!=rk(v))continue;let o=ord(x,v);if(!tp){if(!o)return k}else if(tp>0?o<=0:o>=0)f=k;else break}return f},
agg=(a,name)=>{let xs=nums(a);if(ty(xs[0])==S)return xs;let s=xs.reduce((p,x)=>p+x,0);
return name=='SUM'?F(s):name=='AVERAGE'?xs.length?F(s/xs.length):D0:xs.length?(name=='MIN'?mn(...xs):mx(...xs)):0},
side=(a,name)=>{if(!ar(a,1,2))return V;let t=tt(ev(a[0]));if(z(t))return t;
let n=a.length>1?ia(a,1):1;if(z(n))return n;if(n<0)return V;return name=='LEFT'?t.slice(0,n):n?t.slice(-n):''},
part=(a,name)=>{if(!ar(a,1,1))return V;let n=tn(ev(a[0]));if(z(n))return n;n=Math.floor(n);if(n<61||n>2958465)return NU;
let d=new Date((n-25569)*864e5);return name=='YEAR'?d.getUTCFullYear():name=='MONTH'?d.getUTCMonth()+1:d.getUTCDate()},
FN={SUM:agg,AVERAGE:agg,MIN:agg,MAX:agg,LEFT:side,RIGHT:side,YEAR:part,MONTH:part,DAY:part,
COUNT:a=>{let n=0;for(let x of a){let q=rect(x);if(q){for(let v of rc(q))if(ty(v)==U)n++;continue}
let v=ev(x);if(ty(v)==U||ty(v)==B||ty(v)==S&&!z(tn(v)))n++}return n},
IF:a=>{if(!ar(a,2,3))return V;let c=tb(ev(a[0]));return z(c)?c:c?ev(a[1]):a.length>2?ev(a[2]):false},
VLOOKUP:a=>{if(!ar(a,3,4))return V;let v=ev(a[0]);if(z(v))return v;if(v===null)return NA;let q=rect(a[1]);if(!q)return V;
let c=ia(a,2);if(z(c))return c;let ap=a.length>3?tb(ev(a[3])):true;if(z(ap))return ap;
if(c<1)return V;if(c>q[2]-q[0]+1)return RF;let k=look(v,rc([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?NA:cv(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(!ar(a,2,3))return V;let q=rect(a[0]);if(!q)return V;let r=ia(a,1);if(z(r))return r;let c=1;
if(a.length>2){c=ia(a,2);if(z(c))return c}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}
if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return RF;return cv(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(!ar(a,2,3))return V;let v=ev(a[0]);if(z(v))return v;if(v===null)return NA;let q=rect(a[1]);if(!q)return V;let tp=1;
if(a.length>2){tp=ia(a,2);if(z(tp))return tp;tp=Math.sign(tp)}
if(q[1]!=q[3]&&q[0]!=q[2])return NA;let k=look(v,rc(q),tp);return k<0?NA:k+1},
CONCAT:a=>{let s='';for(let x of a){let q=rect(x);for(let v of q?rc(q):[ev(x)]){let t=tt(v);if(z(t))return t;s+=t}}return s},
LEN:a=>{if(!ar(a,1,1))return V;let t=tt(ev(a[0]));return z(t)?t:t.length},
DATE:a=>{if(!ar(a,3,3))return V;let p=a.map(x=>wh(tn(ev(x))));for(let v of p)if(z(v))return v;
if(p[0]<1900||p[0]>9999)return NU;let s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s>=61&&s<=2958465?s:NU}},
show=v=>z(v)?v[0]:ty(v)==S?JSON.stringify(v):ty(v)==B?v?'TRUE':'FALSE':v===null?'0':''+(v===0?0:v),
ev=n=>{let k=n[0];
if(k=='l')return n[1];if(k=='r')return cv(n[1],n[2]);if(k=='g')return V;if(k=='n')return NM;
if(k=='u'){let v=ev(n[2]);if(n[1]=='+')return v;let x=tn(v);return z(x)?x:x===0?0:-x}
if(k=='%'){let x=tn(ev(n[1]));return z(x)?x:x/100}
if(k=='f')return n[1]in FN?FN[n[1]](n[2],n[1]):NM;
let op=n[1],a=ev(n[2]),b=ev(n[3]);
if(op=='&'){let s=tt(a);if(z(s))return s;let t=tt(b);return z(t)?t:s+t}
if('=<>'.includes(op[0])){if(z(a))return a;if(z(b))return b;let o=ord(a,b);
return op=='='?!o:op=='<>'?!!o:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0}
let x=tn(a);if(z(x))return x;let y=tn(b);if(z(y))return y;let p;
return op=='+'?F(x+y):op=='-'?F(x-y):op=='*'?F(x*y):op=='/'?y===0?D0:F(x/y):
x===0&&y===0?NU:x===0&&y<0?D0:Number.isNaN(p=Math.pow(x,y))?NU:F(p)};
return fs.map(f=>`${f.ref}\t${show(cv(f.c,f.r))}\n`).join('')};
for(let e of fs.readdirSync(I)){fs.mkdirSync(`${O}/${e}`,{recursive:true});fs.writeFileSync(`${O}/${e}/values.txt`,W(fs.readFileSync(`${I}/${e}/workbook.txt`,'utf8')))}
