# Builds www/index.html from the approved design files in designs/plan-v1 (design kept exactly).
import re,glob,os
D='designs/plan-v1/'
main=open(D+'Main.dc.html').read()
css=re.search(r'<style>(.*?)</style>',open(D+'learn.dc.html').read(),re.S).group(1)  # css + extras (includes base)
css=re.sub(r'\.app\{([^}]*)width:390px;height:\d+px;overflow:hidden',r'.app{\1width:100%;max-width:520px;margin:0 auto;min-height:100dvh;overflow:visible',css,1)
dark=re.search(r'\.app\.dk\{[^}]*\}',open(D+'home-dark.dc.html').read()).group(0)
def body(fn):
    s=open(D+fn).read()
    m=re.search(r'<div class="app[^"]*">(.*?)</div>\s*</x-dc>',s,re.S).group(1)
    return re.sub(r'<nav>.*?</nav>','',m,flags=re.S).strip()
nav=re.search(r'<nav>.*?</nav>',main,re.S).group(0)
names={'home':'Main','learn':'learn','practice':'practice','reading':'reading','listening':'listening','writing':'writing','speaking':'speaking','progress':'progress','history':'history','settings':'settings'}
secs='<section class="scr" id="s-sub" hidden></section>'+''.join(f'<section class="scr" id="s-{k}" hidden>{body(v+".dc.html")}</section>' for k,v in names.items())
extra='''
#sx{display:flex;flex-direction:column;gap:12px}.sxp{display:flex;align-items:center;gap:14px;background:var(--cd);border:1px solid var(--ln);border-radius:22px;padding:16px}.sxav{width:64px!important;height:64px!important;font-size:26px!important;cursor:pointer}.sxn{flex:1;min-width:0}.sxn b{display:block;font-size:18px;font-weight:800}.sxn span{display:block;font-size:13px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sxe{border:1.5px solid var(--ln);background:var(--cd);color:var(--pr);border-radius:12px;padding:8px 14px;font-weight:700;font-size:13px}
.sxa,.sxg{display:flex;align-items:center;gap:14px;border-radius:22px;padding:16px;color:#fff;cursor:pointer}.sxa{background:linear-gradient(135deg,#1E3A8A,#2563EB 60%,#4F46E5);box-shadow:0 10px 24px rgba(37,99,235,.28)}.sxg{background:linear-gradient(135deg,#B45309,#F59E0B);box-shadow:0 10px 24px rgba(245,158,11,.25)}
.sxai{width:46px;height:46px;border-radius:14px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:23px;flex:none}.sxat{flex:1;min-width:0}.sxat b{display:block;font-size:16.5px;font-weight:800}.sxat span{display:block;font-size:12.5px;opacity:.9;margin-top:2px}.sxa i,.sxg i{font-style:normal;font-size:26px;opacity:.8}
.sxl{font-size:12.5px;font-weight:800;color:var(--mu);text-transform:uppercase;letter-spacing:.06em;margin:8px 4px -4px}.sxc{background:var(--cd);border:1px solid var(--ln);border-radius:20px;padding:2px 14px}
.sxr{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--ln);cursor:pointer}.sxr:last-child{border:0}.sxi{width:36px;height:36px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}.sxt{flex:1;font-size:15px;font-weight:600}.sxv{font-size:13.5px;color:var(--mu);max-width:48%;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sxr i{font-style:normal;color:var(--mu);font-size:20px}
.sxs{width:46px;height:28px;border-radius:99px;background:#CBD5E1;position:relative;flex:none}.sxs:after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:.15s}.sxs.on{background:#16A34A}.sxs.on:after{left:21px}
.sxo{height:50px;border-radius:14px;border:1.5px solid #FCA5A5;background:var(--cd);color:#DC2626;font-weight:800;font-size:15px;margin-top:4px}
@media(min-width:900px){#sx{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}#sx>.sxp,#sx>.sxa,#sx>.sxg,#sx>.sxo,#sx>#sxplan{grid-column:1/-1}}
.sk{height:74px;border-radius:16px;margin:0 0 10px;background:linear-gradient(90deg,#E8EDF6 25%,#F4F7FC 50%,#E8EDF6 75%);background-size:200% 100%;animation:skm 1.2s infinite}.sk.s2{height:120px}@keyframes skm{to{background-position:-200% 0}}
@media(prefers-color-scheme:dark){.sk{background:linear-gradient(90deg,#16233D 25%,#1E2D4A 50%,#16233D 75%);background-size:200% 100%}}
.mrs{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mrs .cd{margin:0;padding:14px}.mrs small{display:block;color:var(--mu);font-size:12px;font-weight:700}.mrs b{display:block;font-size:26px;font-weight:800;margin-top:4px}.mrs i,.mrb i{font-style:normal;font-size:12px;color:var(--mu);font-weight:700}
.mrq{display:flex;gap:8px;margin:4px 0 8px}.mrq .ki{flex:1;margin:0}.mrq .btn{height:auto;width:auto;padding:0 16px;flex:none}
.mra{display:grid;grid-template-columns:44px 1fr auto;gap:4px 12px;align-items:center;margin:0 0 10px}.mri{width:44px;height:44px;border-radius:12px;background:var(--bg2,#EEF2FF);display:flex;align-items:center;justify-content:center;font-size:22px}.mrt b{display:block;font-size:14.5px}.mrt span{display:block;font-size:12px;color:var(--mu);margin-top:2px}.mrb{text-align:right}.mrb b{font-size:24px;font-weight:800}.mrx{grid-column:1/-1;display:flex;gap:8px;margin-top:8px}.mrx .btn{flex:1;height:40px;margin:0}
@media(min-width:900px){.mrs{grid-template-columns:repeat(4,1fr)}}
html,body{margin:0;background:var(--bg,#F4F6FB)}
body.dk{background:#0B1220}
.scr{min-height:100dvh}
.scr>.in,.scr>.tb{max-width:520px;margin:0 auto}
.app{--bgx:var(--bg)}
nav{position:fixed!important;left:0;right:0;bottom:0;z-index:5;max-width:520px;margin:0 auto}
.bot{position:fixed!important;max-width:520px;margin:0 auto}
.tab{cursor:pointer;-webkit-tap-highlight-color:transparent}
@media(min-width:900px){
.app{max-width:none!important;margin:0!important}
nav{left:0!important;right:auto!important;top:0;bottom:0!important;width:230px;height:auto!important;max-width:none!important;margin:0!important;flex-direction:column;justify-content:flex-start;align-items:stretch;padding:78px 14px 20px!important;gap:4px;border-top:0!important;border-right:1px solid var(--ln);overflow:auto}
nav::before{content:"IELTS Master";position:absolute;left:22px;top:26px;font-size:20px;font-weight:800;color:var(--pr);letter-spacing:-.01em}
.tab{flex:none!important;flex-direction:row!important;justify-content:flex-start!important;gap:13px!important;font-size:14.5px!important;padding:12px 14px!important;border-radius:13px}
.tab svg{width:21px!important;height:21px!important}
.tab:hover{background:var(--pl)}
.tab.on{background:var(--pl)}
.scr{margin-left:230px}
.scr>.in,.scr>.tb{max-width:1040px!important;margin:0 auto!important}
.in{padding:34px 36px 50px!important}
.scr>.tb{padding-left:36px;padding-right:36px}
#s-home .in,#s-progress .in,#s-practice .in{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 18px;align-items:start}
#s-home .in>*,#s-progress .in>*,#s-practice .in>*{min-width:0}
#s-home .in>.top,#s-home .in>.band,#s-home .in>.sec,#s-home .in>.mock,#s-home .in>.hero{grid-column:1/-1}
}


#s-home .band{background:linear-gradient(135deg,#4F46E5,#7C3AED);border-radius:18px;padding:14px 16px}
#s-home .band .bx,#s-home .band .bx small,#s-home .band .bx b,#s-home .band .bx span{color:#fff!important}
#s-home .band .bx small,#s-home .band .bx span{opacity:.85}
#s-home .top{padding-bottom:2px}
.hxq{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.hxt{border:0;background:var(--cd,#fff);border-radius:16px;padding:12px 4px;display:flex;flex-direction:column;align-items:center;gap:8px;box-shadow:0 1px 4px rgba(15,23,42,.08);font:inherit}
.hxt i{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-style:normal;font-size:22px}
.hxt b{font-size:12px}
.hxs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.hxs div{background:#fff;border-radius:16px;padding:12px;text-align:center;box-shadow:0 1px 4px rgba(15,23,42,.08)}
.hxs b{display:block;font-size:18px;color:var(--pr)}.hxs span{font-size:11px;color:var(--mu)}
.hxc{display:flex;align-items:flex-end;gap:8px;height:110px}
.hxc>div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;height:100%}
.hxc i{width:100%;border-radius:6px;background:#C7D2FE}.hxc small{font-size:10px;color:var(--mu)}.hxc em{font-size:11px;font-style:normal;color:var(--mu)}
.hxw{display:flex;flex-direction:column;gap:4px;background:linear-gradient(135deg,#ECFDF5,#EFF6FF)!important}
.hxw small{font-size:10px;letter-spacing:.08em;color:var(--mu)}.hxw b{font-size:22px}.hxw span{color:var(--mu);font-size:13px}.hxw em{font-style:normal;font-size:15px}
.hxtip{background:#FEF3C7;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:4px;font-size:13px;color:#78350F}
#hxa,#hxb{display:flex;flex-direction:column;gap:14px}
@media(min-width:900px){#hxa,#hxb{grid-column:1/-1}.hxq{max-width:560px}}
.pfa{display:flex;align-items:center;gap:16px;padding:6px 2px}.pfb{display:flex;flex-direction:column;gap:8px}.pfb .btn{padding:8px 14px}
.pfl select.ki{height:42px;border:1px solid var(--bd,#E2E8F0);border-radius:12px;padding:0 10px;background:#fff;font-size:14px}.pfc{display:flex;flex-direction:column;gap:12px}.pfl{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:700;color:var(--mu)}.pfl .ki{font-weight:400;color:var(--tx,#0F172A)}
.mcs{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.mcc{background:#fff;border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:6px;box-shadow:0 2px 10px rgba(15,23,42,.08);border-top:4px solid var(--c);cursor:pointer;position:relative;overflow:hidden}
.mcc::after{content:"";position:absolute;right:-24px;top:-24px;width:80px;height:80px;border-radius:50%;background:var(--bg);opacity:.7}
.mci{width:42px;height:42px;border-radius:13px;background:var(--bg);display:grid;place-items:center;font-size:22px;position:relative;z-index:1}
.mcc b{font-size:15px}.mcb{font-size:28px;font-weight:800;color:var(--c);line-height:1}.mcb small{font-size:11px;font-weight:600;color:var(--mu);margin-left:4px}
.mcp{height:8px;border-radius:99px;background:#EEF2F7;overflow:hidden}.mcp i{display:block;height:100%;border-radius:99px;background:var(--c)}.mcc span{font-size:11.5px;color:var(--mu)}
.hxr{display:grid;grid-template-columns:1fr 1fr;gap:12px}.hxc2{border-radius:20px;padding:16px;color:#fff;display:flex;flex-direction:column;gap:4px;min-height:120px;cursor:pointer;position:relative;overflow:hidden}
.hxc2 em{font-style:normal;font-size:38px}.hxc2 b{font-size:16px}.hxc2 span{font-size:12px;color:#fff!important;opacity:.95}.hubw .top{margin-left:6px}
.lhero{background:linear-gradient(135deg,#BE185D,#F472B6);color:#fff;border-radius:22px;padding:20px;display:flex;flex-direction:column;gap:6px;position:relative;overflow:hidden;cursor:pointer}
.lhero em{font-style:normal;font-size:54px;position:absolute;right:16px;top:10px;opacity:.9}.lhero b{font-size:22px;font-weight:800}.lhero span{font-size:13.5px;max-width:70%;opacity:.95}.lhero .btn{background:#fff;color:#BE185D;margin-top:8px;align-self:flex-start;padding:9px 18px}
.lgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.lcard{background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 2px 10px rgba(15,23,42,.08);cursor:pointer}
.lim{height:92px;display:grid;place-items:center;position:relative;overflow:hidden}.lim::before,.lim::after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.18)}.lim::before{width:90px;height:90px;left:-20px;top:-30px}.lim::after{width:70px;height:70px;right:-14px;bottom:-26px}
.lim em{font-style:normal;font-size:44px;position:relative;z-index:1}.lbd{padding:11px 12px 13px;display:flex;flex-direction:column;gap:3px}.lbd b{font-size:14.5px}.lbd span{font-size:11.5px;color:var(--mu)}
.hxf{display:grid;grid-template-columns:1fr;gap:10px}.hxfi{display:flex;gap:12px;align-items:center;padding:12px}.hxfi i{font-style:normal;font-size:24px;width:44px;height:44px;border-radius:13px;background:var(--pl);display:grid;place-items:center;flex:none}.hxfi b{display:block;font-size:14px}.hxfi span{font-size:12px;color:var(--mu)}
.hxg{display:grid;grid-template-columns:1fr 1fr;gap:12px}.hxg div{display:flex;flex-direction:column;gap:2px}.hxg i{font-style:normal;font-size:22px}.hxg b{font-size:14px}.hxg span{font-size:12px;color:var(--mu)}
.hxh{display:flex;align-items:center;gap:12px}.hxh i{font-style:normal;font-size:26px}.hxh div{flex:1}.hxh b{display:block}.hxh span{font-size:12px;color:var(--mu)}.hxh em{font-style:normal;font-size:22px;color:var(--mu)}
.hxab{background:linear-gradient(135deg,#EEF2FF,#F5F3FF);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:6px;font-size:13px;line-height:1.6;color:#334155}.hxab b{font-size:15px;color:#1E1B4B}
#hxab{display:flex;flex-direction:column;gap:14px}
.hubf{position:relative;width:100%;height:calc(100dvh - 160px);min-height:420px;border-radius:16px;overflow:hidden;background:#fff}.hubf iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.hubf .sk{position:absolute;inset:0;z-index:1}
@media(min-width:900px){#s-sub .in.hubw{max-width:none!important;padding:16px 20px!important}.hubf{height:calc(100dvh - 110px)}#hxab,#s-home .in>.mcs,#s-home .in>.hxr{grid-column:1/-1}.hxf{grid-template-columns:repeat(3,1fr)}.mcs{grid-template-columns:repeat(4,1fr)}.lgrid{grid-template-columns:repeat(4,1fr)}}

@media(min-width:900px){
:root{--z:1.2}
.scr,nav{zoom:var(--z)}
.scr{min-height:calc(100dvh/var(--z))}
.scr>.in,.scr>.tb{max-width:1500px!important}
#s-home .in,#s-progress .in,#s-practice .in{display:block!important;column-count:2;column-gap:20px}
#s-home .in>*,#s-progress .in>*,#s-practice .in>*{break-inside:avoid;margin-bottom:16px}
#s-home .in>.top,#s-home .in>.cd:first-of-type,#s-home .in>.mcs,#s-home .in>.hxr,#s-home .in>.mock,#s-home .in>#hxa,#s-home .in>#hxb,#s-progress .in>:first-child,#s-practice .in>:first-child,#s-home .in>.sec,#s-home .in>.rl{column-span:all}
#s-home .in>.sec{margin-bottom:10px}
#s-home .in>.cd:first-of-type{margin-bottom:16px}
#sx{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}
#sx>.sxp,#sx>.sxa,#sx>.sxg,#sx>.sxo{grid-column:1/-1}
.sxw{display:flex;flex-direction:column;gap:6px}
.hubf{height:calc(100dvh/var(--z) - 110px)}
#spf{height:calc(100dvh/var(--z) - 74px)!important;max-width:none!important}
.hxq{max-width:none}.hxf{grid-template-columns:repeat(3,1fr)}
}
@media(min-width:1500px){:root{--z:1.4}}
@media(min-width:1900px){:root{--z:1.6}}
.cont .ct{min-width:0;overflow-wrap:anywhere}
.wgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.wcd{background:#fff;border-radius:14px;padding:10px;display:flex;align-items:center;gap:9px;box-shadow:0 1px 4px rgba(15,23,42,.08);cursor:pointer;position:relative;min-width:0}
.wcd i{font-style:normal;font-size:18px;width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#B45309,#FBBF24);display:grid;place-items:center;flex:none}
.wcd div{min-width:0}.wcd b{display:block;font-size:12.5px}.wcd span{display:block;font-size:10.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wcd em{position:absolute;top:6px;right:8px;font-style:normal;font-size:11px;font-weight:800;color:#16A34A}
.wseg,.wcat{margin-bottom:8px}.wcat{flex-wrap:nowrap;overflow-x:auto}.wcat .chip{white-space:nowrap}
.wtop{position:sticky;top:0;z-index:5;background:var(--bg,#F4F6FB);display:flex;align-items:center;gap:10px;padding:8px 0}
.wtn{flex:1;min-width:0}.wtn b{display:block;font-size:14px}.wtn small{color:var(--mu);font-size:11px}
.wtabs{display:grid;grid-template-columns:1fr 1fr;gap:0;margin:2px 0 8px;background:#E8ECF4;border-radius:14px;padding:4px}.wtabs span{text-align:center;font-size:14.5px;font-weight:700;padding:11px 0;border-radius:11px;cursor:pointer;color:var(--mu)}.wtabs span.on{background:var(--pr);color:#fff;box-shadow:0 2px 6px rgba(37,99,235,.3)}
#wtm{height:38px;white-space:nowrap}#wtm.on{background:#EEF2FF}#wtm.red{color:#DC2626;border-color:#DC2626}
.wr .wq img{width:100%;max-height:30vh;object-fit:contain;margin-top:6px;border-radius:10px;background:#fff}
.wr .wq{padding:10px;margin-bottom:2px}.wr .wed{display:flex;flex-direction:column;gap:8px;border-top:1px solid #CBD5E1;padding-top:3px;margin-top:2px}.wwc{padding:0 4px}.wr textarea.ed{min-height:230px}
.wr .wq,.wr .wq *,.wr textarea{-webkit-user-select:text!important;user-select:text!important}
.wr ::selection,.cd.sel ::selection,textarea::selection{background:#93C5FD;color:#0F172A}
@media(min-width:900px){.wsplit{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}.wr .wq{position:sticky;top:60px}.wr .wq img{max-height:70vh}.wr textarea.ed{min-height:60vh}.wgrid{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}}
.rcb,.hxrcard{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#B45309,#F59E0B);color:#fff;border-radius:16px;padding:12px 14px;cursor:pointer;margin-bottom:10px}
.rcb i,.hxrcard i{font-style:normal;font-size:26px}.rcb div,.hxrcard div{flex:1;min-width:0}.rcb b,.hxrcard b{display:block;font-size:15px}.rcb span,.hxrcard span{font-size:12px;opacity:.95;color:#fff}.rcb em,.hxrcard em{font-style:normal;font-size:22px}
.rgrid .wcd i{font-size:15px;font-weight:800;color:#fff}
#s-practice .cd.mod{display:grid;grid-template-columns:1fr 1fr;gap:12px;background:none;border:0;box-shadow:none;padding:0}
#s-practice .mod .mr{position:relative;overflow:hidden;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:18px 12px 14px;border-radius:20px;background:var(--cd);border:1px solid var(--ln);box-shadow:0 4px 14px rgba(15,23,42,.06)}
#s-practice .mod .mr::before{content:"";position:absolute;left:0;right:0;top:0;height:72px;background:var(--g,#DBEAFE);opacity:.9}
#s-practice .mod .mr .ic{position:relative;width:54px;height:54px;border-radius:18px;margin-bottom:2px;box-shadow:0 4px 10px rgba(15,23,42,.1)}
#s-practice .mod .mr .ic svg{width:28px;height:28px}
#s-practice .mod .mr .ct{position:relative;flex:1}#s-practice .mod .mr .ct b{font-size:17px}#s-practice .mod .mr .ct span{display:block;font-size:12px;margin-top:3px}
#s-practice .mod .mr .sc{display:none}
#s-practice .mod .mr .pst{position:relative;width:100%;margin-top:6px;border-radius:12px;padding:10px;font-size:14px;font-weight:700;background:var(--c,#2563EB);box-shadow:0 4px 10px rgba(15,23,42,.15)}
#s-practice .mod .mr:nth-child(1){--c:#0F766E;--g:#CCFBF1}#s-practice .mod .mr:nth-child(2){--c:#2563EB;--g:#DBEAFE}#s-practice .mod .mr:nth-child(3){--c:#B45309;--g:#FEF3C7}#s-practice .mod .mr:nth-child(4){--c:#BE185D;--g:#FCE7F3}
@media(min-width:900px){#s-practice .cd.mod{grid-template-columns:repeat(4,1fr)}}
@media(min-width:900px){
nav{width:150px!important;padding:96px 10px 20px!important}
nav::before{content:"IELTS Master"!important;left:0!important;right:0;top:14px!important;text-align:center;font-size:15px!important;padding-top:48px;background:url(icons/logo-mark.png) no-repeat top center/42px 42px}
.tab{gap:9px!important;font-size:13px!important;padding:10px 10px!important}.tab svg{width:18px!important;height:18px!important}
.scr{margin-left:150px!important}}
#s-practice .chips{display:none!important}
.stg{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}
.stc{position:relative;background:var(--cd);border:1px solid var(--ln);border-radius:18px;padding:14px;box-shadow:0 4px 14px rgba(15,23,42,.06);display:flex;flex-direction:column;gap:3px;cursor:pointer;border-top:4px solid var(--c)}
.stc i{font-style:normal;width:34px;height:34px;border-radius:11px;background:var(--c);color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;margin-bottom:4px}
.stc b{font-size:16px}.stc span{font-size:12.5px;color:var(--tx);line-height:1.35;flex:1}.stc em{font-style:normal;font-size:11.5px;color:var(--mu);font-weight:700;margin-top:4px}
@media(min-width:900px){.stg{grid-template-columns:repeat(4,1fr)}}
.rgrid .wcd em.pm{background:#FEF3C7;color:#92400E;font-size:10.5px;font-weight:800;border-radius:7px;padding:3px 6px;font-style:normal}
em.pm{font-style:normal;background:#FEF3C7;color:#92400E;font-size:10.5px;font-weight:800;border-radius:7px;padding:3px 7px;margin-left:6px;white-space:nowrap}
.btn.pmb,.pst.pmb{background:linear-gradient(135deg,#F59E0B,#D97706)!important;color:#fff!important;border:0!important;letter-spacing:.03em}
.hxrcard em,.rcb em{white-space:nowrap}
#s-home .brand{display:flex;align-items:center;gap:9px;font-weight:800;font-size:18px;margin:2px 0 12px;color:var(--tx)}#s-home .brand img{width:34px;height:34px;border-radius:10px;box-shadow:0 2px 8px rgba(15,23,42,.15)}
#gbn{background:linear-gradient(135deg,#1D4ED8,#7C3AED);color:#fff;border-radius:20px;padding:18px;margin-bottom:14px;box-shadow:0 8px 22px rgba(37,99,235,.28)}#gbn b{display:block;font-size:20px;line-height:1.25;margin-bottom:6px}#gbn span{display:block;font-size:14px;line-height:1.5;opacity:.95;margin-bottom:12px}#gbn .btn{background:#fff;color:#1D4ED8;border:0;border-radius:13px;padding:12px 20px;font-weight:800;font-size:15px}
@media(min-width:900px){#s-home .brand{display:none}}
#gtop{font-family:Inter,system-ui,-apple-system,Roboto,Arial,sans-serif;position:fixed;left:12px;right:12px;top:max(10px,env(safe-area-inset-top));z-index:40;display:flex;align-items:center;justify-content:space-between;padding:7px 10px 7px 12px;background:var(--card,#fff);border-radius:20px;box-shadow:0 6px 22px rgba(15,23,42,.12);pointer-events:none}
#gtop>*{pointer-events:auto}#gtop .gl{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;color:var(--tx,#0F172A)}
#gtop .gl img{width:40px;height:40px;border-radius:0;background:transparent;object-fit:contain}
#gtop .gr{display:flex;align-items:center;gap:8px;margin-right:0}#gtop .ib{background:transparent!important;border:0!important;box-shadow:none!important;width:42px;height:42px;color:var(--tx,#0F172A)}#gtop .ib svg{width:26px;height:26px}
#s-home .top .ib{display:none!important}
#s-home>.in,#s-learn>.in,#s-practice>.in,#s-progress>.in,#s-history>.in,#s-settings>.in{padding-top:84px!important}
@media(min-width:900px){#gtop .gl{display:none}#gtop{left:auto;right:26px;width:auto;padding:4px 8px;border-radius:16px}}
html.guest #gtop .gr{display:none}
button,.chip,.cd,.mr,.opt,.tile{cursor:pointer}
#viewer{position:fixed;inset:0;z-index:20;background:#fff;display:flex;flex-direction:column}
#viewer[hidden]{display:none}
#viewer .vb{display:flex;align-items:center;gap:10px;padding:max(10px,env(safe-area-inset-top)) 12px 10px;background:#111827;color:#fff;font:700 15px sans-serif}
#viewer .vb button{background:#2563EB;color:#fff;border:0;border-radius:10px;padding:8px 14px;font:700 14px sans-serif}
#viewer iframe{flex:1;border:0;width:100%}
#viewer.nb .vb{display:none}
.rgrid{flex:0 0 auto;width:100%;align-self:stretch;display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:12px}
.rcard{background:#fff;border:2px solid #F59E0B33;border-radius:18px;overflow:hidden;box-shadow:0 4px 16px rgba(15,23,42,.06);cursor:pointer;display:flex;flex-direction:column}
.rimg{position:relative;aspect-ratio:3/2;background:#E2E8F0 center/cover no-repeat}
.rimg .rbd{position:absolute;left:8px;bottom:8px;background:#16A34A;color:#fff;font-size:10.5px;font-weight:800;border-radius:999px;padding:4px 10px}
.rimg .rbb{position:absolute;right:8px;top:8px;background:rgba(15,23,42,.8);color:#fff;font-size:11px;font-weight:800;border-radius:999px;padding:3px 9px}
.rbody{padding:10px 11px 12px;display:flex;flex-direction:column;gap:6px;flex:1}
.rbody h3{margin:0;font-size:15px;font-weight:900;color:#0F172A}
.rbody .rhot{align-self:flex-start;background:linear-gradient(135deg,#F97316,#DC2626);color:#fff;font-size:10.5px;font-weight:800;border-radius:999px;padding:4px 9px}
.rbody .rtt{font-size:12px;font-weight:700;color:#0F172A;line-height:1.35}
.rbody .rtm{font-size:11.5px;color:#64748B;line-height:1.55}
.rbody .btn{margin-top:auto;width:100%;padding:11px 6px;font-size:13px}
@media(min-width:700px){.rgrid{grid-template-columns:repeat(3,1fr)}}
@media(min-width:1100px){.rgrid{grid-template-columns:repeat(4,1fr)}}
.empty{padding:22px 16px;text-align:center;color:var(--mu);font-size:14px;line-height:1.6}
textarea.ed{width:100%;box-sizing:border-box;border:1px solid var(--ln);background:var(--cd);color:var(--tx);font:inherit;font-size:14px;line-height:1.6;border-radius:20px;padding:16px;resize:vertical}
input.ki{width:100%;box-sizing:border-box;border:1px solid var(--ln);background:var(--cd);color:var(--tx);border-radius:12px;padding:10px;font:inherit}
.scr[hidden]{display:none}
*{-webkit-tap-highlight-color:transparent}
button,.chip,.mr,.rr,.tile,.opt,.tab,.st,.cd,.ib,.btn{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;outline:none}
.cd:focus,.mr:focus,.tile:focus,:focus{outline:none}
button:active,.mr:active,.tile:active,.st:active,.rr:active{opacity:.7}
.ct span b{display:inline}
::selection{background:transparent}
input,textarea,.ki,.ed{-webkit-user-select:text;user-select:text}
input::selection,textarea::selection{background:#BFD4FF}
.cd.sel,.cd.sel *,.cd[style*="line-height:1.7"],.pass{-webkit-user-select:text;user-select:text}
'''
import time
VER=str(int(time.time()))
html=f'''<!doctype html>
<html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#2563EB"><link rel="manifest" href="manifest.json"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png">
<title>IELTS Master – Free IELTS Practice, Mock Tests &amp; AI Feedback</title>
<meta name="description" content="IELTS Master: free IELTS Reading, Listening, Writing and Speaking practice with full mock tests, band score estimates and AI feedback. Made for Bangladeshi IELTS learners.">
<link rel="canonical" href="https://ieltsmaster.github.io/">
<meta name="google-site-verification" content="W3F2noBl5C3nIJqNGv1g6asahsLft7fv4jj576_Lyq4" />
<meta name="msvalidate.01" content="2F7E961AFF2E084BF384F232799F6983" />
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:site_name" content="IELTS Master"><meta property="og:url" content="https://ieltsmaster.github.io/">
<meta property="og:title" content="IELTS Master – Free IELTS Practice, Mock Tests &amp; AI Feedback">
<meta property="og:description" content="Practice all four IELTS modules, take full mock tests and get AI feedback on your Writing and Speaking.">
<meta property="og:image" content="https://ieltsmaster.github.io/icons/icon-512.png">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"WebApplication","name":"IELTS Master","url":"https://ieltsmaster.github.io/","applicationCategory":"EducationalApplication","operatingSystem":"Web, Android","description":"Free IELTS Reading, Listening, Writing and Speaking practice, full mock tests and AI feedback.","offers":{{"@type":"Offer","price":"0","priceCurrency":"BDT"}},"inLanguage":["en","bn"]}}</script>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Hind+Siliguri:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{css}{dark}{extra}</style></head>
<body><noscript><h1>IELTS Master</h1><p>Free IELTS practice for Reading, Listening, Writing and Speaking. Take full IELTS mock tests, check your band score and get AI feedback on your Writing and Speaking. Please enable JavaScript to use the app.</p></noscript><div class="app" id="app">{secs}{nav}</div>
<div id="viewer" hidden><div class="vb"><button id="vback" type="button">‹ ফিরে যান</button><span id="vtitle"></span></div><iframe id="vf" title="test"></iframe></div>
<script src="tts-bridge.js?v={VER}" onerror="this.remove()"></script><script src="reading/data/single.js?v={VER}"></script><script src="reading/data/full.js?v={VER}"></script><script src="listening/tests.js"></script><script src="auth.js?v={VER}"></script><script src="sync.js?v={VER}"></script><script src="app.js?v={VER}"></script><script src="admin.js?v={VER}"></script><script src="extras.js?v={VER}"></script></body></html>'''
import sys;sys.path.insert(0,'tools');from tr_ui import translate
html=translate(html)
open('www/index.html','w').write(html)
print(len(html))
