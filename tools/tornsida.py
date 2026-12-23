# Tornsidan före/efter för omritningen: python tools/tornsida.py (bilderna från tools/omritning.mjs, ikonen och GC från git main)
from PIL import Image
import glob, os, io, subprocess
UT='D:/GamesProjects/kontrolltorn/app/rapporter/dustmote-attic-omritning/'; os.makedirs(UT+'b',exist_ok=True)
G=[('hem','Huset',['hem-nyborjare','hem-langre','hem-alla']),
('rum','Rummen',['rum-01-farstu','rum-02-bibliotek','rum-03-kok','rum-04-verkstad','rum-05-vaxthus','rum-06-musik','rum-07-sovrum','rum-08-observatorium','rum-09-syrum','rum-10-leksak','rum-11-klockloft','rum-12-vind','rum-13-julvinden']),
('lagen','Lägena, zoom och ledtråd',['lage-natt','lage-skugga','lage-ord','lage-gata','rum-zoom','rum-ledtrad']),
('guide','Guiden',['guide-1','guide-2','guide-3','guide-5']),
('rutor','Rutor och menyer',None)]
N={'hem-nyborjare':'Ny spelare','hem-langre':'En bit in','hem-alla':'Hela huset öppet'}
alla=[os.path.basename(f)[:-10] for f in sorted(glob.glob('tools/out/omritning/*-efter.png'))]
G[-1][2] is None
G=[(a,b,c or [x for x in alla if x.startswith('ruta-') and os.path.exists(f'tools/out/omritning/{x}-fore.png')]) for a,b,c in G]
def spara(im,n,w=585):
    im=im.convert('RGB'); 
    if im.width!=w: im=im.resize((w,im.height*w//im.width),Image.LANCZOS)
    im.save(f'{UT}b/{n}.jpg',quality=88,subsampling=0)
def gammal(p): return Image.open(io.BytesIO(subprocess.check_output(['git','show','v1.3.0:'+p])))
def par(n,t): return f'<div class="par"><figure><img loading="lazy" src="b/{n}-fore.jpg" alt="Före"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{n}-efter.jpg" alt="Efter"><figcaption class="e">Efter</figcaption></figure><p class="bas">{t}</p></div>'
h='';nav='';tot=0
def sek(i,t,ps):
    global h,nav; nav+=f'<a href="#{i}">{t}</a> '; h+=f'<section id="{i}"><h2>{t} <span>{len(ps)} vyer</span></h2><div class="rad">'+''.join(ps)+'</div></section>'
for i,t,ns in G:
    ps=[]
    for n in ns:
        for s in ('fore','efter'): spara(Image.open(f'tools/out/omritning/{n}-{s}.png'),f'{n}-{s}')
        ps.append(par(n,N.get(n,n.split('-',1)[1].replace('-',' ').lstrip('0123456789 ').capitalize()))); tot+=1
    sek(i,t,ps)
ps=[]
for n,p,t,w in [('ikon','assets/ui/appicon.png','Appikonen',512),('store1','app/store/skarmbilder/sv/iphone69-1.png','App Store-bild 1',585),('store3','app/store/skarmbilder/sv/iphone69-3.png','App Store-bild 3',585),('store5','app/store/skarmbilder/sv/iphone69-5.png','App Store-bild 5',585),('gc1','app/store/gc/forsta.png','Game Center: första rummet',512),('gc2','app/store/gc/natt.png','Game Center: natt',512)]:
    spara(gammal(p),n+'-fore',w); spara(Image.open(p),n+'-efter',w); ps.append(par(n,t)); tot+=1
sek('butik','App Store och Game Center',ps)
css='''body{margin:0;background:#241814;color:#f7ead0;font:16px/1.5 system-ui,sans-serif}header{background:#3a261e;padding:18px 20px;border-bottom:3px solid #d69e38}h1{margin:0 0 4px;font-size:22px}header p{margin:0;color:#dcc6a0;max-width:80ch}nav{position:sticky;top:0;background:#241814ee;padding:8px 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #5a3e30}nav a{color:#f4cc66;text-decoration:none;margin-right:12px;font-size:14px}main{max-width:1600px;margin:0 auto;padding:12px}section{margin:0 0 28px}h2{font-size:19px;border-bottom:2px solid #5a3e30;padding-bottom:4px}h2 span{font-size:13px;color:#b39a7c;font-weight:normal}.rad{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}.par{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#32211a;padding:8px;border-radius:8px;align-content:start}figure{margin:0}img{width:100%;height:auto;border-radius:4px;display:block}figcaption{font-size:13px;color:#b39a7c}figcaption.e{color:#9fd67a;font-weight:600}.bas{grid-column:1/-1;margin:0;font-size:13px;color:#dcc6a0}'''
open(UT+'index.html','w',encoding='utf8').write(f'<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dustmote Attic – omritningen, före och efter</title><style>{css}</style></head><body><header><h1>Dustmote Attic – omritningen</h1><p>{tot} vyer, före till vänster och efter till höger. Alla rum, möbler, föremål, figurer, huset, menyerna, appikonen och butiksbilderna är omritade i kod i spelets egen stil. Spelet fungerar som förut.</p></header><nav>{nav}</nav><main>{h}</main></body></html>')
print(tot,'vyer')
