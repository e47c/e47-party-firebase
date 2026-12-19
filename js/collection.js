// One shared vector library per document. All artwork and IDs are local constants.
import { SKIN_TIERS, tierInfo } from "./vault/shop.js?v=19";

const svgNS = "http://www.w3.org/2000/svg";
const range = (n, fn) => Array.from({ length: n }, (_,i) => fn(i)).join("");
const circle = (cx,cy,r,fill,extra="") => '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" '+extra+'/>';
const path = (d, fill, extra="") => '<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
const group = (transform, body) => '<g transform="'+transform+'">'+body+'</g>';
const mirror = body => body + group("translate(120 0) scale(-1 1)",body);
const radial = (n,body) => range(n,i=>group("rotate("+360*i/n+" 60 60)",body));
const gleam = (x,y,s) => group("translate("+x+" "+y+") scale("+s+")",path("M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9","white"));
const tones = {
    fxbronze: ["#401d22","#b45a30","#ffb66e","#ffefd0"],
    fxsilver: ["#1d2c4c","#607f9d","#bed6e9","#ffffff"],
    fxgold: ["#6a2907","#d68a04","#ffd746","#fffbc0"],
    fxdiamond: ["#112276","#288ced","#6ae9ff","#fff"],
    fxprismatic: ["#521697","#fe65c8","#77fffc","#fff"],
    fxemerald: ["#01372d","#04845e","#35ec90","#e9ffba"],
    fxwater: ["#0b1b79","#006eec","#34dffa","#ebffff"],
    fxflame: ["#69091d","#f2320e","#ff9614","#fff665"]
};
const metal = id => "url(#metal-"+id+")";
function gradient(id) {
    const [dark,mid,light,hi] = tones[id];
    const colors = id === "fxprismatic" ? ["#ff476e","#ffce70","#87ff8a","#43fff7","#9187ff","#ee64ff","#fff5b9"] :
        [mid,hi,light,mid,dark,light,hi,mid];
    return '<linearGradient id="metal-'+id+'" x2=".4" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join("")+'</linearGradient>';
}
function frame(id) {
    const [d,m,l,h]=tones[id], gold=metal(id);
    const ring=(r,w,color,extra="")=>circle(60,60,r,"none",'stroke="'+color+'" stroke-width="'+w+'" '+extra);
    const base=ring(51,12,d)+ring(51,9,gold)+ring(46,1.5,h)+ring(55,1,l);
    const jewel=path("M60 0L70 10 60 19 50 10Z",d)+path("M60 2L68 10 60 17 52 10Z",l)+path("M60 2L60 10 52 10Z",h)+path("M60 10H68L60 17Z",m);
    switch(id) {
        case "fxbronze":
            return radial(16,path("M54 1H66L69 10H51Z",gold))+base+ring(51,3,d)+radial(12,circle(60,9,4,d)+circle(60,9,3,gold)+circle(59,8,1,h));
        case "fxsilver":
            return base+mirror(path("M29 104Q-3 90 -5 38L10 53 -1 21 19 43Q8 75 36 97Z",gold)+
                path("M4 40L15 56 6 53 19 74 8 66Q11 83 33 100L22 85 29 89Q10 65 17 48Z",h))+jewel+group("rotate(180 60 60)",jewel);
        case "fxgold":
            return base+mirror(range(6,i=>group("rotate("+(-25*i)+" 60 60)",path("M9 63Q-5 56 3 43Q14 49 9 63",gold))))+
                path("M35 14L31 -3 50 6 60 -10 70 6 89 -3 85 14Q60 7 35 14",gold,'stroke="#652502" stroke-width="2"')+
                path("M60 -5L66 3 60 10 54 3Z","#eb2144")+gleam(61,0,.55)+group("rotate(180 60 60)",jewel);
        case "fxdiamond":
            return base+radial(8,path("M44 8L60 -4 76 8 70 15H50Z",gold)+path("M44 8H76L60 14Z",m)+path("M60 -4L51 8H65Z",h)+path("M60 -4L76 8H65Z",l))+jewel;
        case "fxprismatic":
            return base+ring(59,1.5,gold)+radial(6,gleam(60,2,1.1)+circle(90,11,2.5,h))+
                '<ellipse cx="60" cy="60" rx="72" ry="24" transform="rotate(-32 60 60)" stroke="'+gold+'" fill="none" stroke-width="3"/>';
        case "fxemerald":
            return base+mirror(range(7,i=>group("rotate("+(-21*i-22)+" 60 60)",
                path("M60 9Q48 -6 36 4Q43 21 60 9",gold,'stroke="#003928" stroke-width="1.5"')+path("M60 9L37 4Q47 15 60 9",m))))+
                jewel+group("rotate(180 60 60)",jewel);
        case "fxwater":
            return base+radial(4,path("M16 34Q31 0 65 5Q79 9 74 17Q76 -3 51 -2Q59 2 56 5Q26 1 16 34",l)+
                path("M16 34Q28 3 56 5Q61 2 51 -2Q70 -3 73 6Q53 0 58 10Q37 5 16 34",h)+
                circle(28,12,3.2,h)+circle(19,18,2,l)+circle(34,3,1.6,h));
        case "fxflame":
            return radial(9,path("M39 19Q50 10 44 -4Q54 8 53 0L62 -12Q58 1 73 8L79 -1Q83 10 80 20Z",m)+
                path("M42 19L49 8 55 12 60 -3Q62 6 76 12L79 7 77 18Z",l))+base+ring(47,3,h);
    }
}

function scene(id) {
    const [d,m,l,h]=tones[id],shine=metal(id);
    const stars=range(18,i=>gleam((i*71)%210,(i*37)%120,.24+(i%4)*.14));
    const horizon=path("M0 120V85L40 52 74 80 140 16 200 85V120Z",m)+path("M140 16L194 79 154 52 156 66 130 41 110 56Z",l)+path("M0 120V67L49 97 102 61 140 89 180 60 200 78V120Z",d);
    const ray=range(18,i=>group("rotate("+i*20+" 151 38)",path("M151 38l-12 -205 45 0Z",l,'opacity=".35"')));
    const waves=range(6,i=>group("translate("+(-10+(i%2)*16)+" "+(i*11)+")",path("M-10 58Q20 35 70 65T160 53Q185 25 212 45V120H-10Z", [m,l,d][i%3],'stroke="'+h+'" stroke-width="1"')));
    const trees=range(20,i=>group("translate("+(i*13-17)+" "+(i*31%45+19)+")",path("M0 0L-12 28H-6L-19 49H-10L-25 70H25L10 49H19L6 28H12Z", i%2?d:m)));
    const gear=(x,y,k)=>group("translate("+x+" "+y+") scale("+k+") translate(-60 -60)",radial(14,path("M54 0H66L68 18H52Z",m))+circle(60,60,49,shine)+circle(60,60,39,d)+radial(6,path("M56 20H64V64H56Z",m))+circle(60,60,18,shine)+circle(60,60,11,d));
    switch(id) {
        case "fxbronze": return gear(39,114,.95)+gear(184,35,.8)+gear(120,107,.63)+path("M0 18H84L117 51H200M0 25H81L114 58H200","none",'stroke="'+l+'" opacity=".5"');
        case "fxsilver": return stars+circle(150,33,25,h)+circle(140,23,23,d)+horizon;
        case "fxgold": return ray+circle(151,38,29,shine)+range(5,i=>path("M0 "+(i*9)+"L93 "+(105+i*8)+" 200 "+(5+i*9),"none",'stroke="'+l+'" stroke-width="2"'))+stars;
        case "fxdiamond": return range(9,i=>group("translate("+(i*24-10)+" "+(15+i*23%54)+")",path("M-35 120L0 0 30 101Z",shine)+path("M0 0L10 54 -26 95Z",l)+path("M0 0L27 92 13 74Z",m)))+stars;
        case "fxprismatic": return range(9,i=>path("M-12 "+(i*11+33)+"Q82 "+(i*17-108)+" 119 "+(i*5+37)+"T231 "+(i*9-21),"none",'stroke="'+shine+'" stroke-width="8" opacity=".83"'))+stars;
        case "fxemerald": return circle(150,35,25,shine)+trees+path("M0 120V97Q70 67 104 98T200 90V120Z",d)+stars;
        case "fxwater": return circle(159,38,25,l)+waves+range(12,i=>circle(i*67%200,i*49%100,2+i%6,"none",'stroke="white" opacity=".65"'));
        case "fxflame": return range(11,i=>group("translate("+(i*22-14)+" "+(i*23%39-5)+")",
            path("M-29 140Q-34 89 -7 66Q9 50 -3 10Q33 29 15 62L32 42Q47 87 27 137",m)+
            path("M-16 126Q-32 99 7 61Q4 82 12 80L22 68Q11 91 26 122",l)+path("M-5 120Q-12 110 5 86L11 103 17 92 15 120",h)));
    }
}

function art(id, type, className) {
    if (!document.getElementById("collection-art")) {
        const lib = document.createElementNS(svgNS, "svg");
        lib.id = "collection-art";
        lib.setAttribute("width","0"); lib.setAttribute("height","0"); lib.setAttribute("aria-hidden","true");
        lib.style.position = "absolute";
        lib.innerHTML = "<defs>" + SKIN_TIERS.map(({id}) => gradient(id) +
            '<g id="ring-'+id+'">'+frame(id)+'</g><g id="scene-'+id+'">'+scene(id)+'</g>').join("") + "</defs>";
        document.body.appendChild(lib);
    }
    const svg = document.createElementNS(svgNS,"svg");
    svg.setAttribute("viewBox", type === "ring" ? "0 0 120 120" : "0 0 200 120");
    svg.setAttribute("preserveAspectRatio",type === "ring" ? "xMidYMid meet" : "xMidYMid slice");
    svg.setAttribute("class",className);
    svg.setAttribute("aria-hidden","true");
    const use = document.createElementNS(svgNS,"use");
    use.setAttribute("href","#"+type+"-"+id);
    svg.appendChild(use);
    return svg;
}
export function addFrame(el, sf, bg) {
    if (tierInfo(sf)) {
        el.classList.add("collection-frame",sf);
        el.append(art(sf,"ring","collection-ring"));
        const star=document.createElement("i"); star.className="collection-spark";
        el.append(star);
    }
    if (tierInfo(bg)) {
        el.classList.add("has-scene");
        el.append(art(bg,"scene","collection-disc "+bg));
    }
}
export function addScene(el, bg) {
    el.classList.add(bg);
    el.dataset.bg = bg;
    const layer=document.createElement("i");
    layer.className="sbg-fx collection-scene";
    layer.setAttribute("aria-hidden","true"); layer.append(art(bg,"scene","collection-landscape"));
    el.append(layer);
}
