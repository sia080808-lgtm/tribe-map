<!DOCTYPE html><html lang=ko><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1, maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>트라이브 맵 · 일곱 부족</title><style>
@font-face{font-family:Book;src:url(data:font/woff;base64,FONTDATA)}
*{box-sizing:border-box;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
html,body,main{margin:0;overflow:hidden;background:#fcf8f0;color:#27231e;font-family:Book,serif}
main{position:absolute;transform-origin:top left;font-size:calc(22 * var(--u))}
button{border:0;background:none;color:inherit;cursor:pointer;padding:.35em;font:inherit;min-height:2.5em;display:inline-flex;gap:.38em;justify-content:center;align-items:center}
button:active{opacity:.5}button:disabled{opacity:.35}svg{width:1.34em;height:1.34em;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
#land{touch-action:none}#land,#hud{position:absolute;inset:0}#hud{pointer-events:none}#hud button{pointer-events:auto}
#hud>div,#crest,#return{position:absolute;display:flex;align-items:center;background:radial-gradient(ellipse closest-side,#fcf8f0fc 60%,#fcf8f000);isolation:isolate}
#hud>div:before,#crest:before{content:'';position:absolute;inset:-35% -14%;background:radial-gradient(ellipse closest-side,#fcf8f0 53%,transparent);z-index:-1}
#crest{top:2.45%;left:2%;gap:.7em;text-align:left}
#crest small{font:bold .55em Georgia;letter-spacing:.36em;display:block;margin-bottom:.45em}
#crest strong{font-weight:400;line-height:1;font-size:1.5em;letter-spacing:.13em}
#crest svg{width:3em;height:3em;stroke-width:1.35}
#date{top:3.9%;left:50%;transform:translateX(-50%);flex-direction:column;gap:.48em;min-width:10em}
#date span{display:flex;align-items:center;gap:.45em;font-size:1.08em;letter-spacing:.09em}
#date i{width:8em;height:1px;background:#c7bdad}#date b{display:block;background:#31271b;height:2px}
#stats{right:2%;top:3.15%;font:1.08em Georgia}
#stats button{gap:.26em;padding:.38em}
#tools{bottom:3%;left:2.1%;gap:.39em}
#tools button{font-size:.96em;position:relative}
#prayer.mark:after{content:'';position:absolute;top:.12em;left:1.58em;width:.36em;height:.36em;background:#883f24;border-radius:50%}
#event{bottom:3.2%;left:50%;transform:translateX(-50%);width:max-content;max-width:45%;font-size:.91em;line-height:1.54}
#event button{word-break:keep-all;text-align:center}#event button:before,#event button:after{content:'';height:1px;width:1.44em;background:#9a8e7d}
#tempo{right:2%;bottom:2.85%;gap:.1em}
#speed{font:italic 1.08em Georgia;min-width:2.5em}
#tempo button{min-width:2.1em}
#pause{border:1.6px solid;border-radius:100%;min-height:2.12em;margin-left:.4em}
#tempo i{height:1.3em;border-left:1px solid #978b7e;margin:0 .46em}
#return{right:3%;bottom:3%;opacity:.55}
[hidden]{display:none!important}
#pane{position:absolute;right:0;top:0;bottom:0;width:min(45%,25em);padding:1.25em 1.5em;background:#fcf9f2fd;box-shadow:-8px 0 56px #422c1322;outline:1px solid #b6ab99;outline-offset:-.28em;font-size:1em;overflow-y:auto;overscroll-behavior:none;word-break:keep-all}
#close{position:sticky;float:right;right:.2em;top:0;background:#fcf9f2;border-radius:50%}
h2{font-size:1.5em;letter-spacing:.06em;font-weight:400;margin:.1em 0 .45em}h3{font-size:1em;font-weight:600;margin:1.3em 0 .4em}
p{font-size:.91em;line-height:1.67;margin:.45em 0}
small{font-size:.82em;color:#695e51;line-height:1.65}
.row{padding:.55em 0;border-bottom:1px solid #d7cebe;font-size:.91em;line-height:1.56;display:flex;align-items:center;justify-content:space-between;width:100%;gap:1em;text-align:left}
.row span:last-child{text-align:right}.wide{border:1px solid #8c806c;width:100%;display:flex;margin:.55em 0;font-size:.92em;padding:.63em}
.dark{background:#2b261f;color:#fcf8f0;border-color:#2b261f}
.log{padding:.62em 0;border-bottom:1px solid #d7cebe;font-size:.9em;line-height:1.6}
.log small{display:block;letter-spacing:.05em}
@media(max-height:565px),(max-width:565px){#pane{font-size:1.12em;width:45%}#tools{gap:0;left:1%;font-size:.91em}#event{font-size:.9em;max-width:39%}#tempo{gap:0}#tempo i{margin:0 .2em}#stats button{padding:.28em}#tools button{font-size:.94em}#date{top:5%}}
#hud #date:before{inset:-45% -22% -75%;background:radial-gradient(ellipse closest-side,#fcf8f0 56%,#fcf8f0dd 70%,transparent)}
#hud #stats:before{inset:-22% -9%}
#hud #event:before{background:radial-gradient(ellipse closest-side,#fcf8f0 62%,transparent)}
#tools button{min-height:3.25em}
</style><main id=main><canvas id=land></canvas><div id=hud>CREST
<div id=date></div><div id=stats></div><div id=tools></div><div id=event></div><div id=tempo></div>
</div><button id=return hidden></button><aside id=pane hidden><button id=close></button><div id=content></div></aside></main>
<script>
CODE
</script></html>
