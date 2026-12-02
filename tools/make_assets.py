# ADS v22 — pembuat aset bonsai (dijalankan sekali; hasil WebP ada di assets/bonsai/). python3 make_assets.py
import numpy as np, cv2, random, math, json
from PIL import Image, ImageDraw, ImageFilter
OUT='/home/claude/w/ADS-DIGITAL/assets/bonsai/'
SRC=Image.open('/mnt/user-data/uploads/295552.webp').convert('RGBA')
PAL={'light':{'leaf':[(96,162,44),(120,180,54),(78,142,40),(152,192,66)],'moss':[(74,126,32),(100,154,42),(130,176,56)],'k':1.0},
     'dark':{'leaf':[(46,92,32),(58,106,36),(40,78,28),(84,118,42)],'moss':[(46,90,28),(66,112,34),(92,136,42)],'k':.9}}
S4=4
def mkleaf(theme,rnd,L=100,ratio=.6,lit=1.0,dim=1.0):
    pal=PAL[theme]['leaf']; base=np.array(rnd.choice(pal),np.float32)*dim
    Wc=int(L*S4); Hc=int(L*ratio*S4*1.5); cy=Hc//2
    yy,xx=np.mgrid[0:Hc,0:Wc].astype(np.float32); u=xx/Wc
    hw=(np.sin(np.pi*np.clip(u,0,1)**.7)**.9)*(1-.3*u)*L*ratio*S4/2+1e-3
    bend=rnd.uniform(-.1,.1)*L*S4*np.sin(np.pi*u)
    v=(yy-cy-bend)/hw; m=(np.abs(v)<=1)&(u>=0)&(u<=1)
    sh=.80+.28*lit*(-v*.7)+.06*(1-u)
    rgb=base[None,None,:]*sh[...,None]
    rgb=rgb*(1+.10*np.sin(u*9+rnd.random()*6)[...,None]*.5)
    mid=(np.abs(v)<.045)&(u>.03); rgb[mid]=rgb[mid]*.7+np.array([205,225,120])*.3
    for i in range(1,9):
        d=np.abs(u-np.abs(v)*.34-i/9.5); sv=(d<.010)&(np.abs(v)<.95)&(u>.06); rgb[sv]=rgb[sv]*.82+np.array([195,220,110])*.18
    sp=np.exp(-(((u-.42)/.16)**2+((v+.38)/.30)**2)); rgb+=sp[...,None]*np.array([60,60,25])*.9*lit
    ed=np.clip(1-np.abs(v),0,1); rgb*=(.72+.28*np.clip(ed*5,0,1))[...,None]
    rgb=rgb+np.random.RandomState(rnd.randint(0,99)).normal(0,5,rgb.shape[:2])[...,None]
    rgb=np.clip(rgb,0,255).astype(np.uint8)
    a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.3)*255
    im=Image.fromarray(np.dstack([rgb,a.astype(np.uint8)]),'RGBA').resize((Wc//S4,Hc//S4),Image.LANCZOS)
    sq=Image.new('RGBA',(2*im.width+4,2*im.width+4)); sq.paste(im,(im.width+2,sq.height//2-im.height//2),im); return sq
def mkflower(theme,rnd,R=22):
    S=6; N=2*R*S; yy,xx=np.mgrid[0:N,0:N].astype(np.float32); c=N/2
    out=np.zeros((N,N,4),np.float32); rot=rnd.uniform(0,6.28)
    for k in range(5):
        th=rot+k*2*math.pi/5; ca,sa=math.cos(th),math.sin(th)
        px=(xx-c)*ca+(yy-c)*sa; py=-(xx-c)*sa+(yy-c)*ca
        t=px/(R*S*.96); w=np.sin(np.pi*np.clip(t,0,1)**.75)*R*S*.47*(1-.12*t)
        notch=(t>.9)&(np.abs(py)<R*S*.05); m=(t>.05)&(t<1)&(np.abs(py)<w)&~notch
        v=py/(w+1e-3)
        col=np.zeros((N,N,3),np.float32); col[...]=np.array([255,252,244])
        col=col*(1-np.clip(t,0,1)[...,None]*.0)+ (np.array([248,222,212])-col)*np.clip((t-.62)*1.8,0,1)[...,None]*.7
        col+= (np.array([250,236,190])-col)*np.clip(.5-t,0,1)[...,None]*1.2
        col*= (.84+.16*np.clip(1-np.abs(v)**3,0,1)-.08*np.exp(-(v/.07)**2))[...,None]
        col*= (.9+.1*rnd.random())
        a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.0)
        out[...,:3]=out[...,:3]*(1-a[...,None])+col*a[...,None]; out[...,3]=np.maximum(out[...,3],a)
    r=np.hypot(xx-c,yy-c)/(R*S)
    for k in range(16):
        th=rnd.uniform(0,6.28); ln=rnd.uniform(.16,.27); cv2.line(out,(int(c),int(c)),(int(c+math.cos(th)*ln*R*S),int(c+math.sin(th)*ln*R*S)),(235,205,120,1),1,cv2.LINE_AA)
        cv2.circle(out,(int(c+math.cos(th)*ln*R*S),int(c+math.sin(th)*ln*R*S)),int(R*S*.028),(226,142,18,1),-1,cv2.LINE_AA)
    disc=np.clip(1-r/.12,0,1)[...,None]; out[...,:3]=out[...,:3]*(1-disc)+np.array([214,168,40])*disc
    out[...,3]=np.maximum(out[...,3],disc[...,0])
    out[...,3]=np.clip(out[...,3],0,1)*255
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8),'RGBA').resize((2*R,2*R),Image.LANCZOS)
def rot_paste(layer,spr,x,y,ang,shadow=False,dim=1.0):
    r=spr.rotate(-math.degrees(ang),Image.BICUBIC,expand=True)
    if dim!=1.0:
        a=r.split()[3]; rgb=Image.eval(r.convert('RGB'),lambda p:int(p*dim)); r=Image.merge('RGBA',(*rgb.split(),a))
    if shadow:
        sh=Image.new('RGBA',r.size,(0,0,0,0)); sh.putalpha(r.split()[3].point(lambda p:int(p*.45))); sh=sh.filter(ImageFilter.GaussianBlur(2.2))
        layer.alpha_composite(sh,(int(x-r.width/2+3),int(y-r.height/2+4)))
    layer.alpha_composite(r,(int(x-r.width/2),int(y-r.height/2)))
def twig(layer,x0,y0,ang,L,r0,rnd,dim=1.0):
    pts=[];c1=ang+rnd.uniform(-.6,.6);c2=ang+rnd.uniform(-.7,.7)
    p0=np.array([x0,y0],float);p1=p0+L*.33*np.array([math.cos(c1),math.sin(c1)]);p3=p0+L*np.array([math.cos(ang+rnd.uniform(-.4,.4)),math.sin(ang+rnd.uniform(-.4,.4))])-np.array([0,L*.12]);p2=p3-L*.3*np.array([math.cos(c2),math.sin(c2)])
    d=ImageDraw.Draw(layer)
    for i in range(46):
        t=i/45;q=(1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t*t*p2+t**3*p3;rr=r0*(1-.72*t)+.9
        pts.append((q[0],q[1]))
        d.ellipse([q[0]-rr,q[1]-rr+rr*.3,q[0]+rr,q[1]+rr+rr*.3],fill=(int(42*dim),int(28*dim),int(17*dim),255))
        d.ellipse([q[0]-rr,q[1]-rr,q[0]+rr,q[1]+rr],fill=(int(96*dim),int(66*dim),int(40*dim),255))
        d.ellipse([q[0]-rr*.55,q[1]-rr*.85,q[0]+rr*.25,q[1]-rr*.1],fill=(int(138*dim),int(104*dim),int(66*dim),255))
    return pts
def tang(pts,i):
    a=pts[max(0,i-1)];b=pts[min(len(pts)-1,i+1)];return math.atan2(b[1]-a[1],b[0]-a[0])
def grade(img,theme):
    a=np.array(img)[...,3].astype(np.float32)/255; rgb=np.array(img.convert('RGB'))
    lab=cv2.cvtColor(rgb,cv2.COLOR_RGB2LAB).astype(np.float32); L=lab[...,0]
    L2=cv2.createCLAHE(clipLimit=2.4,tileGridSize=(6,8)).apply(L.astype(np.uint8)).astype(np.float32); L=L*.45+L2*.55
    ao=np.clip(cv2.GaussianBlur(L,(0,0),5)-L,0,40)/40; L=L-ao*(30 if theme=='dark' else 22)
    h=cv2.GaussianBlur(L,(0,0),1.5); gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)
    L=L+(gx*-.6+gy*.8)*(.9 if theme=='dark' else .7)
    lab[...,0]=np.clip(L,0,255); f=cv2.cvtColor(lab.astype(np.uint8),cv2.COLOR_LAB2RGB).astype(np.float32)/255
    hsv=cv2.cvtColor((f*255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32); green=((hsv[...,0]>28)&(hsv[...,0]<90)).astype(np.float32)[...,None]
    if theme=='light':
        f=f*np.array([1.06,1.0,.90]); f=f**.94
        hsv=cv2.cvtColor(np.clip(f*255,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32); hsv[...,1]=np.clip(hsv[...,1]*(1+.18*green[...,0]),0,255)
        f=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32)/255
    else:
        f=(f**1.08)*np.array([.93,.84,.74])*(1-.18*green)+f*0*green
        sh=np.roll(cv2.GaussianBlur(a,(0,0),2),(5,-5),(0,1)); rim=np.clip(a-sh,0,1)[...,None]
        f=f+rim*np.array([.95,.58,.22])*.55
        f=np.clip(f*1.0,0,1)
    out=np.dstack([np.clip(f*255,0,255).astype(np.uint8),(a*255).astype(np.uint8)]); return Image.fromarray(out,'RGBA')
def norm_pts(alpha,region):
    m=(alpha>128).astype(np.uint8); cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    P=np.vstack([c[:,0,:] for c in cs]); P=P[[region(p) for p in P]]; return P
def build(name,base,pad,region,ntw,theme,rnd,bottom_ground=False):
    pl,pt,pr,pb=pad; W,H=base.width+pl+pr,base.height+pt+pb
    tree=Image.new('RGBA',(W,H),(0,0,0,0)); tree.paste(base,(pl,pt))
    g=grade(tree,theme); al=np.array(g)[...,3]
    gn=cv2.GaussianBlur(al.astype(np.float32)/255,(0,0),7); gy_,gx_=np.gradient(gn)
    P=norm_pts(al,region); back=Image.new('RGBA',(W,H),(0,0,0,0)); front=Image.new('RGBA',(W,H),(0,0,0,0))
    fl=[];tw=[];lv=[]
    dimb=.62 if theme=='dark' else .72
    for i in range(ntw):
        px,py=P[rnd.randrange(len(P))]; nx,ny=-gx_[py,px],-gy_[py,px]; n=math.hypot(nx,ny)+1e-6
        dx,dy=nx/n,ny/n-.5; ang=math.atan2(dy,dx)+rnd.uniform(-.35,.35)
        isback=i%3==0; layer=back if isback else front; dim=dimb if isback else 1.0
        Lg=rnd.uniform(70,170); pts=twig(layer,px,py,ang,Lg,rnd.uniform(3,5.2),rnd,dim)
        nodes=range(rnd.randint(8,14),46,rnd.randint(9,13))
        for j,k in enumerate(nodes):
            tg=tang(pts,k); side=1 if j%2 else -1; la=tg+side*rnd.uniform(.5,1.15)
            lf=mkleaf(theme,rnd,rnd.uniform(46,82),rnd.uniform(.5,.7),lit=rnd.uniform(.4,1.2),dim=dim*rnd.uniform(.85,1.1))
            rot_paste(layer,lf,pts[k][0],pts[k][1],la,shadow=not isback)
        tx,ty=pts[-1]; ta=tang(pts,45)
        for s in (-1,1):
            lf=mkleaf(theme,rnd,rnd.uniform(40,66),.58,lit=rnd.uniform(.5,1.2),dim=dim); rot_paste(layer,lf,tx,ty,ta+s*rnd.uniform(.4,.9),shadow=not isback)
        if not isback and rnd.random()<.62:
            Rr=rnd.randint(19,28); fo=mkflower(theme,rnd,Rr); rot_paste(layer,fo,tx+math.cos(ta)*6,ty+math.sin(ta)*6-4,rnd.uniform(0,6.28),shadow=True); fl.append([round(tx+math.cos(ta)*6),round(ty+math.sin(ta)*6-4),Rr])
        elif not isback: tw.append([round(tx),round(ty),round(ta,3)])
        if not isback and len(lv)<9 and rnd.random()<.6: lv.append([round(pts[30][0]),round(pts[30][1]),round(tang(pts,30)-1.57,3),rnd.randint(0,3)])
    out=Image.new('RGBA',(W,H),(0,0,0,0)); out.alpha_composite(back); out.alpha_composite(g); out.alpha_composite(front)
    return out,fl,tw,lv,al
def shadow_for(alpha_full,W,H,kind,pad=70):
    a=np.pad(alpha_full.astype(np.float32)/255,((pad,pad),(pad,pad)))
    yy=np.arange(a.shape[0])[:,None]/a.shape[0]
    if kind=='root':
        wy=np.clip((yy-.60)/.34,0,1)
        c=cv2.GaussianBlur(np.roll(a,5,0),(0,0),2.6)*wy*.8
        amb=cv2.GaussianBlur(np.roll(np.roll(a,14,0),8,1),(0,0),22)*(.30+.55*wy)
        mid=cv2.GaussianBlur(np.roll(a,8,0),(0,0),7)*(.12+.3*wy)
        s=1-(1-c)*(1-amb)*(1-mid)
    else:
        s=1-(1-cv2.GaussianBlur(np.roll(np.roll(a,10,0),-6,1),(0,0),3)*.5)*(1-cv2.GaussianBlur(np.roll(np.roll(a,26,0),-14,1),(0,0),20)*.55)
    s=np.clip(s,0,1)
    out=np.zeros(s.shape+(4,),np.uint8); out[...,3]=(s*255).astype(np.uint8); out[...,:3]=(12,7,3)
    return Image.fromarray(out,'RGBA')
def ground(theme,cw,ch,al,rnd):
    G=Image.new('RGBA',(cw,ch),(0,0,0,0)); d=ImageDraw.Draw(G); mp=PAL[theme]['moss']
    ys,xs=np.where(al[ch-260:,:]>90); ys=ys+ch-260
    def rp():
        i=rnd.randrange(len(xs)); return xs[i],ys[i]
    # tanah di tepi bawah (menyamarkan potongan)
    band=Image.new('L',(cw,ch),0); bd=ImageDraw.Draw(band)
    for _ in range(900):
        x,y=rp(); r=rnd.uniform(2,6); cx=x+rnd.uniform(-22,22); cy=y+rnd.uniform(-4,16); bd.ellipse([cx-r,cy-r,cx+r,cy+r],fill=rnd.randint(120,255))
    band=band.filter(ImageFilter.GaussianBlur(2))
    soil=Image.new('RGBA',(cw,ch),(38,26,15,255)); G.paste(soil,(0,0),band.point(lambda p:int(p*.75)))
    for _ in range(1300):
        x,y=rp(); x+=rnd.uniform(-26,26); y+=rnd.uniform(-2,18); r=rnd.uniform(1,3.4); c=rnd.choice([(30,20,12),(52,36,22),(74,52,32),(96,70,44)])
        d.ellipse([x-r,y-r*.8,x+r,y+r*.8],fill=c+(255,)); d.point((x-r*.3,y-r*.4),fill=(150,118,80,255))
    for _ in range(70):   # serpihan kulit kayu
        x,y=rp(); x+=rnd.uniform(-30,30); y+=rnd.uniform(0,16); w=rnd.uniform(3,9); h=rnd.uniform(2,4); a=rnd.uniform(0,3.14)
        pts=[(x+math.cos(a)*w,y+math.sin(a)*w*.4),(x+math.cos(a+1.9)*h,y+math.sin(a+1.9)*h),(x-math.cos(a)*w,y-math.sin(a)*w*.4),(x+math.cos(a-1.9)*h,y+math.sin(a-1.9)*h)]
        d.polygon(pts,fill=rnd.choice([(88,60,36,255),(112,80,48,255),(66,44,26,255)]))
    for _ in range(7):   # kerikil
        x,y=rp(); x+=rnd.uniform(-60,60); y+=rnd.uniform(6,20); r=rnd.uniform(3,7); d.ellipse([x-r,y-r*.65,x+r,y+r*.65],fill=(96,92,84,255)); d.ellipse([x-r*.6,y-r*.6,x+r*.2,y-r*.1],fill=(140,136,126,255))
    for _ in range(26):  # lumut
        x,y=rp(); y-=rnd.uniform(0,70) if rnd.random()<.6 else 0; rr=rnd.uniform(8,22)
        for _k in range(int(rr*3.2)):
            a=rnd.uniform(0,6.28); q=rnd.random()**.6*rr; px=x+math.cos(a)*q*1.3; py=y+math.sin(a)*q*.55; r=rnd.uniform(.9,2.4); c=rnd.choice(mp)
            c=tuple(int(min(255,v*rnd.uniform(.7,1.1))) for v in c); d.ellipse([px-r,py-r,px+r,py+r],fill=c+(235,))
    G=G.filter(ImageFilter.GaussianBlur(.5))
    # hapus lumut/tanah pada bagian yang jauh di atas dasar -> hanya pita bawah (alpha dipudarkan di atas)
    ga=np.array(G); fade=np.clip((np.arange(ch)[:,None]-(ch-300))/120,0,1); ga[...,3]=(ga[...,3]*fade).astype(np.uint8)
    return Image.fromarray(ga,'RGBA')
def save(im,name,q=80): im.save(OUT+name,quality=q,method=6)
if __name__=='__main__':
    data={}
    rd=random.Random(11)
    root0=SRC.crop((16,0,1023,1536)).resize((820,1250),Image.LANCZOS)
    br0=SRC.crop((440,0,880,900)).rotate(90,expand=True); br0=br0.crop(br0.getbbox()); br0=br0.resize((720,int(720*br0.height/br0.width)),Image.LANCZOS)
    sh_done=False
    for theme in('light','dark'):
        rnd=random.Random(5 if theme=='light' else 5)   # sama agar posisi bunga identik di kedua tema
        pad=(110,100,110,24)
        root,fl,tw,lv,al=build('root',root0,pad,lambda p:150<p[1]<1000 and True,15,theme,rnd)
        rnd2=random.Random(9)
        g=ground(theme,root.width,root.height,np.array(root)[...,3],rnd2)
        save(root,f'root-{theme}.webp',80); save(g,f'ground-{theme}.webp',78)
        data['root']=dict(w=root.width,h=root.height,fl=fl,tw=tw,lv=lv)
        if not sh_done: save(shadow_for(al,root.width,root.height,'root'),'root-shadow.webp',70)
        rnd=random.Random(21)
        brn,fl,tw,lv,al=build('branch',br0,(90,80,0,30),lambda p:p[1]<br0.height+80 and p[0]<br0.width+30,9,theme,rnd)
        save(brn,f'branch-{theme}.webp',80)
        data['branch']=dict(w=brn.width,h=brn.height,fl=fl,tw=tw,lv=lv)
        if not sh_done: save(shadow_for(np.array(brn)[...,3],brn.width,brn.height,'branch'),'branch-shadow.webp',65); sh_done=True
        sheet=Image.new('RGBA',(4*110,130),(0,0,0,0)); r3=random.Random(3)
        for i in range(4):
            sq=mkleaf(theme,r3,rnd_len:=90,.62,lit=1.0-.18*i,dim=1.0-.07*i).rotate(90,Image.BICUBIC); cx,cy=sq.width//2,sq.height//2
            sheet.alpha_composite(sq.crop((cx-55,cy-120,cx+55,cy+10)),(i*110,0))
        save(sheet,f'leaves-{theme}.webp',80)
    open('/home/claude/w/ADS-DIGITAL/bonsai-data.js','w').write('window.BZD='+json.dumps(data,separators=(',',':'))+';')
    print({k:(v['w'],v['h'],len(v['fl']),len(v['tw']),len(v['lv'])) for k,v in data.items()})
