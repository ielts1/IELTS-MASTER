"""Extract IDEA_GENERATION PDF into lines with font info; Bijoy (SutonnyMJ) runs -> Unicode."""
import sys,json,re,pdfplumber
sys.path.insert(0,'tools')
from bijoy import conv
PDF=sys.argv[1];OUT=sys.argv[2]
pages=[]
with pdfplumber.open(PDF) as pdf:
    for pn,pg in enumerate(pdf.pages,1):
        ws=pg.extract_words(extra_attrs=['fontname','size'],keep_blank_chars=False,use_text_flow=False,x_tolerance=1.5)
        # group into lines by top
        ws.sort(key=lambda w:(round(w['top']/3),w['x0']))
        lines=[];
        for w in sorted(ws,key=lambda w:w['top']):
            for L in lines:
                if abs(L['top']-w['top'])<3.5:L['w'].append(w);break
            else:lines.append({'top':w['top'],'w':[w]})
        out=[]
        for L in sorted(lines,key=lambda L:L['top']):
            L['w'].sort(key=lambda w:w['x0'])
            parts=[];bold=False;size=0;x0=L['w'][0]['x0']
            for w in L['w']:
                fn=w['fontname'];t=w['text']
                if 'Sutonny' in fn:t=conv(t)
                if 'Bold' in fn:bold=True
                size=max(size,w['size'])
                parts.append(t)
            out.append({'t':' '.join(parts),'b':bold,'s':round(size,1),'x':round(x0)})
        pages.append(out)
json.dump(pages,open(OUT,'w'),ensure_ascii=False)
print(len(pages),sum(len(p) for p in pages))
