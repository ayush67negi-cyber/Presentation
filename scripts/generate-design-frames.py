import json, textwrap, html
from pathlib import Path
root=Path('/home/user/Presentation')
data=json.loads((root/'content/chambers.json').read_text())
refs=json.loads((root/'content/references.json').read_text())
narrative=(root/'lib/narrative.ts').read_text()
q='Inwiefern verkürzt der Fernsehfilm „Aenne Burda – Die Wirtschaftswunderfrau“ (2018) ein wachsendes Wirtschaftsunternehmen mit späterer kultureller „Soft Power“ auf eine persönliche Aufstiegsgeschichte – und welches Bild der westdeutschen Nachkriegswirtschaft entsteht dadurch?'
def esc(s): return html.escape(str(s),quote=True)
def txt(x,y,s,size=18,color='#F5F1E8',family='Plus Jakarta Sans',weight=400,anchor='start',opacity=1,spacing=0):
 return f'<text x="{x}" y="{y}" fill="{color}" font-family="{family}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" opacity="{opacity}" letter-spacing="{spacing}">{esc(s)}</text>'
def wrap(x,y,s,width,size=18,line=28,color='#F5F1E8',family='Plus Jakarta Sans',weight=400,opacity=1,maxlines=99):
 out=[]; lines=textwrap.wrap(s,width=width)[:maxlines]
 for i,l in enumerate(lines): out.append(txt(x,y+i*line,l,size,color,family,weight,opacity=opacity))
 return ''.join(out)
def base(title,num):
 return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900">
 <title>{esc(title)}</title><desc>Editierbarer Design-Frame {num}/04 · Aenne Burda 3D Exhibition — UI &amp; Storyboard</desc>
 <defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#252721"/><stop offset="1" stop-color="#111211"/></linearGradient><linearGradient id="gold"><stop stop-color="#F5F1E8"/><stop offset="1" stop-color="#C5A059"/></linearGradient></defs>
 <rect width="1440" height="900" fill="url(#bg)"/><g id="frame-label">{txt(48,36,f'{num} / 04  ·  {title.upper()}',11,'#C5A059',spacing=2)}</g>'''
def mark():
 return '<g id="museum-mark"><circle cx="64" cy="84" r="21" fill="none" stroke="#C5A059"/>'+txt(64,89,'AB',14,'#F5F1E8','Cormorant Garamond',anchor='middle')+txt(98,79,'RÄUMLICHE FORSCHUNGSAUSSTELLUNG',11,spacing=2)+txt(98,97,'OFFENBURG · BADEN · 1949–1987',10,opacity=.55,spacing=1.4)+'</g>'
frames={}
s=base('Hero Preloader','01')+mark()
s+='<g id="procedural-architecture"><rect x="300" y="115" width="840" height="600" fill="#756c56" opacity=".55"/><rect x="365" y="220" width="710" height="510" fill="#182126" stroke="#C5A059"/><path d="M540 730V390a180 180 0 0 1 360 0v340" fill="#101412" stroke="#C5A059" stroke-width="3"/>'+''.join(f'<rect x="{x}" y="245" width="38" height="485" fill="#B7AA8E"/>' for x in (335,1067))+''.join(f'<path d="M720 730 L{x} 900" stroke="#C5A059" opacity=".35"/>' for x in (300,1140))+'</g>'
s+='<g id="loading-ring"><circle cx="720" cy="405" r="66" fill="#171615" fill-opacity=".7" stroke="#F5F1E8" stroke-opacity=".2" stroke-width="2"/><circle cx="720" cy="405" r="66" fill="none" stroke="#C5A059" stroke-width="2" stroke-dasharray="415" transform="rotate(-90 720 405)"/>'+txt(720,416,'100',36,anchor='middle',family='Cormorant Garamond')+txt(720,505,'DIE AUSSTELLUNG IST BEREIT',10,spacing=2,anchor='middle')+'</g>'
s+='<g id="hero-copy">'+txt(96,592,'SECHS KAMMERN · EINE KRITISCHE REKONSTRUKTION',10,'#C5A059',spacing=2)+txt(96,672,'Aenne Burda',76,family='Cormorant Garamond')+txt(96,745,'neu vermessen.',76,'#C5A059','Cormorant Garamond',400)+'</g>'
s+='<g id="research-question">'+txt(875,545,'FORSCHUNGSFRAGE',10,'#C5A059',spacing=2)+wrap(875,582,q,57,21,30,family='Cormorant Garamond')+'<rect x="875" y="768" width="255" height="58" fill="none" stroke="#C5A059"/>'+txt(1002,803,'AUSSTELLUNG BETRETEN  ↗',11,anchor='middle',spacing=1.5)+'</g></svg>'
frames['01-hero-preloader.svg']=s
s=base('Chamber HUD Overlay','02')+mark()
s+='<g id="spatial-stage"><path d="M0 150L720 420L1440 150V900H0Z" fill="#332f27"/><path d="M0 900L720 420L1440 900" fill="#736a56"/><path d="M690 900L720 420L750 900" fill="#24231f"/><rect x="425" y="200" width="590" height="380" fill="#1B1A18" stroke="#C5A059"/>'+wrap(470,260,'PARIS  vs.  ROTATIONSDRUCK',25,28,42,'#C5A059','Cormorant Garamond')+'</g>'
s+='<g id="chapter-panel"><rect x="48" y="270" width="390" height="510" rx="2" fill="#171615" fill-opacity=".9" stroke="#F5F1E8" stroke-opacity=".18"/>'+txt(76,310,'KAMMER 01  ·  KAPITEL 5.1',11,'#C5A059',spacing=1.5)+wrap(76,366,data['chambers'][1]['title'],22,40,44,family='Cormorant Garamond')+wrap(76,470,data['chambers'][1]['subtitle'],44,15,24,opacity=.8)+'<rect x="76" y="686" width="230" height="48" fill="none" stroke="#C5A059"/>'+txt(191,716,'FILM VS. REALITÄT  [F]',11,anchor='middle')+'</g>'
s+='<g id="hotspot"><circle cx="1030" cy="440" r="22" fill="#C5A059"/>'+txt(1030,448,'+',24,'#171615',anchor='middle')+'<rect x="1062" y="420" width="225" height="42" rx="21" fill="#171615"/>'+txt(1080,446,'100.000 Exemplare',13)+'</g>'
s+='<g id="navigation-scrubber"><rect x="400" y="822" width="640" height="52" rx="26" fill="#171615" stroke="#F5F1E8" stroke-opacity=".2"/>'+''.join(txt(472+i*96,855,f'{i:02d}',14,'#171615' if i==1 else '#F5F1E8',anchor='middle',weight=600) for i in range(6))+'<circle cx="568" cy="848" r="20" fill="#C5A059"/>'+txt(568,854,'01',13,'#171615',anchor='middle',weight=600)+'</g></svg>'
frames['02-chamber-hud-overlay.svg']=s
s=base('Film vs. Realität Comparison Drawer','03')+mark()+'<rect x="56" y="132" width="1328" height="710" fill="#171615" stroke="#C5A059" stroke-opacity=".45"/>'
s+=txt(96,182,'FILM VS. REALITÄT',11,'#C5A059',spacing=2)+txt(96,232,data['chambers'][2]['title'],38,family='Cormorant Garamond')+txt(1330,185,'ESC  ×',13,anchor='end')
for x,label,body,col in [(96,'DIE ERZÄHLUNG DES FILMS',data['chambers'][2]['film_perspective'],'#3A4E5C'),(748,'HISTORISCHE EINORDNUNG',data['chambers'][2]['historical_reality'],'#C5A059')]:
 s+=f'<g id="{label.lower().replace(" ","-")}"><rect x="{x}" y="280" width="596" height="470" fill="{col}" fill-opacity=".09" stroke="{col}" stroke-opacity=".35"/>'+txt(x+28,324,label,11,col,spacing=1.8)+wrap(x+28,374,body,67,17,28,opacity=.88,maxlines=14)+'</g>'
s+=wrap(96,798,'Rechtsstand im Film und historische Rechtswirkung werden getrennt: Art. 3 Abs. 2 GG (1949) · Gleichberechtigungsgesetz 1957/58 · §§ 1354, 1356, 1363 BGB (1900).',140,13,20,opacity=.55)+'</svg>'
frames['03-film-vs-realitaet.svg']=s
s=base('Bibliography View','04')+mark()+'<rect x="160" y="120" width="1120" height="740" fill="#F5F1E8"/>'
s+=txt(210,176,'QUELLEN & FORSCHUNGSSTAND',11,'#9B2324',spacing=2)+txt(210,226,'Literaturverzeichnis',42,'#171615','Cormorant Garamond')+txt(1220,180,'32 NACHWEISE · APA 7',11,'#171615',anchor='end',opacity=.55)
s+='<rect x="210" y="258" width="1020" height="48" fill="none" stroke="#171615" stroke-opacity=".3"/>'+txt(230,289,'Suche nach Autor:in, Jahr, Titel oder DOI …',14,'#171615',opacity=.55)+txt(210,346,'PRIMÄRQUELLEN & SEKUNDÄRLITERATUR',11,'#9B2324',spacing=1.8)
y=384
for i,r in enumerate(refs[:7]):
 s+=f'<g id="reference-{i+1}">'+wrap(210,y,r['citation_text'],125,14,21,'#171615',maxlines=2)+f'<line x1="210" y1="{y+48}" x2="1230" y2="{y+48}" stroke="#171615" stroke-opacity=".12"/></g>'; y+=66
s+='</svg>'
frames['04-bibliography-view.svg']=s
for name,svg in frames.items(): (root/'design/editable'/name).write_text(svg)
tokens={'name':'Aenne Burda 3D Exhibition — UI & Storyboard','colors':{'ivory':'#F5F1E8','brass':'#C5A059','ink':'#171615','crimson':'#9B2324','slateBlue':'#3A4E5C'},'typography':{'editorial':'Cormorant Garamond','interface':'Plus Jakarta Sans','opacityTiers':[1,.8,.55]},'frames':list(frames)}
(root/'design/editable/design-tokens.json').write_text(json.dumps(tokens,ensure_ascii=False,indent=2))
board='<!doctype html><html lang="de"><meta charset="utf-8"><title>Aenne Burda 3D Exhibition — UI & Storyboard</title><style>body{margin:0;background:#0d0e0d;color:#F5F1E8;font:16px sans-serif}header{padding:32px 48px}section{padding:32px 48px;border-top:1px solid #C5A05955}object{width:100%;max-width:1440px;aspect-ratio:16/10}textarea{width:100%;height:220px;background:#171615;color:#F5F1E8;border:1px solid #C5A05955;padding:16px}</style><header><h1>Aenne Burda 3D Exhibition — UI &amp; Storyboard</h1><p>Vier editierbare SVG-Frames · Änderungen im SVG-Quelltext werden beim Neuladen sichtbar.</p></header>'
for name in frames:
 board+=f'<section><h2>{name}</h2><object data="{name}" type="image/svg+xml"></object><details><summary>Editierbaren SVG-Quelltext öffnen</summary><textarea>{esc(frames[name])}</textarea></details></section>'
(root/'design/editable'/'Aenne Burda 3D Exhibition — UI & Storyboard.html').write_text(board)
print('Wrote',len(frames),'editable SVG frames')
