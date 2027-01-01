/* β-Oxidation: dieselbe Animation wie im Short (Canvas, 9:16), mit Sprecher (deutsch) und Zeitleiste.
   Erzeugt aus dem Short-Projekt (scene.html); Koordinaten 2160 × 3840, gezeichnet in die Größe der Bühne. */
(function () {
  'use strict';
  var PA = window.PhotoAnim; if (!PA) return;
  var Tr = window.T || function (s) { return s; };
  var TIM = {"VT":[0.45,6.012608695652174,13.175217391304349,17.346521739130438,19.893478260869568,24.969130434782613,34.25869565217392,40.23869565217392,47.818695652173915,55.67695652173913,60.61347826086956,67.91521739130435],"total":75.70391304347827,"words":{"3":{"dur":2.1669565217391304,"words":[["Dort",0.0],["läuft",0.313],["eine",0.452],["Runde",0.626],["aus",0.974],["vier",1.252],["Schritten.",1.53]]},"5":{"dur":8.909565217391306,"words":[["Zuerst",0.04],["nimmt",0.527],["F",0.805],["A",1.083],["D",1.292],["je",1.71],["ein",1.988],["Wasserstoffatom",2.197],["vom",3.031],["Alpha-",3.24],["und",3.797],["vom",3.97],["Beta-Kohlenstoff.",4.144],["So",5.536],["entstehen",5.675],["F",6.231],["A",6.51],["D",6.649],["H",6.857],["2",7.066],["und",7.553],["eine",7.762],["Doppelbindung.",7.97]]},"4":{"dur":4.695652173913044,"words":[["Merk",0.0],["dir",0.278],["die",0.383],["Reihenfolge",0.487],["so:",0.974],["Fettabbau",1.67],["funktioniert",2.226],["ohne",2.852],["Hungern,",3.061],["ohne",3.757],["Training.",4.035]]},"6":{"dur":5.6000000000000005,"words":[["Dann",0.0],["wird",0.243],["Wasser",0.487],["an",0.8],["die",0.904],["Doppelbindung",1.043],["angelagert.",1.6],["Der",2.574],["Beta-Kohlenstoff",2.713],["trägt",3.617],["jetzt",3.861],["eine",4.174],["OH-Gruppe.",4.452]]},"7":{"dur":7.2,"words":[["Von",0.0],["dort",0.278],["nimmt",0.626],["N",0.974],["A",1.183],["D",1.322],["plus",1.635],["noch",1.878],["einmal",2.191],["zwei",2.504],["Wasserstoffatome.",2.713],["Es",3.965],["entstehen",4.174],["N",4.73],["A",4.939],["D",5.148],["H",5.287],["und",5.774],["eine",5.983],["Ketogruppe.",6.261]]},"8":{"dur":7.478260869565218,"words":[["Zum",0.0],["Schluss",0.278],["spaltet",0.626],["ein",1.043],["neues",1.183],["Coenzym",1.53],["A",2.017],["die",2.226],["Kette",2.4],["zwischen",2.713],["Alpha-",3.061],["und",3.548],["Beta-Kohlenstoff.",3.687],["Dabei",5.148],["wird",5.496],["ein",5.704],["Acetyl-Co-A",5.843],["frei.",6.817]]},"9":{"dur":4.556521739130435,"words":[["Die",0.0],["Fettsäure",0.174],["ist",0.696],["jetzt",0.904],["zwei",1.183],["Kohlenstoffe",1.53],["kürzer,",2.191],["und",2.922],["die",3.026],["Runde",3.13],["beginnt",3.478],["von",3.757],["vorn.",3.896]]},"10":{"dur":6.9217391304347835,"words":[["Palmitinsäure",0.0],["mit",0.904],["16",1.113],["Kohlenstoffen",1.53],["durchläuft",2.296],["sieben",2.783],["Runden",3.13],["und",3.617],["liefert",3.791],["acht",4.174],["Acetyl-Co-A",4.452],["für",5.426],["den",5.6],["Citratzyklus.",5.704]]},"11":{"dur":5.808695652173913,"words":[["Am",0.0],["Ende",0.209],["stehen",0.417],["106",0.765],["ATP,",1.6],["mehr",2.574],["als",2.713],["dreimal",2.922],["so",3.443],["viel",3.583],["wie",3.826],["aus",4.0],["einem",4.139],["Molekül",4.476],["Glucose.",4.87]]},"0":{"dur":5.182608695652174,"words":[["Warum",0.0],["liefert",0.383],["Fett",0.765],["mehr",1.113],["Energie",1.391],["als",1.809],["Zucker?",2.087],["Die",2.852],["Antwort:",2.991],["Beta-Oxidation.",3.826]]},"1":{"dur":6.782608695652175,"words":[["Zuerst",0.0],["wird",0.522],["die",0.661],["Fettsäure",0.765],["im",1.391],["Zytoplasma",1.53],["mit",2.226],["Coenzym",2.435],["A",3.13],["aktiviert.",3.443],["Das",4.313],["kostet",4.522],["zwei",4.939],["energiereiche",5.287],["Bindungen.",5.983]]},"2":{"dur":3.7913043478260877,"words":[["Über",0.0],["den",0.209],["Carnitin-Shuttle",0.348],["gelangt",1.322],["sie",1.67],["dann",1.774],["in",2.017],["die",2.122],["Mitochondrienmatrix.",2.226]]}}};
  var MOLS={"fettsaeure": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1680\" height=\"1200\" viewBox=\"0 0 420 300\" ><style>line{stroke:#1B2A36;stroke-width:2.8;stroke-linecap:round;fill:none}polygon.w{fill:#1B2A36;stroke:none}text{font-family:Inter,sans-serif;font-size:19px;font-weight:600}.o{fill:#C23B2E}.n{fill:#2B5BC6}.s{fill:#8A6D00}.k{fill:#1B2A36}</style><g transform=\"translate(88.7 101.7) scale(1.400)\"><line x1=\"9.6\" y1=\"5.5\" x2=\"39.8\" y2=\"23.0\"/><line x1=\"39.8\" y1=\"23.0\" x2=\"79.7\" y2=\"0.0\"/><line x1=\"79.7\" y1=\"0.0\" x2=\"119.5\" y2=\"23.0\"/><line x1=\"116.1\" y1=\"23.0\" x2=\"116.1\" y2=\"56.0\"/><line x1=\"122.9\" y1=\"23.0\" x2=\"122.9\" y2=\"56.0\"/><line x1=\"119.5\" y1=\"23.0\" x2=\"149.8\" y2=\"5.5\"/><text x=\"0.0\" y=\"6.5\" text-anchor=\"middle\" class=\"k\">R</text><text x=\"119.5\" y=\"75.5\" text-anchor=\"middle\" class=\"o\">O</text><text x=\"159.3\" y=\"6.5\" text-anchor=\"middle\" class=\"o\">O</text><text x=\"166.5\" y=\"6.5\" text-anchor=\"start\" class=\"o\">H</text></g></svg>", "tx": 88.7, "ty": 101.7, "sc": 1.4, "atoms": [{"x": 0, "y": 0, "l": "R"}, {"x": 39.83716857408418, "y": 22.999999999999996, "l": ""}, {"x": 79.67433714816836, "y": 0, "l": ""}, {"x": 119.51150572225254, "y": 22.999999999999996, "l": ""}, {"x": 119.51150572225254, "y": 69, "l": "O"}, {"x": 159.34867429633672, "y": 0, "l": "OH"}]}, "acylcoa": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1680\" height=\"1200\" viewBox=\"0 0 420 300\" ><style>line{stroke:#1B2A36;stroke-width:2.2;stroke-linecap:round;fill:none}polygon.w{fill:#1B2A36;stroke:none}text{font-family:Inter,sans-serif;font-size:19px;font-weight:600}.o{fill:#C23B2E}.n{fill:#2B5BC6}.s{fill:#8A6D00}.k{fill:#1B2A36}</style><g transform=\"translate(54.5 101.7) scale(1.400)\"><line x1=\"9.6\" y1=\"5.5\" x2=\"39.8\" y2=\"23.0\"/><line x1=\"39.8\" y1=\"23.0\" x2=\"79.7\" y2=\"0.0\"/><line x1=\"79.7\" y1=\"0.0\" x2=\"119.5\" y2=\"23.0\"/><line x1=\"116.1\" y1=\"23.0\" x2=\"116.1\" y2=\"56.0\"/><line x1=\"122.9\" y1=\"23.0\" x2=\"122.9\" y2=\"56.0\"/><line x1=\"119.5\" y1=\"23.0\" x2=\"149.8\" y2=\"5.5\"/><line x1=\"168.9\" y1=\"5.5\" x2=\"189.6\" y2=\"17.5\"/><text x=\"0.0\" y=\"6.5\" text-anchor=\"middle\" class=\"k\">R</text><text x=\"119.5\" y=\"75.5\" text-anchor=\"middle\" class=\"o\">O</text><text x=\"159.3\" y=\"6.5\" text-anchor=\"middle\" class=\"s\">S</text><text x=\"199.2\" y=\"29.5\" text-anchor=\"middle\" class=\"k\">C</text><text x=\"206.4\" y=\"29.5\" text-anchor=\"start\" class=\"k\">oA</text></g></svg>", "tx": 54.5, "ty": 101.7, "sc": 1.4, "atoms": [{"x": 0, "y": 0, "l": "R"}, {"x": 39.83716857408418, "y": 22.999999999999996, "l": ""}, {"x": 79.67433714816836, "y": 0, "l": ""}, {"x": 119.51150572225254, "y": 22.999999999999996, "l": ""}, {"x": 119.51150572225252, "y": 69, "l": "O"}, {"x": 159.34867429633672, "y": 0, "l": "S"}, {"x": 199.1858428704209, "y": 22.999999999999996, "l": "CoA"}]}, "enoylcoa": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1680\" height=\"1200\" viewBox=\"0 0 420 300\" ><style>line{stroke:#1B2A36;stroke-width:2.2;stroke-linecap:round;fill:none}polygon.w{fill:#1B2A36;stroke:none}text{font-family:Inter,sans-serif;font-size:19px;font-weight:600}.o{fill:#C23B2E}.n{fill:#2B5BC6}.s{fill:#8A6D00}.k{fill:#1B2A36}</style><g transform=\"translate(54.5 101.7) scale(1.400)\"><line x1=\"9.6\" y1=\"5.5\" x2=\"43.2\" y2=\"25.0\"/><line x1=\"43.2\" y1=\"25.0\" x2=\"83.1\" y2=\"2.0\"/><line x1=\"36.4\" y1=\"21.0\" x2=\"76.3\" y2=\"-2.0\"/><line x1=\"76.3\" y1=\"-2.0\" x2=\"119.5\" y2=\"23.0\"/><line x1=\"116.1\" y1=\"23.0\" x2=\"116.1\" y2=\"56.0\"/><line x1=\"122.9\" y1=\"23.0\" x2=\"122.9\" y2=\"56.0\"/><line x1=\"119.5\" y1=\"23.0\" x2=\"149.8\" y2=\"5.5\"/><line x1=\"168.9\" y1=\"5.5\" x2=\"189.6\" y2=\"17.5\"/><text x=\"0.0\" y=\"6.5\" text-anchor=\"middle\" class=\"k\">R</text><text x=\"119.5\" y=\"75.5\" text-anchor=\"middle\" class=\"o\">O</text><text x=\"159.3\" y=\"6.5\" text-anchor=\"middle\" class=\"s\">S</text><text x=\"199.2\" y=\"29.5\" text-anchor=\"middle\" class=\"k\">C</text><text x=\"206.4\" y=\"29.5\" text-anchor=\"start\" class=\"k\">oA</text></g></svg>", "tx": 54.5, "ty": 101.7, "sc": 1.4, "atoms": [{"x": 0, "y": 0, "l": "R"}, {"x": 39.83716857408418, "y": 22.999999999999996, "l": ""}, {"x": 79.67433714816836, "y": 0, "l": ""}, {"x": 119.51150572225254, "y": 22.999999999999996, "l": ""}, {"x": 119.51150572225252, "y": 69, "l": "O"}, {"x": 159.34867429633672, "y": 0, "l": "S"}, {"x": 199.1858428704209, "y": 22.999999999999996, "l": "CoA"}]}, "hydroxyacylcoa": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1680\" height=\"1200\" viewBox=\"0 0 420 300\" ><style>line{stroke:#1B2A36;stroke-width:2.2;stroke-linecap:round;fill:none}polygon.w{fill:#1B2A36;stroke:none}text{font-family:Inter,sans-serif;font-size:19px;font-weight:600}.o{fill:#C23B2E}.n{fill:#2B5BC6}.s{fill:#8A6D00}.k{fill:#1B2A36}</style><g transform=\"translate(54.5 101.7) scale(1.400)\"><line x1=\"9.6\" y1=\"5.5\" x2=\"39.8\" y2=\"23.0\"/><line x1=\"39.8\" y1=\"23.0\" x2=\"79.7\" y2=\"0.0\"/><line x1=\"79.7\" y1=\"0.0\" x2=\"119.5\" y2=\"23.0\"/><line x1=\"116.1\" y1=\"23.0\" x2=\"116.1\" y2=\"56.0\"/><line x1=\"122.9\" y1=\"23.0\" x2=\"122.9\" y2=\"56.0\"/><line x1=\"119.5\" y1=\"23.0\" x2=\"149.8\" y2=\"5.5\"/><line x1=\"168.9\" y1=\"5.5\" x2=\"189.6\" y2=\"17.5\"/><polygon class=\"w\" points=\"39.8,23.0 35.0,56.0 44.6,56.0\"/><text x=\"0.0\" y=\"6.5\" text-anchor=\"middle\" class=\"k\">R</text><text x=\"119.5\" y=\"75.5\" text-anchor=\"middle\" class=\"o\">O</text><text x=\"159.3\" y=\"6.5\" text-anchor=\"middle\" class=\"s\">S</text><text x=\"199.2\" y=\"29.5\" text-anchor=\"middle\" class=\"k\">C</text><text x=\"206.4\" y=\"29.5\" text-anchor=\"start\" class=\"k\">oA</text><text x=\"39.8\" y=\"75.5\" text-anchor=\"middle\" class=\"o\">O</text><text x=\"47.0\" y=\"75.5\" text-anchor=\"start\" class=\"o\">H</text></g></svg>", "tx": 54.5, "ty": 101.7, "sc": 1.4, "atoms": [{"x": 0, "y": 0, "l": "R"}, {"x": 39.83716857408418, "y": 22.999999999999996, "l": ""}, {"x": 79.67433714816836, "y": 0, "l": ""}, {"x": 119.51150572225254, "y": 22.999999999999996, "l": ""}, {"x": 119.51150572225252, "y": 69, "l": "O"}, {"x": 159.34867429633672, "y": 0, "l": "S"}, {"x": 199.1858428704209, "y": 22.999999999999996, "l": "CoA"}, {"x": 39.837168574084174, "y": 69, "l": "OH"}]}, "ketoacylcoa": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1680\" height=\"1200\" viewBox=\"0 0 420 300\" ><style>line{stroke:#1B2A36;stroke-width:2.2;stroke-linecap:round;fill:none}polygon.w{fill:#1B2A36;stroke:none}text{font-family:Inter,sans-serif;font-size:19px;font-weight:600}.o{fill:#C23B2E}.n{fill:#2B5BC6}.s{fill:#8A6D00}.k{fill:#1B2A36}</style><g transform=\"translate(54.5 101.7) scale(1.400)\"><line x1=\"9.6\" y1=\"5.5\" x2=\"39.8\" y2=\"23.0\"/><line x1=\"39.8\" y1=\"23.0\" x2=\"79.7\" y2=\"0.0\"/><line x1=\"79.7\" y1=\"0.0\" x2=\"119.5\" y2=\"23.0\"/><line x1=\"116.1\" y1=\"23.0\" x2=\"116.1\" y2=\"56.0\"/><line x1=\"122.9\" y1=\"23.0\" x2=\"122.9\" y2=\"56.0\"/><line x1=\"119.5\" y1=\"23.0\" x2=\"149.8\" y2=\"5.5\"/><line x1=\"168.9\" y1=\"5.5\" x2=\"189.6\" y2=\"17.5\"/><line x1=\"36.4\" y1=\"23.0\" x2=\"36.4\" y2=\"56.0\"/><line x1=\"43.2\" y1=\"23.0\" x2=\"43.2\" y2=\"56.0\"/><text x=\"0.0\" y=\"6.5\" text-anchor=\"middle\" class=\"k\">R</text><text x=\"119.5\" y=\"75.5\" text-anchor=\"middle\" class=\"o\">O</text><text x=\"159.3\" y=\"6.5\" text-anchor=\"middle\" class=\"s\">S</text><text x=\"199.2\" y=\"29.5\" text-anchor=\"middle\" class=\"k\">C</text><text x=\"206.4\" y=\"29.5\" text-anchor=\"start\" class=\"k\">oA</text><text x=\"39.8\" y=\"75.5\" text-anchor=\"middle\" class=\"o\">O</text></g></svg>", "tx": 54.5, "ty": 101.7, "sc": 1.4, "atoms": [{"x": 0, "y": 0, "l": "R"}, {"x": 39.83716857408418, "y": 22.999999999999996, "l": ""}, {"x": 79.67433714816836, "y": 0, "l": ""}, {"x": 119.51150572225254, "y": 22.999999999999996, "l": ""}, {"x": 119.51150572225252, "y": 69, "l": "O"}, {"x": 159.34867429633672, "y": 0, "l": "S"}, {"x": 199.1858428704209, "y": 22.999999999999996, "l": "CoA"}, {"x": 39.837168574084174, "y": 69, "l": "O"}]}, "acetylcoa": {"svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1680\" height=\"1200\" viewBox=\"0 0 420 300\" ><style>line{stroke:#1B2A36;stroke-width:2.2;stroke-linecap:round;fill:none}polygon.w{fill:#1B2A36;stroke:none}text{font-family:Inter,sans-serif;font-size:19px;font-weight:600}.o{fill:#C23B2E}.n{fill:#2B5BC6}.s{fill:#8A6D00}.k{fill:#1B2A36}</style><g transform=\"translate(105.3 101.7) scale(1.400)\"><line x1=\"0.0\" y1=\"0.0\" x2=\"39.8\" y2=\"23.0\"/><line x1=\"36.4\" y1=\"23.0\" x2=\"36.4\" y2=\"56.0\"/><line x1=\"43.2\" y1=\"23.0\" x2=\"43.2\" y2=\"56.0\"/><line x1=\"39.8\" y1=\"23.0\" x2=\"70.1\" y2=\"5.5\"/><line x1=\"89.3\" y1=\"5.5\" x2=\"109.9\" y2=\"17.5\"/><text x=\"39.8\" y=\"75.5\" text-anchor=\"middle\" class=\"o\">O</text><text x=\"79.7\" y=\"6.5\" text-anchor=\"middle\" class=\"s\">S</text><text x=\"119.5\" y=\"29.5\" text-anchor=\"middle\" class=\"k\">C</text><text x=\"126.7\" y=\"29.5\" text-anchor=\"start\" class=\"k\">oA</text></g></svg>", "tx": 105.3, "ty": 101.7, "sc": 1.4, "atoms": [{"x": 0, "y": 0, "l": ""}, {"x": 39.83716857408418, "y": 22.999999999999996, "l": ""}, {"x": 39.837168574084174, "y": 69, "l": "O"}, {"x": 79.67433714816836, "y": 0, "l": "S"}, {"x": 119.51150572225254, "y": 22.999999999999996, "l": "CoA"}]}};
  var EN_MAP = {
    '1 g Fett': '1 g fat', '1 g Zucker': '1 g sugar', 'Zytoplasma': 'Cytoplasm', 'Fettsäure': 'Fatty acid', '− 2 energiereiche Bindungen': '− 2 high-energy bonds',
    'Intermembranraum': 'Intermembrane space', 'äußere Membran': 'outer membrane', 'innere Membran': 'inner membrane', 'Translokase': 'Translocase', 'Carnitin': 'Carnitine',
    'Carnitin-Shuttle': 'Carnitine shuttle', 'Hydratisierung': 'Hydration', 'Thiolyse': 'Thiolysis', 'Doppelbindung zwischen α und β': 'Double bond between α and β',
    'OH-Gruppe am β-C': 'OH group on the β-C', 'Ketogruppe am β-C': 'Keto group on the β-C', 'Acyl-CoA, um 2 C kürzer': 'Acyl-CoA, 2 C shorter',
    'Fettabbau funktioniert …': 'Remember the order:', 'ohne Hungern, ohne Training': 'O · H · O · T', 'Palmitinsäure': 'Palmitic acid', 'Runde': 'Round',
    'Citratzyklus': 'Citric acid cycle', 'ATP-Bilanz Palmitinsäure': 'ATP balance of palmitic acid', 'Aktivierung': 'Activation', 'Palmitat': 'Palmitate',
    '× 2,5': '× 2.5', '× 1,5': '× 1.5', '17,5': '17.5', '10,5': '10.5'
  };
  function lang() { return window.I18N && I18N.lang === 'en' ? 'en' : 'de'; }
  function TR(s) { s = String(s); return lang() === 'en' && EN_MAP[s] ? EN_MAP[s] : s; }

  function makeScene(g, SBf, IM) {
    var SB = 1; g._sb = function (v) { SB = v; };
    
const W=2160,H=3840;
const BG='#F4F6FB',INK='#1F1A24',PUR='#7C3AED',ATPC='#DC2626',GREY='#9CA3AF',FADC='#CA8A04',NADC='#2563EB',COA='#0F766E',CARN='#EA580C',RED='#DC2626';
const T=TIM,VT=T.VT;
function wt(k,p){for(const w of T.words[k].words){if(w[0].replace(/[.,:;?!]/g,'').toLowerCase().startsWith(p.toLowerCase()))return VT[k]+w[1];}console.error('miss',k,p);return VT[k];}
function wtn(k,p,n){let c=0;for(const w of T.words[k].words){if(w[0].replace(/[.,:;?!]/g,'').toLowerCase().startsWith(p.toLowerCase())){if(c==n)return VT[k]+w[1];c++}}console.error('missn',k,p);return VT[k];}
const E=k=>VT[k]+T.words[k].dur;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,u)=>a+(b-a)*u,eo=x=>{x=cl(x);return 1-Math.pow(1-x,3)};
const pop=(t,t0,d=0.4)=>{if(t<t0)return 0;const u=(t-t0)/d;if(u>=1)return 1;return eo(u)*(1+0.16*Math.sin(Math.PI*u))};
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function pill(t_,cx,cy,bg,fg,sz,s=1,a=1,rot=0){t_=TR(t_);if(s<=0.01||a<=0.01)return;g.save();g.globalAlpha*=a;g.translate(cx,cy);g.scale(s,s);g.font=sz+'px IB';const w=g.measureText(t_).width+sz*1.1,h=sz*1.6;
 g.save();g.shadowColor='rgba(30,20,60,0.22)';g.shadowBlur=SB*sz*0.5;g.shadowOffsetY=SB*sz*0.12;rr(-w/2,-h/2,w,h,h/2);g.fillStyle=bg;g.fill();g.restore();
 if(bg=='#fff'||bg=='#FFFFFF'){rr(-w/2,-h/2,w,h,h/2);g.lineWidth=sz*0.06;g.strokeStyle='#CBD5E1';g.stroke()}
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(t_,0,sz*0.05);g.restore()}
function txt(s,x,y,sz,col,al='center',f='IB',a=1){s=TR(s);if(a<=0.01)return;g.save();g.globalAlpha*=a;g.font=sz+'px '+f;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y);g.restore()}
function card(x,y,w,h,a=1,r=64){if(a<=0.01)return;g.save();g.globalAlpha*=a;g.shadowColor='rgba(40,30,80,0.13)';g.shadowBlur=SB*50;g.shadowOffsetY=SB*14;rr(x,y,w,h,r);g.fillStyle='#fff';g.fill();g.restore()}
function camOf(img,s,fx,fy){const k=Math.max(W/img.width,H/img.height)*s;const hx=W/(img.width*k)/2,hy=H/(img.height*k)/2;fx=cl(fx,hx,1-hx);fy=cl(fy,hy,1-hy);return{k,ox:W/2-fx*img.width*k,oy:H/2-fy*img.height*k}}
function drawCam(img,cm,a=1){g.save();g.globalAlpha*=a;g.drawImage(img,cm.ox,cm.oy,img.width*cm.k,img.height*cm.k);g.restore()}
function arrow(x0,y0,x1,y1,col,w,p=1,a=1){if(p<=0||a<=0.01)return;const x2=lerp(x0,x1,p),y2=lerp(y0,y1,p);const an=Math.atan2(y1-y0,x1-x0),hl=w*2.6;g.save();g.globalAlpha*=a;g.strokeStyle=col;g.fillStyle=col;g.lineWidth=w;g.lineCap='round';
 const L=Math.hypot(x2-x0,y2-y0);if(L>hl){g.beginPath();g.moveTo(x0,y0);g.lineTo(x2-Math.cos(an)*hl*0.8,y2-Math.sin(an)*hl*0.8);g.stroke()}
 g.translate(x2,y2);g.rotate(an);g.beginPath();g.moveTo(0,0);g.lineTo(-hl,-w*1.5);g.lineTo(-hl,w*1.5);g.closePath();g.fill();g.restore()}
// square badge (energy carriers)
function badge(s,x,y,col,sz,k,a=1){pill(s,x,y,col,'#fff',sz,k,a)}
// bond line
function bondS(x0,y0,x1,y1,w=16,col=INK,a=1,dbl=1){if(a<=0.01)return;const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,o=w*1.15*dbl;g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';
 g.beginPath();g.moveTo(x0+nx*o,y0+ny*o);g.lineTo(x1+nx*o,y1+ny*o);g.stroke();g.beginPath();g.moveTo(x0-nx*o,y0-ny*o);g.lineTo(x1-nx*o,y1-ny*o);g.stroke();g.restore()}
function bond(x0,y0,x1,y1,w=16,col=INK,a=1,dbl=0){if(a<=0.01)return;g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
 if(dbl>0){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,o=w*2.2;const s=0.18;g.globalAlpha*=dbl;g.beginPath();g.moveTo(x0+dx*s+nx*o,y0+dy*s+ny*o);g.lineTo(x1-dx*s+nx*o,y1-dy*s+ny*o);g.stroke()}g.restore()}
function atomL(s,x,y,sz,col,a=1){if(a<=0.01)return;g.save();g.globalAlpha*=a;g.font=sz+'px IB';const w=g.measureText(s).width+24;g.fillStyle=BG2;g.fillRect(x-w/2,y-sz*0.62,w,sz*1.24);g.restore();txt(s,x,y,sz,col,'center','IB',a)}
let BG2='#fff';
// CoA tag (square, teal)
function coa(x,y,k=1,a=1,lbl='CoA'){pill(lbl,x,y,COA,'#fff',64,k,a,0)}
// zigzag chain
function zig(x0,y0,n,L,up=true){const p=[];for(let i=0;i<=n;i++)p.push([x0+i*L*0.866,y0+((i%2==0)==up?0:-L*0.5)]);return p}
function drawChain(p,w,col,a=1,upto){const m=upto===undefined?p.length-1:upto;g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();for(let i=0;i<=m;i++){i?g.lineTo(p[i][0],p[i][1]):g.moveTo(p[i][0],p[i][1])}g.stroke();g.restore()}
// phospholipid bilayer band
function bilayer(y,x0,x1,a=1,col='#F59E0B'){g.save();g.globalAlpha*=a;for(const s of [-1,1]){for(let x=x0;x<=x1;x+=34){const yy=y+s*58;g.strokeStyle='#D6C9A8';g.lineWidth=5;g.beginPath();g.moveTo(x-5,yy-s*-0);g.lineTo(x-5,y+s*10);g.moveTo(x+5,yy);g.lineTo(x+5,y+s*10);g.stroke();g.beginPath();g.arc(x,yy,15,0,7);g.fillStyle=col;g.fill()}}g.restore()}
function protein(x,y,w,h,col,lbl,a=1){if(a<=0.01)return;g.save();g.globalAlpha*=a;rr(x-w/2,y-h/2,w,h,w*0.3);const gr=g.createLinearGradient(x-w/2,0,x+w/2,0);gr.addColorStop(0,col);gr.addColorStop(0.5,'#C4B5FD');gr.addColorStop(1,col);g.fillStyle=gr;g.fill();g.lineWidth=7;g.strokeStyle='#5B21B6';g.stroke();g.restore()}
// app molecules
function molImg(id,OX,OY,S,a=1){if(a<=0.01)return;g.save();g.globalAlpha*=a;g.drawImage(IM['m_'+id],OX,OY,420*S,300*S);g.restore()}
function mp(id,i,OX,OY,S){const M=MOLS[id],A=M.atoms[i];return [OX+(M.tx+M.sc*A.x)*S,OY+(M.ty+M.sc*A.y)*S]}
function chip(lbl,x,y,k,fill,strk,ink,r=44,a=1){if(k<=0.01||a<=0.01)return;g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(k,k);g.font=(lbl.length>2?44:50)+'px IB';const w=Math.max(2*r,g.measureText(lbl).width+40);rr(-w/2,-r,w,2*r,r);g.fillStyle=fill;g.fill();g.lineWidth=5;g.strokeStyle=strk;g.stroke();g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.fillText(lbl,0,3);g.restore()}
function flyChip(lbl,x0,y0,x1,y1,t,t0,d,c){const u=(t-t0)/d;if(u<0||u>1.2)return;const e=sm(u);chip(lbl,lerp(x0,x1,e),lerp(y0,y1,e)-Math.sin(Math.PI*cl(u))*110,1,c[0],c[1],c[2],44,u>1?1-(u-1)/0.2:cl(u/0.12))}
const CH=['#F1F5F9','#64748B','#334155'],CW=['#BAE6FD','#0284C7','#0C4A6E'],CC=['#CCFBF1','#0F766E','#134E4A'];
// ====== timing ======
const t1=VT[1]-0.35,t2=VT[2]-0.3,t3=VT[3]-0.3,t7=VT[10]-0.3,t8=VT[11]-0.3,tEnd=E(11)+0.6;
function xf(t,a,b){return sm((t-a)/0.6)*(1-sm((t-b)/0.6))}
// ====== S0 hook ======
function s0(t,a){if(a<=0.01)return;g.save();g.globalAlpha=a;const im=IM.photo;const cm=camOf(im,lerp(1.02,1.12,sm(t/7)),0.5,0.58);drawCam(im,cm);
 const P=(ix,iy)=>[cm.ox+ix*im.width*cm.k,cm.oy+iy*im.height*cm.k];
 const [fx,fy]=P(0.265,0.66),[sx,sy]=P(0.745,0.66);
 pill('1 g Fett',fx,fy+380,'#FACC15',INK,80,pop(t,wt(0,'Fett')-0.05),1);pill('1 g Zucker',sx,sy+380,'#fff',INK,80,pop(t,wt(0,'Zucker')-0.05),1,0.02);
 // bars
 const gb=sm((t-wt(0,'Energie')+0.2)/0.9);const base=fy-330;if(gb>0){const hF=560*gb,hZ=560*4/9*gb;
  for(const [x,h,v,col] of [[fx,hF,9,'#F59E0B'],[sx,hZ,4,'#94A3B8']]){g.save();g.shadowColor='rgba(0,0,0,0.25)';g.shadowBlur=SB*30;g.fillStyle=col;g.fillRect(x-150,base-h,300,h);g.restore();g.lineWidth=8;g.strokeStyle=INK;g.strokeRect(x-150,base-h,300,h);
   txt(Math.round(v*gb)+'',x,base-h-230,220,INK,'center','AN');txt('kcal',x,base-h-75,60,INK,'center','IB',gb)}}
 const tt=pop(t,wt(0,'Beta')-0.1,0.5);if(tt>0){g.save();g.translate(W/2,790);g.scale(tt,tt);g.rotate(-0.02);g.font='240px AN';const w=g.measureText('β-OXIDATION').width+120;g.fillStyle=INK;g.fillRect(-w/2+14,-150+14,w,300);g.fillStyle='#fff';g.fillRect(-w/2,-150,w,300);g.lineWidth=12;g.strokeStyle=INK;g.strokeRect(-w/2,-150,w,300);g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText('β-OXIDATION',0,12);g.restore()}
 g.restore()}
// ====== S1 activation ======
function s1(t,a){if(a<=0.01)return;g.save();g.globalAlpha=a;g.fillStyle='#FDF2F0';g.fillRect(0,0,W,H);
 pill('Zytoplasma',360,900,'#fff',INK,64,pop(t,wt(1,'Zytoplasma')),1);
 const S=4.4,OX=60,OY=930;const OXf=OX+(MOLS.acylcoa.tx-MOLS.fettsaeure.tx)*S;
 const kc=eo((t-wt(1,'Fettsäure')+0.3)/0.6);const act=sm((t-wt(1,'Coenzym')-0.55)/0.4);
 g.save();g.translate((1-kc)*-700,0);molImg('fettsaeure',OXf,OY,S,kc*(1-act));g.restore();molImg('acylcoa',OX,OY,S,act);
 const [ohx,ohy]=mp('fettsaeure',5,OXf,OY,S);
 flyChip('CoA-SH',2300,1350,ohx+60,ohy,t,wt(1,'Coenzym')-0.2,0.75,CC);
 if(t>wt(1,'Coenzym')+0.45&&t<wt(1,'Coenzym')+1.2)flyChip('H₂O',ohx+20,ohy,ohx+400,ohy-300,t,wt(1,'Coenzym')+0.45,0.75,CW);
 pill('Fettsäure',760,1850,'#fff',INK,70,pop(t,wt(1,'Fettsäure')+0.2),1-act);pill('Acyl-CoA',760,1850,'#fff',COA,70,pop(t,wt(1,'aktiviert')),act);
 const ke=pop(t,wt(1,'mit')-0.1,0.4);pill('Acyl-CoA-Synthetase',1500,2620,PUR,'#fff',66,ke,1);
 const ka=pop(t,wt(1,'kostet')-0.15,0.4),sp=sm((t-wt(1,'zwei')+0.05)/0.5);
 if(ka>0){badge('ATP',470,2620,ATPC,72,ka,1-sp);badge('AMP',470,2620,GREY,72,sp,1);badge('PPᵢ',470,2820,GREY,62,sp,1);arrow(640,2620,1020,2620,'#9CA3AF',16,sm((t-wt(1,'kostet'))/0.5),1)}
 const k2=pop(t,wt(1,'energiereiche')-0.1,0.45);if(k2>0){pill('− 2 energiereiche Bindungen',W/2,3150,ATPC,'#fff',70,k2,1)}
 g.restore()}
// ====== S2 carnitine shuttle ======
function s2(t,a){if(a<=0.01)return;g.save();g.globalAlpha=a;g.fillStyle='#FDF2F0';g.fillRect(0,0,W,1500);g.fillStyle='#FFF7E6';g.fillRect(0,1500,W,800);g.fillStyle='#EEF6FF';g.fillRect(0,2300,W,1540);
 for(const my of [1500,2300]){g.fillStyle='#E9D6A4';g.fillRect(0,my-70,W,140);g.fillStyle='#C9AE6A';g.fillRect(0,my-74,W,8);g.fillRect(0,my+66,W,8)}
 txt('Zytoplasma',160,1100,60,'#9A6B5E','left','IB');txt('Intermembranraum',160,1900,56,'#A16207','left','IB');txt('Matrix',160,2900,64,NADC,'left','IB',1);
 pill('äußere Membran',1700,1330,'#fff',INK,50,1,1,0);pill('innere Membran',1700,2480,'#fff',INK,50,1,1,0);
 // transporters
 const X1=1080,X2=1400,X3=1720;
 const cp=(x,y,w,col,l)=>{g.save();rr(x-w/2,y-135,w,270,44);g.fillStyle=col;g.fill();g.lineWidth=5;g.strokeStyle='rgba(0,0,0,0.2)';g.stroke();g.restore();txt(l,x,y+4,54,'#fff','center','IB')};
 cp(X1,1500,240,'#8A5FB5','CPT I');cp(X2,2300,230,'#3D7BD6','CAT');cp(X3,2300,240,'#8A5FB5','CPT II');
 txt('Translokase',X2,2120,44,'#1E40AF','center','IB');
 // path of acyl group
 const u=sm((t-wt(2,'Carnitin')+0.2)/(wt(2,'Mitochondrienmatrix')+0.5-wt(2,'Carnitin')));
 const path=[[900,1150],[X1,1250],[X1,1750],[X2,2000],[X2,2560],[X3,2650],[1700,3000]];const segs=path.length-1;const f=u*segs;const i=Math.min(segs-1,Math.floor(f)),fr=f-i;
 const px=lerp(path[i][0],path[i+1][0],fr),py=lerp(path[i][1],path[i+1][1],fr);
 const pm=zig(px-620,py,7,95,false);drawChain(pm,15,INK,1);const hd=pm[7];
 const carn=u>0.16&&u<0.84;const carrier=carn?'Carnitin':'CoA';pill(carrier,hd[0]+190,hd[1],carn?CARN:COA,'#fff',60,1,1,0);
 if(u>0.16&&u<0.4){const v=(u-0.16)/0.24;coa(X1+170+v*500,1250-v*300,0.8,1-v)}
 if(u>0.84){const v=cl((u-0.84)/0.16);pill('Carnitin',X3+200+v*400,2650-v*200,CARN,'#fff',46,1,1-v,0)}
 pill('Carnitin-Shuttle',W/2,930,'#FACC15',INK,72,pop(t,wt(2,'Carnitin')),1);
 g.restore()}
// ====== S3-S6 cycle ======
const CY=[[560,2300],[1600,2300],[1600,3060],[560,3060]];
const STEP=[['Oxidation','Acyl-CoA-Dehydrogenase'],['Hydratisierung','Enoyl-CoA-Hydratase'],['Oxidation','Hydroxyacyl-CoA-DH'],['Thiolyse','Thiolase']];
function stepTimes(){return [wt(5,'Zuerst'),VT[6],VT[7],VT[8]]}
const COFP=[[410,2410],[1620,2410],[1450,3170],[580,3170]];
function cofTimes(){return [wtn(5,'F',1),wt(6,'Wasser'),wtn(7,'N',1),wt(8,'Coenzym')]}
function cycle(t,a,active,mn){const ts=stepTimes(),ct=cofTimes();
 for(let i=0;i<4;i++){const [x,y]=CY[i];const k=pop(t,VT[3]+0.5+i*0.18,0.4);if(k<=0)continue;const on=active===i;const done=ts[i]<t;
  g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(k,k);g.translate(-x,-y);
  card(x-440,y-190,880,380,1,40);if(on){rr(x-440,y-190,880,380,40);g.lineWidth=14;g.strokeStyle=PUR;g.stroke()}
  txt((i+1)+'',x-360,y-100,90,done?PUR:'#CBD5E1','center','AN');const nm=done||t>VT[4]+0.3;txt(STEP[i][0],x+20,y-90,76,INK,'center','IB',nm?1:0.35);txt(STEP[i][1],x+20,y,50,PUR,'center','IB',nm?1:0.3);
  const kc=sm((t-ct[i])/0.5);
  if(i==0)  {badge('FAD',x-150,y+110,GREY,50,1,done?1:0.3);arrow(x-55,y+110,x+75,y+110,'#9CA3AF',12,1,done?1:0.3);badge('FADH₂',x+200,y+110,FADC,50,lerp(0.7,1,kc),done?cl(0.25+kc):0.25)}
  if(i==2)  {badge('NAD⁺',x-150,y+110,GREY,50,1,done?1:0.3);arrow(x-55,y+110,x+75,y+110,'#9CA3AF',12,1,done?1:0.3);badge('NADH',x+200,y+110,NADC,50,lerp(0.7,1,kc),done?cl(0.25+kc):0.25)}
  if(i==1)  badge('H₂O',x+20,y+110,NADC,50,1,(done?1:0.3)*(t>ct[1]+0.1&&t<ct[1]+1.2?0.25:1));
  if(i==3)  badge('CoA-SH',x+20,y+110,COA,50,1,(done?1:0.3)*(t>ct[3]+0.1&&t<ct[3]+1.3?0.25:1));
  if(mn){const lt=['O','H','O','T'][i];const tL=[wtn(4,'ohne',0),wt(4,'Hungern'),wtn(4,'ohne',1),wt(4,'Training')][i]-0.05;const u=(t-tL)/0.45;if(u>0){
   const kk=u>=1?1:(u<0.55?eo(u/0.55)*1.3:lerp(1.3,1,sm((u-0.55)/0.45)));const bx=x+425,by=y-185;
   if(u<1.6){const r=cl(u/1.6);g.save();g.globalAlpha*=(1-r)*0.8;g.strokeStyle='#FACC15';g.lineWidth=14*(1-r)+2;g.beginPath();g.arc(bx,by,70+r*110,0,7);g.stroke();g.restore()}
   g.save();g.translate(bx,by);g.scale(kk,kk);g.shadowColor='rgba(30,20,60,0.3)';g.shadowBlur=SB*24;g.shadowOffsetY=SB*8;g.beginPath();g.arc(0,0,62,0,7);g.fillStyle='#FACC15';g.fill();g.shadowColor='transparent';g.lineWidth=6;g.strokeStyle='#fff';g.stroke();
   g.font='84px AN';g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(lt,0,5);g.restore()}}
  g.restore()}
 g.save();g.globalAlpha*=a*sm((t-VT[3]-1.2)/0.5);arrow(1030,2300,1130,2300,PUR,16);arrow(1600,2520,1600,2840,PUR,16);arrow(1130,3060,1030,3060,PUR,16);arrow(560,2840,560,2520,PUR,16);g.restore()}
// clean bonds: single (round caps), double (butt caps, centered, equal length)
function sb(x0,y0,x1,y1,a=1,w=16){if(a<=0.01)return;g.save();g.globalAlpha*=a;g.strokeStyle=INK;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.restore()}
function db(x0,y0,x1,y1,a=1,w=14){if(a<=0.01)return;const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,o=w*1.05;g.save();g.globalAlpha*=a;g.strokeStyle=INK;g.lineWidth=w;g.lineCap='butt';
 for(const sg of [-1,1]){g.beginPath();g.moveTo(x0+nx*o*sg,y0+ny*o*sg);g.lineTo(x1+nx*o*sg,y1+ny*o*sg);g.stroke()}g.restore()}
function inner(x0,y0,x1,y1,side,a=1,w=14){if(a<=0.01)return;const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L*side,ny=dx/L*side,o=w*2.3,s=0.2;g.save();g.globalAlpha*=a;g.strokeStyle=INK;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x0+dx*s+nx*o,y0+dy*s+ny*o);g.lineTo(x1-dx*s+nx*o,y1-dy*s+ny*o);g.stroke();g.restore()}
function lab(s,x,y,col,sz=72,a=1){txt(s,x,y,sz,col,'center','IB',a)}
function fly(s,x0,y0,x1,y1,t,t0,d,col=INK,sz=64){const u=(t-t0)/d;if(u<0||u>1.15)return;const e=eo(u);txt(s,lerp(x0,x1,e),lerp(y0,y1,e)-Math.sin(Math.PI*cl(u))*120,sz,col,'center','IB',u>1?1-(u-1)/0.15:1)}
function structure(t,a){if(a<=0.01)return;g.save();g.globalAlpha*=a;card(120,1000,1920,990,1,56);
 const S=3.4,OX=525,OY=1025;
 const tHa=wt(5,'Alpha'),tHb=wt(5,'Beta'),tDB=tHb+0.75,tW=wt(6,'Wasser'),tAdd=wt(6,'angelagert'),tH3=wt(7,'Wasserstoffatome')-0.2,tK=tH3+0.9,tCo=wt(8,'Coenzym'),tSp=wt(8,'zwischen'),tAc=wt(8,'Acetyl');
 const f=(t0)=>sm((t-t0)/0.35);
 const wA=1-f(tDB),wE=f(tDB)*(1-f(tAdd)),wH=f(tAdd)*(1-f(tK)),wK=f(tK)*(1-f(tSp));
 molImg('acylcoa',OX,OY,S,wA);molImg('enoylcoa',OX,OY,S,wE);molImg('hydroxyacylcoa',OX,OY,S,wH);molImg('ketoacylcoa',OX,OY,S,wK);
 // after thiolysis: shortened acyl-CoA (its C1 where the beta-C was) + acetyl-CoA moving away
 const sp=f(tSp),mv=sm((t-tSp-0.2)/0.9);
 if(sp>0){const dx=-79.7*1.4*S;molImg('acylcoa',OX+dx,OY,S,sm((t-tSp-0.5)/0.4));const OXa=OX+(54.5+1.4*79.7-MOLS.acetylcoa.tx)*S;molImg('acetylcoa',OXa+mv*260,OY+mv*230,S,sp);
  const [cx,cy]=mp('acetylcoa',4,OXa+260,OY+230,S);pill('Acetyl-CoA',cx-150,cy+110,'#fff',COA,52,pop(t,tAc),1)}
 const A=mp('acylcoa',2,OX,OY,S),B=mp('acylcoa',1,OX,OY,S);
 txt('α',A[0]+10,A[1]-70,54,'#64748B','center','IB',1-sp);txt('β',B[0]-10,B[1]+70,54,'#64748B','center','IB',(1-wH-wK)*(1-sp));
 // flying chips
 flyChip('H',A[0],A[1]-70,COFP[0][0],COFP[0][1],t,tHa,0.9,CH);flyChip('H',B[0],B[1]+70,COFP[0][0]+40,COFP[0][1],t,tHb,0.9,CH);
 flyChip('H₂O',COFP[1][0],COFP[1][1],(A[0]+B[0])/2,(A[1]+B[1])/2+40,t,tW,0.9,CW);
 const O3=mp('hydroxyacylcoa',7,OX,OY,S);flyChip('H',O3[0]+40,O3[1],COFP[2][0],COFP[2][1],t,tH3,0.9,CH);flyChip('H',B[0]+10,B[1]-40,COFP[2][0]+40,COFP[2][1],t,tH3+0.15,0.9,CH);
 flyChip('CoA-SH',COFP[3][0],COFP[3][1],(A[0]+B[0])/2,(A[1]+B[1])/2-90,t,tCo,1.0,CC);
 const lbl=t<tDB?'Acyl-CoA':t<tAdd?'Doppelbindung zwischen α und β':t<tK?'OH-Gruppe am β-C':t<tSp+0.4?'Ketogruppe am β-C':'Acyl-CoA, um 2 C kürzer';
 txt(lbl,W/2,1110,58,'#475569','center','IB',1);
 g.restore()}
function s3(t,a){if(a<=0.01)return;g.save();g.globalAlpha=a;g.fillStyle='#EEF6FF';g.fillRect(0,0,W,H);
 const ts=stepTimes();let act=-1;for(let i=0;i<4;i++)if(t>ts[i])act=i;
 if(t>wt(9,'Runde')){act=Math.floor((t-wt(9,'Runde'))/0.28)%4}
 const mnA=sm((t-VT[4]+0.2)/0.4)*(1-sm((t-VT[5]+0.1)/0.5));
 structure(t,1-0.75*mnA);cycle(t,1,act,true);
 if(mnA>0){pill('Fettabbau funktioniert …',W/2,1290,'#fff',INK,70,pop(t,wt(4,'Fettabbau')-0.05,0.4),mnA);pill('ohne Hungern, ohne Training',W/2,1580,'#FACC15',INK,96,pop(t,wtn(4,'ohne',0)-0.1,0.45),mnA)}
 const k6=pop(t,wt(9,'zwei')-0.05,0.45);if(k6>0){g.save();g.globalAlpha*=sm((t-VT[9])/0.3);pill('C16 → C14',W/2,1830,INK,'#fff',70,k6,1,0);g.restore()}
 g.restore()}
// ====== S7 palmitate rounds ======
function s7(t,a){if(a<=0.01)return;g.save();g.globalAlpha=a;g.fillStyle='#EEF6FF';g.fillRect(0,0,W,H);
 card(100,950,1960,760,1,56);txt('Palmitinsäure',W/2,1060,64,INK,'center','IB');
 const p=zig(170,1400,15,118,false);const tc=wt(10,'16');
 // numbering
 for(let i=0;i<16;i++){const k=sm((t-tc+0.2-i*0.035)/0.25);if(k>0)txt(''+(16-i),p[i][0],p[i][1]+(i%2?-80:80),40,'#64748B','center','IB',k)}
 // cuts every 2 C: between C(2k) and C(2k+1) from the carboxyl end
 const tr=wt(10,'durchläuft')-0.2;const nCut=Math.min(7,Math.max(0,Math.floor((t-tr)/0.22)+1));
 const segs=[];for(let s=0;s<8;s++){const i0=s*2,i1=s*2+1;segs.push([i0,i1])}
 // draw chain in 8 two-carbon pieces with gaps as cuts appear (cuts from right end)
 for(let s=0;s<8;s++){const from=15-(s*2+1),to=15-s*2;const cut=s<nCut;const off=cut?8:0;const q=[p[from],p[to]].map(v=>[v[0]+(7-s)*0+off*(s),v[1]]);}
 g.save();for(let i=0;i<15;i++){const cutHere=((15-i)%2==1)&&Math.floor((15-i)/2)<nCut&&i!=15;const col=cutHere?'rgba(0,0,0,0)':INK;bond(p[i][0],p[i][1],p[i+1][0],p[i+1][1],16,INK,cutHere?0.15:1)}g.restore();
 for(let c=0;c<nCut;c++){const i=15-(c*2+1);const mxp=(p[i][0]+p[i+1][0])/2,myp=(p[i][1]+p[i+1][1])/2;const k=pop(t,tr+c*0.22,0.3);g.save();g.translate(mxp,myp);g.scale(k,k);g.strokeStyle=RED;g.lineWidth=10;g.setLineDash([18,12]);g.beginPath();g.moveTo(0,-110);g.lineTo(0,110);g.stroke();g.restore()}
 // round counter
 if(t>tr){txt('Runde',W/2-140,1620,64,'#475569','right','IB');txt(''+Math.max(1,nCut),W/2-100,1610,130,PUR,'left','AN')}
 txt('/ 7',W/2+20,1620,64,'#475569','left','IB',t>tr?1:0);
 // acetyl-CoA tokens
 const tA=wt(10,'acht')-0.1;for(let i=0;i<8;i++){const k=pop(t,tA+i*0.09,0.35);if(k<=0)continue;const x=330+(i%4)*500,y=2120+Math.floor(i/4)*330;g.save();g.translate(x,y);g.scale(k,k);molImg('acetylcoa',-(105.3+1.4*60)*1.9,-(101.7+20)*1.9,1.9,1);g.restore()}
 txt('8 × Acetyl-CoA',W/2,2900,80,COA,'center','IB',sm((t-tA-0.6)/0.4));
 const kz=sm((t-wt(10,'Citratzyklus')+0.2)/0.5);if(kz>0){arrow(W/2,2990,W/2,3180,'#64748B',18,kz);g.save();g.globalAlpha*=kz;g.strokeStyle=PUR;g.lineWidth=22;g.beginPath();g.arc(W/2,3420,150,0,Math.PI*1.7);g.stroke();g.restore();pill('Citratzyklus',W/2+420,3420,'#fff',PUR,62,kz,1,0)}
 g.restore()}
// ====== S8 ATP balance ======
function s8(t,a){if(a<=0.01)return;g.save();g.globalAlpha=a;g.fillStyle='#F4F6FB';g.fillRect(0,0,W,H);
 card(140,920,1880,1380,1,56);txt('ATP-Bilanz Palmitinsäure',W/2,1030,62,INK,'center','IB');
 const rows=[['8 Acetyl-CoA','× 10','80',COA],['7 NADH','× 2,5','17,5',NADC],['7 FADH₂','× 1,5','10,5',FADC],['Aktivierung','','− 2',ATPC]];
 rows.forEach((r,i)=>{const k=sm((t-VT[11]+0.1-i*0.17)/0.3);const y=1200+i*150;txt(r[0],300,y,66,r[3],'left','IB',k);txt(r[1],1250,y,62,'#64748B','right','IB',k);txt(r[2],1800,y,70,INK,'right','AN',k)});
 g.save();g.globalAlpha*=sm((t-VT[11]+0.2)/0.3);g.fillStyle=INK;g.fillRect(300,1800,1500,10);g.restore();
 const kt=sm((t-wt(11,'106')+0.15)/0.8);const n=Math.round(106*kt);if(t>wt(11,'106')-0.2){txt(n+'',1380,2030,260,ATPC,'right','AN');txt('ATP',1420,2050,130,ATPC,'left','AN')}
 // comparison bars
 const kb=sm((t-wt(11,'dreimal')+0.4)/0.9);if(kb>0){g.save();g.globalAlpha*=sm((t-wt(11,'mehr')+0.2)/0.4);const b0=3400,Hm=900;
  for(const [x,v,lbl,col] of [[700,32,'Glucose',GREY],[1460,106,'Palmitat','#F59E0B']]){const h=Hm*v/106*kb;g.fillStyle=col;g.fillRect(x-170,b0-h,340,h);g.lineWidth=8;g.strokeStyle=INK;g.strokeRect(x-170,b0-h,340,h);txt(Math.round(v*kb)+'',x,b0-h-90,130,INK,'center','AN');txt(lbl,x,b0+80,64,INK,'center','IB')}
  g.restore();pill('> 3×',1050,2680,'#FACC15',INK,110,pop(t,wt(11,'dreimal')+0.3),1,-0.06)}
 g.restore()}
// follow sticker
function follow(t){const t0=VT[3]+0.2,t1=VT[3]+3.6;const k=pop(t,t0,0.45)*(1-sm((t-t1)/0.35));if(k<=0.01)return;
 g.save();g.globalAlpha=Math.min(1,k);g.translate(W/2,860+(1-Math.min(1,k))*40);g.rotate(-0.02);g.font='60px IB';const tx='Folge BioFlow für mehr';const tw=g.measureText(tx).width;const L=104,w=L+tw+110,h=150;
 g.fillStyle=INK;g.fillRect(-w/2+12,-h/2+12,w,h);g.fillStyle='#fff';g.fillRect(-w/2,-h/2,w,h);g.lineWidth=7;g.strokeStyle=INK;g.strokeRect(-w/2,-h/2,w,h);
 g.save();rr(-w/2+24,-L/2,L,L,24);g.clip();g.drawImage(IM.logo,-w/2+24,-L/2,L,L);g.restore();g.fillStyle=INK;g.textAlign='left';g.textBaseline='middle';g.fillText(tx,-w/2+24+L+32,4);g.restore()}
function draw(t){g.globalAlpha=1;g.setLineDash([]);g.fillStyle=BG;g.fillRect(0,0,W,H);
 const a0=1-sm((t-t1)/0.6),a1=xf(t,t1,t2),a2=xf(t,t2,t3),a3=xf(t,t3,t7),a7=xf(t,t7,t8),a8=sm((t-t8)/0.6);
 if(a0>0)s0(t,1);if(a1>0)s1(t,a1);if(a2>0)s2(t,a2);if(a3>0)s3(t,a3);if(a7>0)s7(t,a7);if(a8>0)s8(t,a8);
 // loop back into the photo
 }
return draw;

  }

  /* Kapitel (Zeitleiste und Texte über dem Bild) */
  var VT = TIM.VT, END = VT[11] + TIM.words['11'].dur + 1.2;
  var CH = [
    [0, 'Warum liefert Fett mehr Energie?', 'Why does fat provide more energy?', 'Fett liefert pro Gramm etwa 9 kcal, Zucker nur etwa 4. Der Grund liegt in der <b>β-Oxidation</b>.', 'Fat provides about 9 kcal per gram, sugar only about 4. The reason lies in <b>β-oxidation</b>.'],
    [1, 'Aktivierung im Zytoplasma', 'Activation in the cytoplasm', 'Die <b>Acyl-CoA-Synthetase</b> hängt Coenzym A an die Fettsäure: Acyl-CoA. ATP → AMP + PPᵢ kostet <b>zwei energiereiche Bindungen</b>.', '<b>Acyl-CoA synthetase</b> attaches coenzyme A to the fatty acid: acyl-CoA. ATP → AMP + PPᵢ costs <b>two high-energy bonds</b>.'],
    [2, 'Carnitin-Shuttle', 'Carnitine shuttle', 'CPT I tauscht CoA gegen <b>Carnitin</b>, die Translokase bringt den Acylrest durch die innere Membran, CPT II hängt wieder CoA an.', 'CPT I swaps CoA for <b>carnitine</b>, the translocase carries the acyl group across the inner membrane, CPT II attaches CoA again.'],
    [3, 'Vier Schritte pro Runde', 'Four steps per round', 'Merkspruch für die Reihenfolge: Fettabbau funktioniert <b>o</b>hne <b>H</b>ungern, <b>o</b>hne <b>T</b>raining: Oxidation, Hydratisierung, Oxidation, Thiolyse.', 'The order: <b>O</b>xidation, <b>H</b>ydration, <b>O</b>xidation, <b>T</b>hiolysis.'],
    [5, '1 Oxidation: FADH₂', '1 Oxidation: FADH₂', 'Die <b>Acyl-CoA-Dehydrogenase</b> nimmt je ein H vom α- und β-C auf FAD: <b>FADH₂</b> und eine Doppelbindung entstehen.', '<b>Acyl-CoA dehydrogenase</b> moves one H each from the α- and β-C to FAD: <b>FADH₂</b> and a double bond are formed.'],
    [6, '2 Hydratisierung', '2 Hydration', 'Die <b>Enoyl-CoA-Hydratase</b> lagert <b>Wasser</b> an die Doppelbindung an. Das β-C trägt jetzt eine OH-Gruppe.', '<b>Enoyl-CoA hydratase</b> adds <b>water</b> to the double bond. The β-C now carries an OH group.'],
    [7, '3 Oxidation: NADH', '3 Oxidation: NADH', 'Die <b>3-Hydroxyacyl-CoA-Dehydrogenase</b> gibt zwei H an NAD⁺: <b>NADH</b> und eine Ketogruppe am β-C.', '<b>3-Hydroxyacyl-CoA dehydrogenase</b> passes two H to NAD⁺: <b>NADH</b> and a keto group on the β-C.'],
    [8, '4 Thiolyse', '4 Thiolysis', 'Die <b>Thiolase</b> spaltet mit einem neuen CoA-SH zwischen α- und β-C: <b>Acetyl-CoA</b> wird frei.', '<b>Thiolase</b> cleaves between the α- and β-C with a new CoA-SH: <b>acetyl-CoA</b> is released.'],
    [9, 'Die nächste Runde', 'The next round', 'Das Acyl-CoA ist jetzt <b>zwei C kürzer</b> und durchläuft die vier Schritte erneut.', 'The acyl-CoA is now <b>two C shorter</b> and goes through the four steps again.'],
    [10, 'Palmitinsäure: 7 Runden', 'Palmitic acid: 7 rounds', 'C₁₆ durchläuft <b>7 Runden</b> und liefert <b>8 Acetyl-CoA</b> für den Citratzyklus.', 'C₁₆ goes through <b>7 rounds</b> and yields <b>8 acetyl-CoA</b> for the citric acid cycle.'],
    [11, 'ATP-Bilanz', 'ATP balance', '80 + 17,5 + 10,5 − 2 = <b>106 ATP</b>, mehr als dreimal so viel wie aus Glucose (32 ATP).', '80 + 17.5 + 10.5 − 2 = <b>106 ATP</b>, more than three times as much as from glucose (32 ATP).']
  ];
  function chStart(i) { return i === 0 ? 0 : VT[CH[i][0]] - 0.35; }
  function chAt(t) { var i = 0; while (i < CH.length - 1 && t >= chStart(i + 1)) i++; return i; }

  var SKEY = 'biomotion-sound-v1';
  function soundOn() { try { return localStorage.getItem(SKEY) !== '0'; } catch (e) { return true; } }
  var NS = 'http://www.w3.org/2000/svg';
  var assets = null;
  function load() {
    if (assets) return assets;
    var IM = {};
    function li(n, s) { return new Promise(function (r) { var i = new Image(); i.onload = function () { IM[n] = i; r(); }; i.onerror = function () { r(); }; i.src = s; }); }
    var ps = Object.keys(MOLS).map(function (k) { return li('m_' + k, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(MOLS[k].svg)); });
    ps.push(li('photo', 'img/bo-photo.webp'));
    [['AN', 'fonts/bo-anton.woff2'], ['IB', 'fonts/bo-inter-xb.woff2'], ['IS', 'fonts/bo-inter-sb.woff2']].forEach(function (f) {
      if (!window.FontFace) return;
      var ff = new FontFace(f[0], 'url(' + f[1] + ')');
      ps.push(ff.load().then(function (x) { document.fonts.add(x); }).catch(function () {}));
    });
    assets = Promise.all(ps).then(function () { return IM; });
    return assets;
  }

  PA.mountBo = function (box) {
    var de = lang() === 'de';
    box.innerHTML = '<div class="pa sa bo">' +
      '<div class="pa-cap" aria-live="polite"><span class="pa-n" id="pa-n">1</span><div><p class="pa-t" id="pa-t"></p><p class="pa-d" id="pa-d"></p></div></div>' +
      '<div class="pa-stage"><svg viewBox="0 0 360 640" xmlns="' + NS + '" role="img" aria-label="' + Tr('Animation der β-Oxidation') + '"></svg><canvas class="bo-cv" aria-hidden="true"></canvas></div>' +
      '<div class="pa-steps sm" id="pa-steps" role="group">' + CH.map(function (c, i) { return '<button type="button" data-s="' + i + '">' + (i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="pa-ctl"><button type="button" class="tbtn" id="pa-prev" aria-label="‹">‹</button><button type="button" class="tbtn pa-play" id="pa-play">' + Tr('Weiter') + '</button><button type="button" class="tbtn" id="pa-next" aria-label="›">›</button></div></div>';
    var $ = function (id) { return box.querySelector('#' + id); };
    var stage = box.querySelector('.pa-stage'), cv = box.querySelector('.bo-cv'), g = cv.getContext('2d');
    var draw = null, t = 0, playing = false, last = 0, raf = 0, ci = -1;
    var au = de ? new Audio('audio/bo-de.mp3') : null; if (au) au.preload = 'auto';
    box._vo = au ? { d: [END], on: soundOn, play: function () {}, left: function () { return 0; }, ago: function () { return 0; }, stop: function () { try { au.pause(); } catch (e) {} } } : null;

    function cap() {
      var i = chAt(t); if (i === ci) return; ci = i;
      $('pa-n').textContent = i + 1; $('pa-t').textContent = CH[i][de ? 1 : 2]; $('pa-d').innerHTML = CH[i][de ? 3 : 4];
      [].forEach.call(box.querySelectorAll('#pa-steps [data-s]'), function (b, k) { b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    }
    function size() {
      var r = stage.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      var w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    }
    function render() {
      cap(); if (!draw) return; size();
      var k = Math.min(cv.width / 2160, cv.height / 3840);
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#F4F6FB'; g.fillRect(0, 0, cv.width, cv.height);
      g.setTransform(k, 0, 0, k, (cv.width - 2160 * k) / 2, (cv.height - 3840 * k) / 2); g._sb(k);
      try { draw(Math.min(t, END)); } catch (e) { }
    }
    function audioSync(force) {
      if (!au) return;
      var want = playing && soundOn();
      if (!want) { if (!au.paused) au.pause(); return; }
      if (force || au.paused || Math.abs(au.currentTime - t) > 0.25) { try { au.currentTime = t; } catch (e) {} }
      if (au.paused) { var p = au.play(); if (p && p.catch) p.catch(function () {}); }
    }
    function frame(now) {
      if (!box.isConnected) { if (au) au.pause(); return; }
      if (playing) {
        if (au && soundOn() && !au.paused && au.readyState >= 2) t = au.currentTime;
        else t += Math.min(0.1, (now - last) / 1000);
        last = now;
        if (t >= END) { t = END; setPlay(false); }
        else audioSync(false);
        render();
      }
      raf = requestAnimationFrame(frame);
    }
    function setPlay(p) {
      if (p && t >= END - 0.05) t = 0;
      playing = p; last = performance.now(); $('pa-play').textContent = p ? Tr('Pause') : Tr('Weiter');
      audioSync(true); if (!p && au) au.pause(); render();
    }
    function seek(sec) { t = Math.max(0, Math.min(END, sec)); last = performance.now(); if (playing) audioSync(true); render(); }
    box._tl = {
      total: function () { return END; },
      pos: function () { return t; },
      ch: function () { return CH.slice(1).map(function (c, i) { return chStart(i + 1); }); },
      seek: function (sec) { seek(sec); }
    };
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.id === 'pa-play') setPlay(!playing);
      else if (b.id === 'pa-next') seek(chStart(Math.min(CH.length - 1, chAt(t) + 1)));
      else if (b.id === 'pa-prev') { var i = chAt(t); seek(chStart(t - chStart(i) > 1.5 ? i : Math.max(0, i - 1))); }
      else if (b.hasAttribute('data-s')) seek(chStart(+b.getAttribute('data-s')));
    });
    box._onFull = function () { setTimeout(render, 30); };
    if (window.ResizeObserver) new ResizeObserver(function () { render(); }).observe(stage);
    cap();
    load().then(function (IM) { draw = makeScene(g, null, IM); render(); });
    raf = requestAnimationFrame(frame);
  };
})();
