export const css = `
*{box-sizing:border-box}
body{margin:0;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;color:var(--ink);background:var(--bg);--ink:#172b39;--sub:#4c5b65;--line:#dbded9;--pop:#e74921;--tint:#ffe8d9;--bg:#fffdf8;--rad:10px;--pill:9px}
.care{--ink:#143f35;--pop:#277057;--tint:#e2f1e6;--sub:#44645d;--bg:#fbfcf7;--rad:22px;--pill:60px;--line:#d5e1d6}
a{color:inherit;text-decoration:none} a:hover,.current{color:var(--pop)}
a:focus-visible{outline:3px solid var(--pop);outline-offset:4px}
.notice{background:var(--tint);text-align:center;padding:7px;font-size:12px;font-weight:500}
header,main,footer{width:min(89%,1210px);margin:auto}
header,footer,nav,footer>div,.flex,.ctas,.tabs,.brand,.btn,.eyebrow{display:flex;align-items:center}
header,footer,.flex{justify-content:space-between}
header{height:93px;border-bottom:1px solid var(--line)}
.brand{gap:8px;font-size:26px;font-weight:700;letter-spacing:-1.25px;white-space:nowrap}
.care .brand{font:600 26px Georgia,serif;letter-spacing:-1px}
nav,footer>div{font-size:15px;font-weight:500;gap:clamp(18px,3vw,43px)}
.btn{display:inline-flex;gap:21px;justify-content:center;font-weight:550;border-radius:var(--pill);background:var(--ink);color:white;padding:15px 23px;white-space:nowrap;transition:background .2s}
.btn:hover{background:var(--pop);color:white}
.btn span{font:20px/1 Arial}
header .btn{font-size:14px;padding:12px 18px;gap:15px}
.hero{display:grid;grid-template-columns:.96fr 1.04fr;gap:4%;padding:clamp(50px,5.6vw,83px) 0;align-items:center}
.scene{width:100%;border-radius:var(--rad);display:block}
.care .scene{border-radius:46% 46% 26px 26px / 50% 50% 26px 26px}
.eyebrow,small,.columns{font-size:12px;font-weight:600;letter-spacing:1.6px;text-transform:uppercase}
.eyebrow{gap:10px;color:var(--pop)}
.eyebrow:before{content:"";width:22px;height:3px;background:currentColor;border-radius:4px}
h1,h2,h3,p{margin:0}
h1,h2{font-weight:550;letter-spacing:-.06em;line-height:1.04;text-wrap:balance}
h1{font-size:clamp(45px,5.65vw,80px);margin:23px 0}
.care h1,.care h2{font-family:Georgia,serif;font-weight:400;letter-spacing:-.045em}
em{color:var(--pop)}
h2{font-size:clamp(35px,4vw,54px);margin:16px 0 34px}
h3{font-size:23px;letter-spacing:-.035em;line-height:1.22;font-weight:600}
p{font-size:17px;color:var(--sub);line-height:1.6;margin-top:12px;max-width:65ch}
.hero p,.head p{font-size:clamp(17px,1.42vw,20px)}
.hero p{max-width:43ch}
.ctas{gap:28px;flex-wrap:wrap;margin-top:34px}
.under{font-size:15px;font-weight:550;border-bottom:1px solid var(--line);padding-bottom:3px}
#product{border-top:1px solid var(--line);padding-top:54px;scroll-margin-top:24px}
.grid,.twocol{display:grid;gap:20px;grid-template-columns:repeat(3,minmax(0,1fr))}
article,.panel{padding:clamp(22px,2.45vw,37px);border:1px solid var(--line);border-radius:var(--rad);background:white}
article small{display:inline-block;color:var(--pop);margin-bottom:25px;font:500 15px ui-monospace,monospace}
article p,.panel p{font-size:16px}
.inner{padding:60px 0;min-height:65vh}
.head{margin-bottom:38px}
.head h1{font-size:clamp(42px,4.9vw,70px);margin:14px 0}
.twocol{grid-template-columns:1fr 1fr}
.panel{margin-bottom:20px;min-width:0}.panel h2{font-size:38px;margin:18px 0}
.accent{background:var(--tint);border-color:transparent}
.panel .under{display:inline-block;margin-top:24px}
dl{margin:18px 0 0}
dl div{display:flex;justify-content:space-between;gap:14px;padding:14px 0;border-top:1px solid var(--line)}
dt{color:var(--sub)}dd{margin:0;font-weight:550;text-align:right}
code{font-size:14px;overflow-wrap:anywhere}
.panel>code{display:block;background:var(--ink);color:white;margin-top:20px;padding:10px;border-radius:8px}
.caption,.back{display:block;font-size:14px;margin:18px 0 30px;color:var(--sub)}
.tabs{gap:28px;font-size:15px}.tabs a{padding:12px 0}.selected{box-shadow:0 -3px inset var(--pop)}
.ledger{background:white;border:1px solid var(--line);border-radius:var(--rad);overflow:hidden}
.row{display:grid;align-items:center;grid-template-columns:1.4fr 1fr 1fr 1fr 20px;gap:16px;padding:16px 24px;font-variant-numeric:tabular-nums}
.columns{color:var(--sub);font-size:11px;letter-spacing:1px;background:var(--bg)}
a.row{border-top:1px solid var(--line)}
a.row:hover{background:var(--tint);color:var(--ink)}
.row small{display:block;color:var(--sub);font-size:12px;font-weight:400;letter-spacing:.5px}
.badge{display:inline-block;font-size:13px;color:#94551d;background:#fff1da;border-radius:30px;padding:5px 12px;font-weight:500}
.good{color:#1c6348;background:#def5e9}
footer{padding:38px 0 46px;border-top:1px solid var(--line);margin-top:78px}
footer>div{gap:22px;font-size:14px;flex-wrap:wrap}
@media(max-width:960px){
 header{height:auto;padding:19px 0;flex-wrap:wrap;row-gap:18px}
 nav{width:100%;order:3;justify-content:space-between;gap:8px}
 footer{flex-direction:column;align-items:start;gap:25px}
 .ctas{gap:15px}.hero .btn{padding:12px 16px;gap:12px}
 .grid{gap:12px}.hero{grid-template-columns:1fr 1fr}
 .panel h2{font-size:30px}
}
@media(max-width:780px){
 .hero,.grid,.twocol{grid-template-columns:1fr}
 .hero{padding:42px 0;gap:36px}
 .hero h1{font-size:clamp(40px,9.7vw,63px);margin:16px 0}
 .hero p{font-size:17px}.ctas{margin-top:23px;gap:21px}
 .inner{padding:37px 0}.twocol{gap:0}
 .row{grid-template-columns:1fr 1fr;gap:8px 14px;padding:16px;font-size:15px}
 .row div:nth-child(4){grid-area:1/2;text-align:right}
 .row span:nth-child(3){text-align:right}
 .fin .row span:nth-child(2):before{content:"Due "}.fin .row span:nth-child(3):before{content:"In "}
 .columns,.row>span:last-child{display:none}
 .brand,.care .brand{font-size:21px;letter-spacing:-.8px;gap:5px}
 .brand svg{width:28px;height:28px}
 header .btn{padding:10px 13px;gap:7px;font-size:13px}
 nav{font-size:14px}.notice{font-size:11px}
 footer{margin-top:38px}.eyebrow{font-size:11px}
}
@media(max-width:390px){header .btn span{display:none}.care .brand{font-size:19px}.ctas{gap:14px}.under{font-size:14px}.hero .btn{font-size:14px}nav{font-size:13px}}
.showcase{margin-top:72px;display:grid;grid-template-columns:1fr 1fr;gap:7%;align-items:center;background:var(--tint);padding:clamp(22px,5vw,70px);border-radius:var(--rad)}
.showcase h2,.more h2{margin:16px 0;line-height:1.12}.showcase p{color:var(--sub)}.showcase .example{background:#fff;margin:0;min-width:0}.example .flex{flex-wrap:wrap;gap:10px}.example h3{margin:0}
.example .ref{font-size:12px;letter-spacing:1px;text-transform:uppercase;margin:7px 0 20px}.example .hint{font-size:15px;margin:20px 0 0;padding:14px;background:var(--bg);border-left:3px solid var(--pop)}
.more{margin:65px 0;gap:20px;flex-wrap:wrap}.tier{display:flex;flex-direction:column}.tier h2{margin:8px 0}.tier .btn{margin-top:auto;align-self:flex-start}.tier p:last-of-type{padding-bottom:18px}.tier.accent{background:var(--tint)}
nav{flex-wrap:wrap}.hero h1,.login h1{overflow-wrap:anywhere}
@media(max-width:820px){.showcase{grid-template-columns:1fr;gap:30px;margin-top:40px}.more{margin:38px 0}.showcase .panel{padding:18px}.showcase dd{overflow-wrap:anywhere}}
@media(max-width:520px){nav{font-size:12px;gap:6px}.showcase{padding:15px}.showcase .panel{padding:14px}.brand,.care .brand{white-space:normal;line-height:1.1;max-width:65%}.brand svg{flex-shrink:0}.ctas{flex-wrap:wrap}}
.identity{display:flex;flex-direction:column;align-items:start}.demo-label{margin:-2px 0 0 38px;font-size:11px;color:var(--sub);letter-spacing:.25px}
footer{flex-wrap:wrap;gap:22px}.fineprint{width:100%;font-size:13px;color:var(--sub);margin:0}
@media(max-width:780px){.demo-label{margin-left:33px}}
@media(max-width:520px){.identity{max-width:65%}.identity .brand{max-width:100%}.demo-label{margin:3px 0 0 33px}}
`;
