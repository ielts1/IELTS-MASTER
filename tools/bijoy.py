# SutonnyMJ (Bijoy ANSI) -> Unicode Bengali converter, built from glyph inspection of the PDF font.
import re
C={'K':'ক','L':'খ','M':'গ','N':'ঘ','O':'ঙ','P':'চ','Q':'ছ','R':'জ','S':'ঝ','T':'ঞ','U':'ট','V':'ঠ','W':'ড','X':'ঢ','Y':'ণ','Z':'ত','_':'থ','`':'দ','a':'ধ','b':'ন','c':'প','d':'ফ','e':'ব','f':'ভ','g':'ম','h':'য','i':'র','j':'ল','k':'শ','l':'ষ','m':'স','n':'হ','o':'ড়','p':'ঢ়','q':'য়','r':'ৎ',
 '¢':'ভ','§':'ম','ú':'প','Í':'ত','’':'থ','‹':'ক','^':'ব',
 '³':'ক্ত','µ':'ক্র','¶':'ক্ষ','Â':'ঞ্চ','Ä':'ঞ্জ','×':'দ্ধ','Ø':'দ্ব','Ü':'ন্ধ','ß':'প্ত','í':'ল্প','ó':'ষ্ট','ô':'ষ্ঠ','Î':'ত্র','¿':'ত্র','‘':'তু','ï':'শু','û':'হু','¸':'গু','ü':'হৃ','Ë':'ত্ত','ù':'স্ফ','²':'ক্ষ্ম','¼':'ঙ্ক','°':'ক্ক','Ì':'ত্থ','Û':'ন্ড','Ð':'ণ্ড','È':'ন্ট','ý':'হ্ন','ä':'ব্ধ','ã':'ব্দ','·':'ক্স','÷':'স্ট','Ï':'দ্দ','Þ':'প্ট','¾':'জ্জ','ò':'ষ্ণ','Á':'জ্ঞ','ð':'শ্চ','Ý':'ন্স','å':'ভ্র','½':'ঙ্গ','ë':'ল্ট','Œ':'ক্র'}
H={'¯':'স্','¤':'ম্','š':'ন্','”':'চ্','¥':'্ম','¡':'্ব','¦':'্ব','Ÿ':'্ব','¨':'্য','Ö':'্র','ª':'্র','ø':'্ল','œ':'্ন','™':'দ্','®':'ষ্','›':'ন্','¬':'্ল','&':'্\u200c','•':'ঙ্'}  # half forms / phalas (contain hasanta)
V={'A':'অ','B':'ই','C':'ঈ','D':'উ','E':'ঊ','F':'ঋ','G':'এ','H':'ঐ','I':'ও','J':'ঔ'}
K={'v':'া','x':'ী','y':'ু','z':'ু','æ':'ু','~':'ূ','‚':'ূ','„':'ৃ','…':'ৃ','Š':'ৗ','ƒ':'ূ','u':'ঁ','s':'ং','t':'ঃ'}
PRE={'w':'ি','†':'ে','‡':'ে','ˆ':'ৈ','‰':'ৈ'}
D=dict(zip('0123456789','০১২৩৪৫৬৭৮৯'))
def conv(s):
    s=s.replace('\u200d','').replace('Av','আ')
    out=[];i=0;n=len(s)
    def is_c(ch): return ch in C
    while i<n:
        ch=s[i]
        # prefix kars
        pre=''
        while i<n and s[i] in PRE:
            pre+=PRE[s[i]];i+=1
        if i>=n:out.append(pre);break
        ch=s[i]
        if ch in C or ch in H:
            cl='';need=False
            # cluster
            while i<n:
                c=s[i]
                if c in C and (cl=='' or need or c in '¢§úÍ’‹'):
                    # consonant continues only if previous half form pending, or glyph variants
                    if cl!='' and not need and c in '¢§úÍ’‹' and not cl.endswith('্'):
                        break
                    cl+=C[c];need=False;i+=1
                elif c in H:
                    hv=H[c]
                    if cl!='' and not need and not hv.startswith('্'):break
                    cl+=hv;need=hv.endswith('্') and not hv.startswith('্') ;i+=1
                else:break
            # reph
            reph=''
            while i<n and s[i]=='©':
                reph='র্';i+=1
            # post kars
            post=''
            while i<n and s[i] in K:
                post+=K[s[i]];i+=1
            # combine prefix e-kar with aa / au
            pk=pre
            if pk=='ে' and post.startswith('া'):post='ো'+post[1:];pk=''
            elif pk=='ে' and post.startswith('ৗ'):post='ৌ'+post[1:];pk=''
            # chandrabindu etc keep order: kars then pk? unicode order: cluster + pk(prefix kar) + post
            out.append(reph+cl+pk+post)
            if reph=='' and i<n and s[i]=='©':pass
            continue
        # non-cluster
        out.append(pre)
        if ch in V:out.append(V[ch])
        elif ch in K:out.append(K[ch])
        elif ch in D:out.append(D[ch])
        elif ch=='©':out.append('র্')
        else:out.append(ch)
        i+=1
    return ''.join(out)
if __name__=='__main__':
    for w in ['D”Pwk¶v','wek¦we`¨vj‡qi','cÖ‡ekvwaKvi','Avw_©K','¯^í-my‡`i','ev¯‘Zš¿','†cŠuQv‡bv','ms¯‹…wZ','aŸsmvZ¥K','Kg©xevwnbx','Dbœqb','AZ¨šÍ','e„w×','`~i‡Z¡i','D‡jøL‡hvM¨fv‡e','c~Y©']:
        print(w,conv(w))
