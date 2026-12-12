# Generates original illustrated cards for single reading tests (www/reading/cards/single)
import re,math,random,colorsys,os
from PIL import Image,ImageDraw,ImageFont
R=os.path.join(os.path.dirname(__file__),'..','www','reading')
t=open(R+'/data/single.js').read()
items=[(int(n),s) for n,s in re.findall(r'n: (\d+), t: "([^"]+)"',t)]
FB='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf';FS='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
W,H=1200,800
M={}
def reg(sc,ns):
    for n in ns:M[n]=sc
reg('sea',[2,7,28,30,75,19])
reg('whale',[89])
reg('brain',[6,36,40,47,64,73,71,38,70,22,45,82,69,18,1,59,79,91])
reg('music',[17,46,34,90])
reg('forest',[92,10,11,39,58,86,24,26,62])
reg('mammoth',[31,80,44,85])
reg('lizard',[49,88,13,51,65])
reg('bird',[14,77,53,54,52])
reg('space',[84,61,12])
reg('city',[55,56,72,25,76,74,87,3,5,63,67,60,66,35])
reg('book',[4,9,15,21,23,27,29,37,41,68,78,81,16,57,8,33])
reg('food',[42,48,50,83])
reg('factory',[20,32])
reg('stage',[43])
reg('sport',[94])
reg('food',[98])
def hsv(h,s,v):return tuple(int(c*255) for c in colorsys.hsv_to_rgb(h%1,s,v))
def grad(top,bot):
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    for y in range(H):
        k=y/H;d.line((0,y,W,y),fill=tuple(int(top[i]+(bot[i]-top[i])*k) for i in range(3)))
    return im
def circ(d,x,y,r,f):d.ellipse((x-r,y-r,x+r,y+r),fill=f)
def stars(d,r,n=60,y1=H*.6):
    for _ in range(n):
        x,y=r.randint(0,W),r.randint(0,int(y1));circ(d,x,y,r.randint(2,4),(255,255,255))
def hills(d,r,base,col,amp=80,y0=520):
    pts=[(0,H)]
    ph=r.random()*6
    for x in range(0,W+20,20):pts.append((x,y0+base+amp*math.sin(x/190+ph)+amp/2*math.sin(x/70+ph*2)))
    pts.append((W,H));d.polygon(pts,fill=col)
def tree(d,x,y,s,c1,c2=(90,60,40)):
    d.rectangle((x-6*s,y-20*s,x+6*s,y),fill=c2)
    for i in range(3):d.polygon([(x,y-170*s+i*45*s),(x-60*s+i*8*s,y-60*s+i*45*s-45*s+45*s),(x+60*s-i*8*s,y-60*s+i*45*s-45*s+45*s)],fill=c1)
def sun(d,x,y,r,c):
    for k in (2.2,1.6,1.25):
        pass
    circ(d,x,y,r,c)
def bird(d,x,y,s,col,wing=1):
    d.ellipse((x-60*s,y-25*s,x+50*s,y+25*s),fill=col)
    circ(d,x+55*s,y-18*s,20*s,col);d.polygon([(x+72*s,y-22*s),(x+105*s,y-12*s),(x+72*s,y-8*s)],fill=(250,190,60))
    d.polygon([(x-60*s,y),(x-130*s,y+15*s*wing),(x-60*s,y+20*s)],fill=col)
    d.polygon([(x-20*s,y-10*s),(x+20*s,y-120*s*wing),(x+50*s,y-10*s)],fill=tuple(max(0,c-30) for c in col))
    circ(d,x+60*s,y-22*s,4*s,(255,255,255))
SC={}
def sc(f):SC[f.__name__]=f;return f
@sc
def sea(r):
    h=r.choice([.55,.5,.58]);im=grad(hsv(h-.05,.5,.95),hsv(h,.35,1));d=ImageDraw.Draw(im)
    circ(d,880,300,90,(255,230,150))
    for i,c in enumerate([hsv(h,.7,.75),hsv(h,.8,.6),hsv(h,.9,.45)]):
        pts=[(0,H)]
        for x in range(0,W+20,20):pts.append((x,470+i*90+25*math.sin(x/80+i*2)))
        pts.append((W,H));d.polygon(pts,fill=c)
    # boat
    d.polygon([(380,470),(620,470),(570,525),(430,525)],fill=(120,60,40));d.rectangle((495,300,503,470),fill=(70,40,30))
    d.polygon([(505,305),(505,455),(590,455)],fill=(250,250,250));d.polygon([(493,330),(493,455),(430,455)],fill=(240,200,190))
    return im
@sc
def whale(r):
    im=grad(hsv(.55,.6,.8),hsv(.62,.8,.35));d=ImageDraw.Draw(im)
    for i in range(30):circ(d,r.randint(0,W),r.randint(0,H),r.randint(4,14),(255,255,255))
    d.ellipse((260,330,860,610),fill=(40,70,120));d.polygon([(820,470),(1000,360),(1020,400),(930,470),(1030,540),(1000,580)],fill=(40,70,120))
    d.ellipse((300,470,800,620),fill=(200,215,235));circ(d,380,450,10,(255,255,255));circ(d,383,450,5,(20,20,40))
    for a in (-30,0,30):d.line((470,330,470+a,230),fill=(190,220,250),width=10)
    return im
@sc
def brain(r):
    h=r.choice([.72,.8,.9]);im=grad(hsv(h,.5,.35),hsv(h+.05,.6,.15));d=ImageDraw.Draw(im)
    for _ in range(40):circ(d,r.randint(0,W),r.randint(0,H),r.randint(2,5),hsv(h,.2,1))
    for x,y,rr in [(480,330,150),(620,300,160),(740,340,140),(540,450,150),(680,450,150),(420,440,110),(800,450,100)]:circ(d,x,y,rr,hsv(h+.08,.45,.95))
    for x,y,rr in [(480,330,150),(620,300,160),(740,340,140),(540,450,150),(680,450,150)]:d.arc((x-rr+30,y-rr+30,x+rr-30,y+rr-30),200,320,fill=hsv(h+.08,.7,.65),width=8)
    d.line((610,200,610,540),fill=hsv(h+.08,.7,.6),width=6)
    for a in range(0,360,45):
        x,y=1000+150*math.cos(math.radians(a)),230+0*a
    for a in range(8):
        ang=math.radians(a*45);d.line((1000,230,1000+60*math.cos(ang),230+60*math.sin(ang)),fill=hsv(h,.2,1),width=16)
    circ(d,1000,230,45,hsv(h,.2,1));circ(d,1000,230,20,hsv(h,.5,.25))
    return im
@sc
def music(r):
    im=grad((250,200,120),(190,70,90));d=ImageDraw.Draw(im)
    for i in range(5):d.line((0,250+i*26,W,250+i*26),fill=(255,255,255,),width=3)
    for x,y in [(240,328),(420,276),(600,354),(780,302),(960,250)]:
        d.ellipse((x-34,y-24,x+34,y+24),fill=(60,20,50));d.rectangle((x+28,y-190,x+36,y),fill=(60,20,50))
    d.polygon([(280,150),(280,185),(790,140),(790,105)],fill=(60,20,50))
    # guitar
    d.ellipse((600,520,880,740),fill=(150,80,40));d.ellipse((520,570,740,780),fill=(170,95,50));circ(d,650,650,32,(40,20,10))
    d.polygon([(800,560),(1100,380),(1120,410),(840,610)],fill=(100,55,30))
    return im
@sc
def forest(r):
    h=r.choice([.3,.35,.25]);im=grad(hsv(.12,.3,1),hsv(.1,.15,1));d=ImageDraw.Draw(im)
    circ(d,950,220,100,(255,225,140))
    hills(d,r,-60,hsv(h,.35,.7),80);hills(d,r,40,hsv(h,.5,.55),70);hills(d,r,120,hsv(h,.65,.38),60)
    for i in range(9):tree(d,100+i*125+r.randint(-30,30),H-100+r.randint(-30,40),r.uniform(1.2,2),hsv(h,.7,.3+r.random()*.2))
    return im
@sc
def mammoth(r):
    im=grad((190,225,250),(235,245,255));d=ImageDraw.Draw(im)
    d.polygon([(0,520),(250,230),(420,430),(600,250),(850,520)],fill=(215,230,245));d.polygon([(500,520),(820,300),(1050,200),(1200,430),(1200,520)],fill=(200,220,240))
    d.rectangle((0,520,W,H),fill=(245,250,255))
    c=(90,60,50);d.ellipse((330,370,830,640),fill=c);d.ellipse((260,400,520,640),fill=c)
    for x in (380,470,700,780):d.rectangle((x-25,560,x+25,730),fill=(70,45,40))
    d.polygon([(280,480),(180,600),(150,740),(210,740),(250,620),(330,560)],fill=c)
    d.arc((120,520,280,720),90,200,fill=(255,250,235),width=18);d.arc((200,540,340,720),100,190,fill=(255,250,235),width=16)
    circ(d,325,450,8,(255,255,255));d.polygon([(780,420),(850,440),(800,500)],fill=c)
    return im
@sc
def lizard(r):
    im=grad((240,215,160),(205,150,90));d=ImageDraw.Draw(im)
    circ(d,950,200,90,(255,240,190));hills(d,r,40,(150,110,70),50,560)
    c=(70,120,70);d.ellipse((330,460,800,590),fill=c);d.ellipse((730,470,900,570),fill=c)
    d.polygon([(330,520),(120,600),(80,640),(160,620),(340,570)],fill=c)
    for x in (430,700):d.polygon([(x,550),(x-70,640),(x-30,650),(x+30,590)],fill=(55,100,55))
    for x in range(380,800,35):d.polygon([(x,462),(x+15,430),(x+30,462)],fill=(40,80,40))
    circ(d,850,505,10,(255,230,80));circ(d,852,505,4,(0,0,0))
    for x,y in [(150,700),(980,690),(1050,640)]:d.ellipse((x-90,y-30,x+90,y+30),fill=(120,160,80))
    return im
@sc
def bird_(r):
    im=grad(hsv(.55,.5,1),hsv(.5,.2,1));d=ImageDraw.Draw(im)
    for x,y,s in [(250,220,70),(850,180,90)]:
        d.ellipse((x-s,y-s//3,x+s*2,y+s//3+10),fill=(255,255,255));d.ellipse((x+s//2,y-s//2,x+s*2,y+s//3),fill=(255,255,255))
    bird(d,520,380,3.0,(200,60,60),1)
    bird(d,950,560,1.6,(60,140,200),.8);bird(d,200,600,1.3,(240,170,40),.7)
    hills(d,r,150,(80,150,90),70,640)
    return im
SC['bird']=bird_
@sc
def space(r):
    im=grad((20,15,50),(70,30,90));d=ImageDraw.Draw(im);stars(d,r,120,H)
    circ(d,430,420,230,(210,100,60));circ(d,360,340,40,(180,75,45));circ(d,520,520,55,(180,75,45));circ(d,330,500,25,(180,75,45))
    d.arc((120,330,1000,520),200,340,fill=(240,200,150),width=8)
    circ(d,950,200,70,(240,220,170));circ(d,925,185,18,(220,195,140))
    d.polygon([(800,600),(900,540),(1060,540),(1130,600),(1100,640),(840,640)],fill=(210,215,225));circ(d,980,580,30,(120,200,240))
    return im
@sc
def city(r):
    h=r.choice([.6,.7,.55]);im=grad(hsv(h,.6,.6),hsv(h-.1,.5,1));d=ImageDraw.Draw(im)
    circ(d,950,250,110,(255,230,170))
    for layer,(col,y0) in enumerate([(hsv(h,.5,.4),420),(hsv(h,.6,.25),520)]):
        x=-20
        while x<W:
            w=r.randint(90,170);top=y0+r.randint(-120,100);d.rectangle((x,top,x+w,H),fill=col)
            for wy in range(top+20,H,40):
                for wx in range(x+14,x+w-20,32):
                    if r.random()<.55:d.rectangle((wx,wy,wx+14,wy+20),fill=(255,225,130))
            x+=w+r.randint(0,10)
    return im
@sc
def book(r):
    h=r.choice([.08,.1,.05]);im=grad(hsv(h,.35,1),hsv(h,.2,.92));d=ImageDraw.Draw(im)
    for x in (130,1070):
        d.rectangle((x-45,200,x+45,700),fill=(245,235,215));d.rectangle((x-65,180,x+65,215),fill=(230,215,190));d.rectangle((x-65,690,x+65,730),fill=(230,215,190))
        for k in (-25,0,25):d.line((x+k,225,x+k,680),fill=(215,200,175),width=4)
    d.polygon([(300,330),(600,380),(600,690),(300,640)],fill=(250,248,240),outline=hsv(h,.6,.5));d.polygon([(900,330),(600,380),(600,690),(900,640)],fill=(255,252,245),outline=hsv(h,.6,.5))
    d.polygon([(280,650),(600,705),(920,650),(920,675),(600,730),(280,675)],fill=hsv(h,.6,.45))
    for i in range(6):
        y=410+i*38;d.line((340,y-18+i*3,560,y+8),fill=(180,170,150),width=6);d.line((640,y+8,860,y-18+i*3),fill=(180,170,150),width=6)
    circ(d,600,190,70,hsv(h,.6,.9));circ(d,600,190,40,(255,240,200))
    return im
@sc
def food(r):
    im=grad((255,225,190),(250,190,150));d=ImageDraw.Draw(im)
    d.ellipse((200,520,1000,720),fill=(240,240,245));d.ellipse((260,540,940,700),fill=(255,255,255))
    d.polygon([(420,330),(780,330),(740,560),(460,560)],fill=(250,250,250),outline=(200,200,210));d.rectangle((440,345,760,410),fill=(190,110,50))
    d.arc((740,370,860,500),270,90,fill=(230,230,235),width=18)
    for x in (520,600,680):d.line((x,310,x+20,210),fill=(255,255,255),width=10)
    for x,y in [(150,260),(1030,300),(240,430),(990,470)]:d.ellipse((x-60,y-24,x+60,y+24),fill=(90,160,80));d.line((x-60,y,x+60,y),fill=(60,120,50),width=4)
    return im
@sc
def factory(r):
    im=grad((160,190,215),(235,240,245));d=ImageDraw.Draw(im)
    d.rectangle((0,600,W,H),fill=(90,100,110));d.rectangle((200,420,900,620),fill=(120,130,145))
    for x in (260,440):d.rectangle((x,220,x+70,420),fill=(150,95,80))
    for x,y,s in [(300,190,60),(350,120,80),(480,170,70),(560,90,90)]:circ(d,x,y,s,(255,255,255))
    for x in range(250,880,110):d.rectangle((x,470,x+70,540),fill=(250,230,150))
    for k in range(3):
        a=math.radians(k*120+90);cx,cy=1000+0,300
        pts=[(cx+120*math.cos(a+j*.4),cy+120*math.sin(a+j*.4)) for j in range(-2,3)]
        d.line(pts,fill=(60,170,90),width=24)
        e=pts[-1];d.polygon([e,(e[0]+30*math.cos(a+1.2),e[1]+30*math.sin(a+1.2)),(e[0]+30*math.cos(a-.2),e[1]+30*math.sin(a-.2))],fill=(60,170,90))
    return im
@sc
def stage(r):
    im=grad((90,20,50),(40,10,30));d=ImageDraw.Draw(im)
    d.polygon([(0,0),(330,0),(180,800),(0,800)],fill=(150,30,60));d.polygon([(1200,0),(870,0),(1020,800),(1200,800)],fill=(150,30,60))
    d.polygon([(600,0),(350,720),(850,720)],fill=(255,240,200,));d.rectangle((0,700,W,H),fill=(120,70,40))
    d.ellipse((350,650,850,760),fill=(255,230,170))
    d.ellipse((560,300,640,340),fill=(40,20,30))
    circ(d,600,290,26,(255,225,205));d.polygon([(600,320),(540,450),(660,450)],fill=(255,190,210));d.line((600,450,560,620),fill=(255,205,220),width=14);d.line((600,450,680,540),fill=(255,205,220),width=14)
    d.polygon([(540,450),(660,450),(760,480),(440,480)],fill=(255,190,210))
    return im
SC['stage']=stage
@sc
def sport(r):
    im=grad((120,200,250),(200,235,255));d=ImageDraw.Draw(im)
    d.rectangle((0,470,W,H),fill=(40,150,70))
    for i in range(0,W,150):d.rectangle((i,470,i+75,H),fill=(48,165,80))
    d.line((0,560,W,560),fill=(255,255,255),width=6);circ(d,600,650,70,(255,255,255),)
    d.rectangle((820,250,1120,480),outline=(255,255,255),width=10)
    for x in range(840,1120,40):d.line((x,260,x,470),fill=(235,240,245),width=3)
    for y in range(280,470,40):d.line((830,y,1110,y),fill=(235,240,245),width=3)
    circ(d,420,520,70,(255,255,255));
    for a in range(0,360,72):
        x=420+36*math.cos(math.radians(a));y=520+36*math.sin(math.radians(a));circ(d,int(x),int(y),14,(30,30,40))
    circ(d,420,520,16,(30,30,40))
    circ(d,200,230,60,(255,235,150));circ(d,200,230,60,(255,235,150))
    return im
def title_wrap(d,txt,ft,mw):
    c='';L=[]
    for w in txt.split():
        x=(c+' '+w).strip()
        if d.textlength(x,font=ft)<=mw:c=x
        else:L.append(c);c=w
    L.append(c);return L
os.makedirs(R+'/cards/single',exist_ok=True)
for n,title in items:
    r=random.Random(n*131);im=SC[M.get(n,'city')](r).convert('RGBA')
    ov=Image.new('RGBA',(W,H),(0,0,0,0));od=ImageDraw.Draw(ov)
    for y in range(int(H*.58),H):od.line((0,y,W,y),fill=(8,15,35,int(240*((y-H*.58)/(H*.42))**1.0)))
    im=Image.alpha_composite(im,ov);d=ImageDraw.Draw(im)
    tag='IELTS READING PASSAGE'
    ft=ImageFont.truetype(FS,34);tw=d.textlength(tag,font=ft)
    d.rounded_rectangle((36,36,36+tw+44,100),radius=32,fill=(255,255,255,235));d.text((58,48),tag,font=ft,fill=(30,64,175))
    sz=70
    while True:
        f=ImageFont.truetype(FB,sz);L=title_wrap(d,title,f,W-100)
        if len(L)<=3 and len(L)*sz*1.15<=240:break
        sz-=4
    y=H-60-int(len(L)*sz*1.15)
    for l in L:
        d.text((52,y+3),l,font=f,fill=(0,0,0,150));d.text((50,y),l,font=f,fill=(255,255,255));y+=int(sz*1.15)
    im.convert('RGB').resize((600,400),Image.LANCZOS).save(R+'/cards/single/test-%02d.jpg'%n,quality=86,optimize=True)
