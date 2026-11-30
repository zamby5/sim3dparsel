/* Tarayıcı bölümü için DOM/MapLibre taklidiyle akış testi: panel kurulumu → kütle → kesit → eğim → kot tablosu → DXF/OBJ/CSV */
var els={},DEF={dxW0:'10',dxL0:'12',dxN:'2',dxH:'3',dxA:'0',dxSt:'0.5',dxAx:'pl',dxAo:'0',dxO:',',dxF:'tm'},caps=[],data={},blobs=[];
function El(id){var e={id:id,value:DEF[id]||'',textContent:'',innerHTML:'',style:{},width:340,height:200,onclick:null,appendChild:function(){},querySelectorAll:function(){return [];},
  getAttribute:function(){return '0,0';},remove:function(){},getContext:function(){return new Proxy({},{get:function(t,k){return k==='measureText'?function(){return {width:10};}:function(){};},set:function(){return true;}});}};return e;}
global.window=global;
var firstP=true;
global.document={getElementById:function(id){if(id==='dxP'&&firstP){firstP=false;return null;}return els[id]||(els[id]=El(id));},createElement:function(t){var e=El('new');e.click=function(){caps.push({name:e.download,url:e.href});};return e;},body:{appendChild:function(){}},addEventListener:function(){},removeEventListener:function(){}};
global.URL.createObjectURL=function(b){blobs.push(b);return 'blob:'+blobs.length;};
var ring=[[30.8365,36.8667],[30.8368,36.8667],[30.8368,36.8672],[30.8365,36.8672],[30.8365,36.8667]];
var tl=36.8669;
global.DP={cur:function(){return {feature:{geometry:{type:'Polygon',coordinates:[ring]}}};}};
var mp={queryTerrainElevation:function(ll){return 100+(ll[1]-36.8667)*4000+(ll[0]-30.8365)*500;},areTilesLoaded:function(){return true;},
  getSource:function(id){return {setData:function(fc){data[id]=fc;}};},addSource:function(){},addLayer:function(){},getLayer:function(){return true;},setLayoutProperty:function(){},getLayoutProperty:function(){return 'visible';},
  fitBounds:function(){},easeTo:function(){},once:function(ev,fn){fn({lngLat:{lng:30.8366,lat:36.8669}});},getCanvas:function(){return {style:{}};},getBearing:function(){return 0;},getCenter:function(){return [0,0];},getZoom:function(){return 17;},getPitch:function(){return 60;}};
global.DP3D={open:function(){},onReady:function(cb){cb(mp);},toggleOrbit:function(){}};
require('./dp-3d-plus.js');DP3D.open();
var ok=0,bad=0;function chk(n,c){c?ok++:bad++;console.log((c?'OK  ':'HATA')+' '+n);}
chk('panel kuruldu (düğmelere işleyici bağlandı)',!!els.dxC&&typeof els.dxC.onclick==='function'&&typeof els.dxG.onclick==='function');
els.dxC.onclick();chk('kütle yerleştirildi (3B kütle kaynağı)',data.dxMass&&data.dxMass.features.length===1&&data.dxMass.features[0].properties.h===6);
chk('kütle bilgisi (taşma yok)',/10,0×12,0/.test(els.dxVi.textContent.replace('.',','))||/10/.test(els.dxVi.textContent));
setTimeout(async function(){
 els.dxK.onclick();await new Promise(function(r){setTimeout(r,50);});
 chk('kesit hattı haritaya çizildi',data.dxKes&&data.dxKes.geometry.coordinates.length===2);chk('kesit bilgisi yazıldı',/kot/.test(els.dxKi.innerHTML));
 els.dxE.onclick();await new Promise(function(r){setTimeout(r,50);});
 chk('eğim hücreleri üretildi',data.dxSlope&&data.dxSlope.features.length>5);chk('eğim özeti yazıldı',/Ortalama eğim/.test(els.dxEi.innerHTML));
 els.dxT.onclick();await new Promise(function(r){setTimeout(r,50);});
 chk('köşe tablosu: 4 parsel + 4 kütle satırı',(els.dxTb.innerHTML.match(/<tr><td>/g)||[]).length===8);chk('tabloda uyarı ibaresi',/ölçülü halihazır\/aplikasyon kotu değildir/.test(els.dxTb.innerHTML));
 els.dxD.onclick();await new Promise(function(r){setTimeout(r,80);});
 els.dxJ.onclick();await new Promise(function(r){setTimeout(r,120);});
 els.dxCsv.onclick();await new Promise(function(r){setTimeout(r,80);});
 chk('3 dosya indirildi (dxf, obj, csv)',caps.length===3&&/dxf$/.test(caps[0].name)&&/obj$/.test(caps[1].name)&&/csv$/.test(caps[2].name));
 var t=await Promise.all(blobs.map(function(b){return b.text();}));
 chk('DXF geçerli (AC1009, POLYLINE, EOF, ASCII)',/AC1009/.test(t[0])&&/POLYLINE/.test(t[0])&&/EOF\n$/.test(t[0])&&/^[\x00-\x7F]*$/.test(t[0]));
 chk('DXF: gerçek TM koordinatı (E≈5.7e5, N≈4.08e6)',/\n10\n57\d{4}\./.test(t[0])&&/\n20\n408\d{4}\./.test(t[0]));
 chk('DXF/OBJ/CSV uyarı notu içeriyor',/YAKLASIK|yaklasik/i.test(t[0])&&/yaklasik|YAKLASIK/i.test(t[1])&&/yaklasik/i.test(t[2]));
 chk('OBJ: kütle kutusu + arazi',/o arazi/.test(t[1])&&/o kutle/.test(t[1]));
 var bb=new Uint8Array(await blobs[2].arrayBuffer());
 chk('CSV: UTF-8 BOM (EF BB BF) + 8 veri satırı',bb[0]===0xEF&&bb[1]===0xBB&&bb[2]===0xBF&&(t[2].match(/^(K|M)\d;/gm)||[]).length===8);
 /* DEM yoksa uydurma yok */
 mp.queryTerrainElevation=function(){return null;};blobs.length=0;caps.length=0;els.dxD.onclick();await new Promise(function(r){setTimeout(r,80);});
 chk('DEM yoksa DXF üretilmez ve "Veri bulunamadı" denir',caps.length===0&&/Veri bulunamadı/.test(els.dxS.textContent));
 console.log('\nGeçen '+ok+' / hata '+bad);process.exit(bad?1:0);},10);
