// Shared inline artwork from the original technical intro. Keep the mark and its
// dimensions together so both entry points work from disk as well as over HTTP.
(() => {
  const host = document.getElementById('journey');
  if (!host || !window.HL || !window.createAccessV08) return;
  const en = new URLSearchParams(location.search).get('lang') === 'en';
  host.innerHTML = `
    <span id="puerta-n" aria-hidden="true"></span>
    <span id="alzado-v08" aria-hidden="true"></span>
    <span id="puerta-pasillo" aria-hidden="true"></span>
    <div id="stage">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-150 -226 1022 638" width="1533" height="957" role="img" aria-label="${en ? 'NA Arquitectos — geometric construction drawing' : 'NA Arquitectos — plano de construcción geométrica'}" aria-describedby="desc">
<desc id="desc">Logotipo reconstruido a partir de una retícula exacta con cotas en unidades de dibujo no físicas.</desc>
<defs></defs>
<style>
.ext,.dim,.tick,.guide,.axis,.detail{fill:none;stroke-linecap:butt;stroke-linejoin:miter}
.ext{stroke:#8da2b2;stroke-width:.45}.dim{stroke:#536f86;stroke-width:.65}.tick{stroke:#234765;stroke-width:1.15}
.guide{stroke:#bdcbd5;stroke-width:.4}.axis{stroke:#718da2;stroke-width:.55;stroke-dasharray:16 4 2 4}.detail{stroke:#92a8b8;stroke-width:.45;stroke-dasharray:4 3}
.outline{stroke:#234765;stroke-width:1.55;stroke-linejoin:miter}.dimtext,.note,.meta,.heading,.subhead{font-family:Arial,Helvetica,sans-serif;fill:#34566f;font-weight:400;font-variant-numeric:tabular-nums}.dimtext{font-size:11px;letter-spacing:.025em;paint-order:stroke;stroke:#fff;stroke-width:2px;stroke-linejoin:round}.note{font-size:10px;paint-order:stroke;stroke:#fff;stroke-width:2px}.meta{font-size:10px;letter-spacing:1.1px}.heading{font-size:17px;letter-spacing:3px;fill:#234765}.subhead{font-size:10px;letter-spacing:1.4px}
</style>
<rect id="fondo" x="-150" y="-226" width="1022" height="638" fill="#fff"/>

<g id="lineas-auxiliares">
<line class="guide" x1="-55" y1="0" x2="765" y2="0"/>
<line class="guide" x1="-55" y1="44" x2="765" y2="44"/>
<line class="guide" x1="-55" y1="86" x2="765" y2="86"/>
<line class="guide" x1="-55" y1="122" x2="765" y2="122"/>
<line class="guide" x1="-55" y1="194" x2="765" y2="194"/>
<line class="guide" x1="-55" y1="236" x2="765" y2="236"/>
<line class="guide" x1="0" y1="-13" x2="0" y2="256"/>
<line class="guide" x1="42" y1="-13" x2="42" y2="256"/>
<line class="guide" x1="298" y1="-13" x2="298" y2="256"/>
<line class="guide" x1="340" y1="-13" x2="340" y2="256"/>
<line class="guide" x1="382" y1="-13" x2="382" y2="256"/>
<line class="guide" x1="424" y1="-13" x2="424" y2="256"/>
<line class="guide" x1="680" y1="-13" x2="680" y2="256"/>
<line class="guide" x1="722" y1="-13" x2="722" y2="256"/>
<line class="axis" x1="170" y1="-25" x2="170" y2="258"/>
<line class="axis" x1="361" y1="-25" x2="361" y2="258"/>
<line class="axis" x1="552" y1="-25" x2="552" y2="258"/>
<line class="axis" x1="-108" y1="118" x2="829" y2="118"/>
<line class="axis" x1="452" y1="-55" x2="452" y2="84"/>
<line class="axis" x1="375" y1="38" x2="523" y2="38"/>
<line class="detail" x1="-22" y1="36" x2="29" y2="-15"/>
<line class="detail" x1="362" y1="36" x2="311" y2="-15"/>
<line class="detail" x1="744" y1="36" x2="693" y2="-15"/>
<line class="detail" x1="360" y1="122" x2="411" y2="71"/>
<line class="detail" x1="360" y1="200" x2="411" y2="251"/>
<circle cx="0" cy="0" r="3" class="guide"/>
<circle cx="340" cy="0" r="3" class="guide"/>
<circle cx="382" cy="86" r="3" class="guide"/>
<circle cx="722" cy="0" r="3" class="guide"/>
<circle cx="0" cy="236" r="3" class="guide"/>
<circle cx="340" cy="236" r="3" class="guide"/>
<circle cx="382" cy="236" r="3" class="guide"/>
<circle cx="722" cy="236" r="3" class="guide"/>
<circle cx="452" cy="38" r="3" class="guide"/>
</g><g id="logotipo" fill="none" fill-rule="evenodd">
<path id="letra-n" class="outline" d="M 0 14 L 14 0 H 326 L 340 14 V 236 H 298 V 44 H 42 V 236 H 0 Z"/>
<path id="letra-a" class="outline" d="M 580 0 H 708 L 722 14 V 236 H 396 L 382 222 V 100 L 396 86 H 680 V 44 H 580 Z M 424 122 H 680 V 194 H 424 Z"/>
<path id="signo-mas" class="outline" d="M 431 0 H 473 V 24 H 502 L 508 30 V 46 L 502 52 H 473 V 76 H 431 V 52 H 402 L 396 46 V 30 L 402 24 H 431 Z"/>
</g><g id="cotas">
<line class="ext" x1="0" y1="-4" x2="0" y2="-143"/>
<line class="ext" x1="722" y1="-4" x2="722" y2="-143"/>
<line class="dim" x1="0" y1="-133" x2="722" y2="-133"/>
<line class="tick" x1="-4" y1="-129" x2="4" y2="-137"/>
<line class="tick" x1="718" y1="-129" x2="726" y2="-137"/>
<text class="dimtext" x="361.0" y="-140" text-anchor="middle">722</text>
<line class="ext" x1="0" y1="-4" x2="0" y2="-108"/>
<line class="ext" x1="340" y1="-4" x2="340" y2="-108"/>
<line class="dim" x1="0" y1="-98" x2="340" y2="-98"/>
<line class="tick" x1="-4" y1="-94" x2="4" y2="-102"/>
<line class="tick" x1="336" y1="-94" x2="344" y2="-102"/>
<text class="dimtext" x="170.0" y="-105" text-anchor="middle">340</text>
<line class="ext" x1="340" y1="10" x2="340" y2="-108"/>
<line class="ext" x1="382" y1="96" x2="382" y2="-108"/>
<line class="dim" x1="340" y1="-98" x2="382" y2="-98"/>
<line class="tick" x1="336" y1="-94" x2="344" y2="-102"/>
<line class="tick" x1="378" y1="-94" x2="386" y2="-102"/>
<text class="dimtext" x="361.0" y="-105" text-anchor="middle">42</text>
<line class="ext" x1="382" y1="96" x2="382" y2="-108"/>
<line class="ext" x1="722" y1="10" x2="722" y2="-108"/>
<line class="dim" x1="382" y1="-98" x2="722" y2="-98"/>
<line class="tick" x1="378" y1="-94" x2="386" y2="-102"/>
<line class="tick" x1="718" y1="-94" x2="726" y2="-102"/>
<text class="dimtext" x="552.0" y="-105" text-anchor="middle">340</text>
<line class="ext" x1="396" y1="26" x2="396" y2="-67"/>
<line class="ext" x1="508" y1="26" x2="508" y2="-67"/>
<line class="dim" x1="396" y1="-57" x2="508" y2="-57"/>
<line class="tick" x1="392" y1="-53" x2="400" y2="-61"/>
<line class="tick" x1="504" y1="-53" x2="512" y2="-61"/>
<text class="dimtext" x="452.0" y="-64" text-anchor="middle">112</text>
<line class="ext" x1="431" y1="-4" x2="431" y2="-36"/>
<line class="ext" x1="473" y1="-4" x2="473" y2="-36"/>
<line class="dim" x1="431" y1="-26" x2="473" y2="-26"/>
<line class="tick" x1="427" y1="-22" x2="435" y2="-30"/>
<line class="tick" x1="469" y1="-22" x2="477" y2="-30"/>
<text class="dimtext" x="452.0" y="-33" text-anchor="middle">42</text>
<line class="ext" x1="580" y1="-4" x2="580" y2="-67"/>
<line class="ext" x1="722" y1="10" x2="722" y2="-67"/>
<line class="dim" x1="580" y1="-57" x2="722" y2="-57"/>
<line class="tick" x1="576" y1="-53" x2="584" y2="-61"/>
<line class="tick" x1="718" y1="-53" x2="726" y2="-61"/>
<text class="dimtext" x="651.0" y="-64" text-anchor="middle">142</text>
<line class="ext" x1="508" y1="26" x2="508" y2="-67"/>
<line class="ext" x1="580" y1="-4" x2="580" y2="-67"/>
<line class="dim" x1="508" y1="-57" x2="580" y2="-57"/>
<line class="tick" x1="504" y1="-53" x2="512" y2="-61"/>
<line class="tick" x1="576" y1="-53" x2="584" y2="-61"/>
<text class="dimtext" x="544.0" y="-64" text-anchor="middle">72</text>
<line class="ext" x1="0" y1="240" x2="0" y2="288"/>
<line class="ext" x1="42" y1="240" x2="42" y2="288"/>
<line class="dim" x1="0" y1="278" x2="42" y2="278"/>
<line class="tick" x1="-4" y1="282" x2="4" y2="274"/>
<line class="tick" x1="38" y1="282" x2="46" y2="274"/>
<text class="dimtext" x="21.0" y="271" text-anchor="middle">42</text>
<line class="ext" x1="42" y1="240" x2="42" y2="288"/>
<line class="ext" x1="298" y1="240" x2="298" y2="288"/>
<line class="dim" x1="42" y1="278" x2="298" y2="278"/>
<line class="tick" x1="38" y1="282" x2="46" y2="274"/>
<line class="tick" x1="294" y1="282" x2="302" y2="274"/>
<text class="dimtext" x="170.0" y="271" text-anchor="middle">256</text>
<line class="ext" x1="298" y1="240" x2="298" y2="288"/>
<line class="ext" x1="340" y1="240" x2="340" y2="288"/>
<line class="dim" x1="298" y1="278" x2="340" y2="278"/>
<line class="tick" x1="294" y1="282" x2="302" y2="274"/>
<line class="tick" x1="336" y1="282" x2="344" y2="274"/>
<text class="dimtext" x="319.0" y="271" text-anchor="middle">42</text>
<line class="ext" x1="382" y1="240" x2="382" y2="288"/>
<line class="ext" x1="424" y1="240" x2="424" y2="288"/>
<line class="dim" x1="382" y1="278" x2="424" y2="278"/>
<line class="tick" x1="378" y1="282" x2="386" y2="274"/>
<line class="tick" x1="420" y1="282" x2="428" y2="274"/>
<text class="dimtext" x="403.0" y="271" text-anchor="middle">42</text>
<line class="ext" x1="424" y1="240" x2="424" y2="288"/>
<line class="ext" x1="680" y1="240" x2="680" y2="288"/>
<line class="dim" x1="424" y1="278" x2="680" y2="278"/>
<line class="tick" x1="420" y1="282" x2="428" y2="274"/>
<line class="tick" x1="676" y1="282" x2="684" y2="274"/>
<text class="dimtext" x="552.0" y="271" text-anchor="middle">256</text>
<line class="ext" x1="680" y1="240" x2="680" y2="288"/>
<line class="ext" x1="722" y1="240" x2="722" y2="288"/>
<line class="dim" x1="680" y1="278" x2="722" y2="278"/>
<line class="tick" x1="676" y1="282" x2="684" y2="274"/>
<line class="tick" x1="718" y1="282" x2="726" y2="274"/>
<text class="dimtext" x="701.0" y="271" text-anchor="middle">42</text>
<line class="ext" x1="0" y1="240" x2="0" y2="323"/>
<line class="ext" x1="340" y1="240" x2="340" y2="323"/>
<line class="dim" x1="0" y1="313" x2="340" y2="313"/>
<line class="tick" x1="-4" y1="317" x2="4" y2="309"/>
<line class="tick" x1="336" y1="317" x2="344" y2="309"/>
<text class="dimtext" x="170.0" y="306" text-anchor="middle">340</text>
<line class="ext" x1="382" y1="240" x2="382" y2="323"/>
<line class="ext" x1="722" y1="240" x2="722" y2="323"/>
<line class="dim" x1="382" y1="313" x2="722" y2="313"/>
<line class="tick" x1="378" y1="317" x2="386" y2="309"/>
<line class="tick" x1="718" y1="317" x2="726" y2="309"/>
<text class="dimtext" x="552.0" y="306" text-anchor="middle">340</text>
<line class="ext" x1="-4" y1="0" x2="-113" y2="0"/>
<line class="ext" x1="-4" y1="236" x2="-113" y2="236"/>
<line class="dim" x1="-103" y1="0" x2="-103" y2="236"/>
<line class="tick" x1="-107" y1="4" x2="-99" y2="-4"/>
<line class="tick" x1="-107" y1="240" x2="-99" y2="232"/>
<text class="dimtext" x="-110" y="118.0" text-anchor="middle" transform="rotate(-90 -110 118.0)">236</text>
<line class="ext" x1="-4" y1="0" x2="-68" y2="0"/>
<line class="ext" x1="38" y1="44" x2="-68" y2="44"/>
<line class="dim" x1="-58" y1="0" x2="-58" y2="44"/>
<line class="tick" x1="-62" y1="4" x2="-54" y2="-4"/>
<line class="tick" x1="-62" y1="48" x2="-54" y2="40"/>
<text class="dimtext" x="-65" y="22.0" text-anchor="middle" transform="rotate(-90 -65 22.0)">44</text>
<line class="ext" x1="38" y1="44" x2="-68" y2="44"/>
<line class="ext" x1="-4" y1="236" x2="-68" y2="236"/>
<line class="dim" x1="-58" y1="44" x2="-58" y2="236"/>
<line class="tick" x1="-62" y1="48" x2="-54" y2="40"/>
<line class="tick" x1="-62" y1="240" x2="-54" y2="232"/>
<text class="dimtext" x="-65" y="140.0" text-anchor="middle" transform="rotate(-90 -65 140.0)">192</text>
<line class="ext" x1="726" y1="0" x2="783" y2="0"/>
<line class="ext" x1="684" y1="44" x2="783" y2="44"/>
<line class="dim" x1="773" y1="0" x2="773" y2="44"/>
<line class="tick" x1="769" y1="4" x2="777" y2="-4"/>
<line class="tick" x1="769" y1="48" x2="777" y2="40"/>
<text class="dimtext" x="766" y="22.0" text-anchor="middle" transform="rotate(-90 766 22.0)">44</text>
<line class="ext" x1="684" y1="44" x2="783" y2="44"/>
<line class="ext" x1="684" y1="86" x2="783" y2="86"/>
<line class="dim" x1="773" y1="44" x2="773" y2="86"/>
<line class="tick" x1="769" y1="48" x2="777" y2="40"/>
<line class="tick" x1="769" y1="90" x2="777" y2="82"/>
<text class="dimtext" x="766" y="65.0" text-anchor="middle" transform="rotate(-90 766 65.0)">42</text>
<line class="ext" x1="684" y1="86" x2="783" y2="86"/>
<line class="ext" x1="684" y1="122" x2="783" y2="122"/>
<line class="dim" x1="773" y1="86" x2="773" y2="122"/>
<line class="tick" x1="769" y1="90" x2="777" y2="82"/>
<line class="tick" x1="769" y1="126" x2="777" y2="118"/>
<text class="dimtext" x="766" y="104.0" text-anchor="middle" transform="rotate(-90 766 104.0)">36</text>
<line class="ext" x1="684" y1="122" x2="783" y2="122"/>
<line class="ext" x1="684" y1="194" x2="783" y2="194"/>
<line class="dim" x1="773" y1="122" x2="773" y2="194"/>
<line class="tick" x1="769" y1="126" x2="777" y2="118"/>
<line class="tick" x1="769" y1="198" x2="777" y2="190"/>
<text class="dimtext" x="766" y="158.0" text-anchor="middle" transform="rotate(-90 766 158.0)">72</text>
<line class="ext" x1="684" y1="194" x2="783" y2="194"/>
<line class="ext" x1="726" y1="236" x2="783" y2="236"/>
<line class="dim" x1="773" y1="194" x2="773" y2="236"/>
<line class="tick" x1="769" y1="198" x2="777" y2="190"/>
<line class="tick" x1="769" y1="240" x2="777" y2="232"/>
<text class="dimtext" x="766" y="215.0" text-anchor="middle" transform="rotate(-90 766 215.0)">42</text>
<line class="ext" x1="726" y1="0" x2="829" y2="0"/>
<line class="ext" x1="726" y1="236" x2="829" y2="236"/>
<line class="dim" x1="819" y1="0" x2="819" y2="236"/>
<line class="tick" x1="815" y1="4" x2="823" y2="-4"/>
<line class="tick" x1="815" y1="240" x2="823" y2="232"/>
<text class="dimtext" x="812" y="118.0" text-anchor="middle" transform="rotate(-90 812 118.0)">236</text>
<line class="ext" x1="427" y1="0" x2="357" y2="0"/>
<line class="ext" x1="427" y1="24" x2="357" y2="24"/>
<line class="dim" x1="367" y1="0" x2="367" y2="24"/>
<line class="tick" x1="363" y1="4" x2="371" y2="-4"/>
<line class="tick" x1="363" y1="28" x2="371" y2="20"/>
<text class="dimtext" x="360" y="12.0" text-anchor="middle" transform="rotate(-90 360 12.0)">24</text>
<line class="ext" x1="392" y1="24" x2="357" y2="24"/>
<line class="ext" x1="392" y1="52" x2="357" y2="52"/>
<line class="dim" x1="367" y1="24" x2="367" y2="52"/>
<line class="tick" x1="363" y1="28" x2="371" y2="20"/>
<line class="tick" x1="363" y1="56" x2="371" y2="48"/>
<text class="dimtext" x="360" y="38.0" text-anchor="middle" transform="rotate(-90 360 38.0)">28</text>
<line class="ext" x1="427" y1="52" x2="357" y2="52"/>
<line class="ext" x1="427" y1="76" x2="357" y2="76"/>
<line class="dim" x1="367" y1="52" x2="367" y2="76"/>
<line class="tick" x1="363" y1="56" x2="371" y2="48"/>
<line class="tick" x1="363" y1="80" x2="371" y2="72"/>
<text class="dimtext" x="360" y="64.0" text-anchor="middle" transform="rotate(-90 360 64.0)">24</text>
<line class="ext" x1="424" y1="126" x2="424" y2="175"/>
<line class="ext" x1="680" y1="126" x2="680" y2="175"/>
<line class="dim" x1="424" y1="165" x2="680" y2="165"/>
<line class="tick" x1="420" y1="169" x2="428" y2="161"/>
<line class="tick" x1="676" y1="169" x2="684" y2="161"/>
<text class="dimtext" x="552.0" y="158" text-anchor="middle">256</text>
<line class="ext" x1="676" y1="122" x2="636" y2="122"/>
<line class="ext" x1="676" y1="194" x2="636" y2="194"/>
<line class="dim" x1="646" y1="122" x2="646" y2="194"/>
<line class="tick" x1="642" y1="126" x2="650" y2="118"/>
<line class="tick" x1="642" y1="198" x2="650" y2="190"/>
<text class="dimtext" x="639" y="158.0" text-anchor="middle" transform="rotate(-90 639 158.0)">72</text>
<polyline class="dim" points="7,7 69,68 95,68"/>
<circle cx="7" cy="7" r="2" fill="#748c9d"/>
<text class="note" x="100" y="63" text-anchor="start">14 × 45°</text>
<polyline class="dim" points="715,7 660,65 608,65"/>
<circle cx="715" cy="7" r="2" fill="#748c9d"/>
<text class="note" x="613" y="60" text-anchor="start">14 × 45°</text>
<polyline class="dim" points="389,229 365,254 346,254"/>
<circle cx="389" cy="229" r="2" fill="#748c9d"/>
<text class="note" x="351" y="249" text-anchor="start"></text>
<text class="note" x="343" y="250" text-anchor="end">14 × 45°</text>
</g></svg>
      <div id="corridor" hidden data-arch=".255 .249 .780 .645">
        <img alt="" decoding="async">
      </div>
      <p class="scroll-cue"><span aria-hidden="true">↓</span></p>
      
    </div>`;
  const corridor = host.querySelector('#corridor');
  corridor.dataset.src = new URL('photos/pasillo-puerta.webp', document.currentScript.src).href;
  corridor.querySelector('img').alt = en
    ? 'Hallway looking out through a fixed glazed arch towards the garden.'
    : 'Pasillo con arco acristalado fijo hacia el jardín.';
  host.querySelector('.scroll-cue').prepend(en ? 'SCROLL TO EXPLORE' : 'DESPLAZA PARA EXPLORAR');
  host.querySelector('#desc').textContent = en
    ? 'The NA drawing rises into a volume. Scroll to draw the rear entrance of Casa del Bosque, then enter the hall.'
    : 'El plano de NA se eleva. Al desplazarte se dibuja la entrada posterior de Casa del Bosque y llegas al pasillo.';
})();
