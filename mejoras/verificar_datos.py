"""Compara el sitio original y el convertido: ningún dato debe cambiar."""
import re,os,sys,html,collections
O,N=sys.argv[1],sys.argv[2]
def txt(s): return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
err=collections.Counter(); ej={}
def bad(k,d):
    err[k]+=1; ej.setdefault(k,d)
n=0
for d in sorted(os.listdir(O+'/p')):
    a=open(f'{O}/p/{d}/index.html',encoding='utf-8').read(); b=open(f'{N}/p/{d}/index.html',encoding='utf-8').read(); n+=1
    # cabecera: título, metas, canonical, JSON-LD idénticos
    ha=re.sub(r'<style>.*?</style>','',a[:a.find('<body')],flags=re.S); hb=re.sub(r'<link rel="stylesheet" href="/assets/ficha\.css[^>]*><script src="/assets/ficha\.js[^>]*></script>','',b[:b.find('<body')])
    if ha!=hb: bad('cabecera',d)
    ma=a[a.find('<main>'):a.find('</main>')]; mb=b[b.find('<main>'):b.find('</main>')]
    f=lambda p,s: (re.search(p,s,re.S) or [None,''])[1]
    if txt(f(r'<h1>(.*?)</h1>',ma))!=txt(f(r'<h1>(.*?)</h1>',mb)): bad('nombre',d)
    pa=re.search(r'<div class="price">([^<]*)(?:<span class="was">([^<]*)</span>)?',ma); 
    pb=f(r'<div class="prow"><span class="pr"[^>]*>([^<]*)</span>',mb); wb=f(r'<span class="was"[^>]*>([^<]*)</span>',mb)
    if pa.group(1).strip()!=pb.strip(): bad('precio',d)
    if (pa.group(2) or '').strip()!=wb.strip(): bad('antes',d)
    # precio numérico embebido == texto
    m=re.search(r'data-price="([\d.]+)" data-cur="([A-Z]{3})" data-sub-el="ccOrig"',mb)
    if m:
        t=pa.group(1).strip(); num=float(t.split()[0].replace('.','').replace(',','.'))
        if abs(num-float(m.group(1)))>1e-9 or t.split()[1]!=m.group(2): bad('data-price',d)
    sa=re.search(r'Precio visto el (\d{1,2} [a-z]{3} \d{4})',ma); sb=re.search(r'Precio visto el (\d{1,2} [a-z]{3} \d{4})',mb)
    if (sa and sa.group(1))!=(sb and sb.group(1)): bad('fecha',d)
    ba=re.search(r'<a class="btn" href="([^"]*)" rel="([^"]*)"',ma); bb=re.search(r'<a class="cta" href="([^"]*)" rel="([^"]*)"',mb)
    if (ba and ba.groups())!=(bb and bb.groups()): bad('enlace compra',d)
    na=[txt(x) for x in re.findall(r'<div class="note">(.*?)</div>',ma,re.S)]; nb=[txt(x) for x in re.findall(r'<details class="sec">.*?</details>',mb,re.S) for x in re.findall(r'<p>(.*?)</p>',x,re.S)]
    if na!=nb: bad('notas',d)
    ra=re.findall(r'<a href="([^"]+)">(?:<img class="" src="([^"]*)"[^>]*>|<div class="nophoto">[^<]*</div>)<br>(.*?)<br><strong>([^<]*)</strong> · ([^<]*)</a>',ma,re.S)
    rb=re.findall(r'<a class="row" href="([^"]+)"><span class="th">(?:<img src="([^"]*)"[^>]*>|<div class="noph".*?</div>)</span><span class="rn"><b>(.*?)</b><span>(.*?)</span></span><span class="rp"><span class="pr"[^>]*>([^<]*)</span>',mb,re.S)
    if [(h,s,x.strip(),p,t.strip()) for h,s,x,p,t in ra]!=[(h,s,x.strip(),p,t.strip()) for h,s,x,t,p in rb]: bad('relacionados',d)
    ia=re.search(r'<img class="ph" src="([^"]*)" alt="([^"]*)"',ma); ib=re.search(r'<div class="ph"><img src="([^"]*)" alt="([^"]*)"',mb)
    if (ia and ia.groups())!=(ib and ib.groups()): bad('foto',d)
    # scripts de cola y pie idénticos
    ta=a[a.find('<footer>'):].replace('</body>',''); tb=re.sub(r'<nav class="bnav".*?</nav>','',b[b.find('<footer>'):],flags=re.S).replace('</body>','')
    if ta!=tb: bad('pie y scripts',d)
print('fichas comparadas',n,'diferencias',dict(err),ej)
ia=open(O+'/index.html',encoding='utf-8').read(); ib=open(N+'/index.html',encoding='utf-8').read()
for v in ['PRODUCTS','RATES','STORES','PAYMENTS','SHIPPING']:
    g=lambda s: re.search(r'\n\s*var '+v+r' = .*',s).group(0)
    print(v,'línea idéntica:',g(ia)==g(ib))
for f in ['sitemap.xml','precios-historial.json','sw.js','robots.txt','404.html']:
    print(f,'idéntico:',open(O+'/'+f,'rb').read()==open(N+'/'+f,'rb').read())
