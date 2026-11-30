var IMAR=require('./imar-3d.js'),pass=0,fail=0,rows=[];
function ring(m,lat){var ref={lng0:30.7,lat0:lat||36.9};ref.kx=6371008.8*Math.PI/180*Math.cos(ref.lat0*Math.PI/180);ref.ky=6371008.8*Math.PI/180;
  var r=m.map(function(p){return IMAR.unproject(ref,p);});r.push(r[0]);return r;}
function t(ad,got,exp,tol){var ok=Math.abs(got-exp)<=(tol==null?0.5:tol);ok?pass++:fail++;rows.push([ad,exp,Math.round(got*100)/100,ok?'OK':'HATA']);}
var C={on:5,sag:3,sol:3,arka:3};
/* 1) 20x30 dikdörtgen, yol = alt kenar (20 m) */
var R=ring([[0,0],[20,0],[20,30],[0,30]]);
var a=IMAR.hesapla(R,{taks:.3,kaks:1.2,hmax:12.5,katYuksekligi:3,cekme:C,yolKenar:0});
t('Dikdörtgen: parsel alanı',a.parselAlan,600,.5);t('Dikdörtgen: çekme alanı (14×22)',a.cekmeAlan,308,.5);t('Dikdörtgen: taban (TAKS .30)',a.taban,180,2);t('Dikdörtgen: kat (min(4,4))',a.katSayisi,4,0);t('Dikdörtgen: toplam',a.toplam,720,8);
/* 2) TAKS sınırı çekme alanından büyük */
var b=IMAR.hesapla(R,{taks:.6,kaks:1.2,hmax:15,katYuksekligi:3,cekme:C,yolKenar:0});
t('TAKS>çekme: taban çekme alanıyla sınırlı',b.taban,308,3);t('TAKS>çekme: kat ⌊720/308⌋',b.katSayisi,2,0);
/* 3) TAKS sınırı devrede (küçük TAKS) */
var c=IMAR.hesapla(R,{taks:.2,kaks:2,hmax:30,katYuksekligi:3,cekme:C,yolKenar:0});t('TAKS .20: taban',c.taban,120,2);t('TAKS .20: kat min(10,10)',c.katSayisi,10,0);
/* 4) çekmeler parseli tüketir */
var d=IMAR.hesapla(R,{taks:.3,kaks:1,hmax:9,katYuksekligi:3,cekme:{on:5,sag:11,sol:11,arka:3},yolKenar:0});t('Tükenme: ok=false',d.ok?1:0,0,0);t('Tükenme: uyarı var',d.uyarilar.length>0?1:0,1,0);
/* 5) L biçimli parsel (alan 20*30-10*15=450) */
var L=ring([[0,0],[20,0],[20,15],[10,15],[10,30],[0,30]]);
var e=IMAR.hesapla(L,{taks:.3,kaks:1,hmax:9,katYuksekligi:3,cekme:{on:3,sag:2,sol:2,arka:2},yolKenar:0});
t('L: parsel alanı',e.parselAlan,450,.5);t('L: ok',e.ok?1:0,1,0);t('L: taban ≤ TAKS×A (135)',e.taban<=135.5?1:0,1,0);t('L: taban ≤ çekme alanı',e.taban<=e.cekmeAlan+1e-6?1:0,1,0);
/* 6) üçgen (taban 20, yükseklik 20 → alan 200) */
var T=ring([[0,0],[20,0],[10,20]]);
var g=IMAR.hesapla(T,{taks:.4,kaks:1.5,hmax:12,katYuksekligi:3,cekme:{on:2,sag:2,sol:2,arka:2},yolKenar:0});
t('Üçgen: parsel alanı',g.parselAlan,200,.5);t('Üçgen: ok',g.ok?1:0,1,0);t('Üçgen: taban ≤ çekme alanı',g.taban<=g.cekmeAlan+1e-6?1:0,1,0);
/* 7) doğrulamalar */
t('TAKS>1 reddedilir',IMAR.hesapla(R,{taks:1.5,hmax:9,cekme:C,yolKenar:0}).ok?1:0,0,0);
t('Negatif çekme reddedilir',IMAR.hesapla(R,{taks:.3,hmax:9,cekme:{on:-1,sag:1,sol:1,arka:1},yolKenar:0}).ok?1:0,0,0);
t('Eksik çekme reddedilir',IMAR.hesapla(R,{taks:.3,hmax:9,cekme:{on:1},yolKenar:0}).ok?1:0,0,0);
/* 8) kot düzlemi + plan notu çıkarımı */
(function(){var P=[{x:0,y:0,z:100},{x:20,y:0,z:102},{x:20,y:30,z:102},{x:0,y:30,z:100}],pl=IMAR.duzlem(P);
 t('Kot: düzlem eğimi %10',pl.egim,10,.01);
 t('Kot: doğrusal noktalar → düzlem yok',IMAR.duzlem([{x:0,y:0,z:1},{x:1,y:1,z:2},{x:2,y:2,z:3}])===null?1:0,1,0);
 var r=IMAR.hesapla(R,{taks:.3,kaks:1.2,hmax:12.5,katYuksekligi:3,cekme:C,yolKenar:0});
 var k=IMAR.kotHesap(r,{yol:100,arka:103,sifir:100.5,hmax:12.5,baz:'zemin'},4);
 t('Kot: iki nokta eğimi (3 m / 30 m = %10)',k.egim,10,.01);t('Kot: ΔH',k.dH,3,.01);t('Kot: ±0,00 sıfır kotu',k.base,100.5,0);t('Kot: Hmax kotu (zemin bazlı)',k.kesit.hmaxZ,113,.01);
 t('Kot: belge kotu yoksa null',IMAR.kotHesap(r,{pts:[]},4)===null?1:0,1,0);
 var T='Plan notları: TAKS: 0,30, KAKS=1,20. Hmax: 12,50 m. Ön bahçe çekme mesafesi 5 m, yan bahçe çekme mesafesi 3 m, arka bahçe çekme mesafesi 4 m. Bu alanda 2 katlı yapı yapılabilir.';
 var c=IMAR.cikar(T),g=function(a){var f=c.filter(function(x){return x.alan===a;})[0];return f?f.deger:-1;};
 t('Plan notu: TAKS',g('taks'),.3,1e-9);t('Plan notu: KAKS',g('kaks'),1.2,1e-9);t('Plan notu: Hmax',g('hmax'),12.5,1e-9);t('Plan notu: ön çekme',g('cekmeOn'),5,0);t('Plan notu: yan çekme',g('cekmeYan'),3,0);t('Plan notu: arka çekme',g('cekmeArka'),4,0);t('Plan notu: kat',g('katAdedi'),2,0);
 t('Doğrulama: gerçek aday geçer',IMAR.dogrula({deger:.3,kaynakMetin:'TAKS: 0,30'},T)?1:0,1,0);
 t('Doğrulama: metinde olmayan sayı reddedilir',IMAR.dogrula({deger:9,kaynakMetin:'TAKS: 0,30'},T)?1:0,0,0);
 t('Doğrulama: kaynak metinde olmayan alıntı reddedilir',IMAR.dogrula({deger:.5,kaynakMetin:'TAKS: 0,50'},T)?1:0,0,0);})();
/* 9) Gerçek örnek belgeler (Muratpaşa e-imar çıktısı + Yamansaz plan notu) */
(function(){var E="Saçak Seviyesi maxh=6.50 m Kat Adedi İKİ Yol Mesafesi 5.00 m İnşaat Nizamı AYRIK Yan Bahçe P.A.İ.Y'ne göre belirlenecektir. T.A.K.S 0.30 Arka Bahçe - K.A.K.S 0.60 Subasman Kotu - EMSAL 0,60",
  Y="ETKİLEME GEÇİŞ ALANINDA YAPI EMSALİ T.A.K.S=0.30 K.A.K.S=0.60’DIR. SUBASMAN KOTU 0.50 VEYA 1.00 M.’DİR. KAT YÜKSEKLİĞİ Hmax=6.50M.’DİR.";
  [['E-İmar',E],['Plan notu',Y]].forEach(function(q){var c=IMAR.cikar(q[1]),g=function(a){var f=c.filter(function(x){return x.alan===a;})[0];return f?f.deger:-1;};
    t(q[0]+': TAKS',g('taks'),.3,1e-9);t(q[0]+': KAKS',g('kaks'),.6,1e-9);t(q[0]+': Hmax',g('hmax'),6.5,1e-9);});
  var c=IMAR.cikar(E),g=function(a){var f=c.filter(function(x){return x.alan===a;})[0];return f?f.deger:-1;};
  t('E-İmar: kat "İKİ" → 2',g('katAdedi'),2,0);t('E-İmar: yol mesafesi → ön çekme 5',g('cekmeOn'),5,0);
  t('E-İmar: yan çekme sayısal değil → aday yok',g('cekmeYan'),-1,0);t('E-İmar: arka bahçe "-" → aday yok',g('cekmeArka'),-1,0);
  t('Doğrulama: "İKİ" ile 2 geçer',IMAR.dogrula({deger:2,kaynakMetin:'Kat Adedi İKİ'},E)?1:0,1,0);t('Doğrulama: "İKİ" ile 3 reddedilir',IMAR.dogrula({deger:3,kaynakMetin:'Kat Adedi İKİ'},E)?1:0,0,0);})();
/* 10) kot dilimli zemin */
(function(){var r=IMAR.hesapla(R,{taks:.3,kaks:1.2,hmax:12.5,katYuksekligi:3,cekme:C,yolKenar:0}),kt=IMAR.kotHesap(r,{yol:100,arka:103,sifir:100.5},4),z=IMAR.zemin(r,kt),sum=0,mx=0;
  z.forEach(function(q){var a=0,P=q.xy,i,j;for(i=0,j=P.length-1;i<P.length;j=i++)a+=P[j][0]*P[i][1]-P[i][0]*P[j][1];sum+=Math.abs(a/2);mx=Math.max(mx,q.h);});
  t('Zemin: şerit alanları toplamı = parsel alanı',sum,600,.5);t('Zemin: en yüksek şerit ≈ ΔH (3 m)',mx,3,.15);t('Zemin: düz parselde şerit yok',IMAR.zemin(r,IMAR.kotHesap(r,{yol:100,sifir:100},4)).length,0,0);
  t('Zemin: bina tabanı = ±0,00 kotu − en düşük kot (0,50)',kt.base-Math.min(kt.zmin,kt.base),.5,.01);})();
console.log('Test                                   | Beklenen | Bulunan | Sonuç');rows.forEach(function(r){console.log(r.join(' | '));});console.log('\nGeçen '+pass+' / Kalan hata '+fail);process.exit(fail?1:0);
