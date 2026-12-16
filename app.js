'use strict';
(()=>{
const base='https://hjyxyozvtyhabztrrbng.supabase.co',key='sb_publishable_CH2YBrtxD-aryZVkAyIYnA_P_S4-ggq',account='puzzle-airways-viewer@3dinozgames.com';
const $=id=>document.getElementById(id), tz='America/Los_Angeles',nowDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz}).format(new Date()),shift=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const num=v=>v==null?'—':Number(v).toLocaleString('tr-TR',{maximumFractionDigits:2}),zero=v=>num(v||0),money=v=>Number(v||0).toLocaleString('tr-TR',{style:'currency',currency:'USD'}),pct=(a,b)=>b?'%'+num(Math.round(a*1000/b)/10):'—';
function dur(ms){if(ms==null)return '—';const s=Math.round(ms/1000);return (s>=3600?Math.floor(s/3600)+' sa ':'')+(s>=60?Math.floor(s%3600/60)+' dk ':'')+(s>=3600?'':s%60+' sn')}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),date=d=>new Date(d+'T12:00:00Z').toLocaleDateString('tr-TR',{day:'numeric',month:'short',timeZone:tz});
const city=['İstanbul','Paris','Kahire','Tokyo','New York','Rio','Meksiko','Londra','Amsterdam','Roma','Atina','Dubai','Bangkok','Seul','Sidney'];
const dim='323233434444545455555555545554646555656554656666665566666666444454555455656566664344545554556565666633445455545565656666445455555465656666664454555554656566666654555565556565666666445455555565656666664454555555656666666644545555556565666666445455555465656666665455556555656666666655556565656666666666';
const labels={start:'Başla / Devam',title:'Ana ekran',home:'Ana ekran',map:'Harita',play:'Oyun',menu:'Menü',route:'Rota',tile:'Bölüm seçimi',daily:'Günlük uçuş',daily_play:'Günlük uçuşu oyna',daily_journey:'Yolculuğa dön',mapNext:'Sonraki şehir',mapPrev:'Önceki şehir',mapPlay:'Haritadan başla',map_shop:'Haritadan mağaza',help:'Yardım',lamp:'İpucu / Radar',hint:'İpucu',undo:'Geri al',undo_none:'Geri alma hakkı yok',fail:'Çıkmaz',win:'Başarı',done:'Bölüm sonu',next:'Sonraki bölüm',restart_arm:'Tekrar onayı',again:'Tekrar oyna',fail_restart:'Çıkmazdan başlat',fail_undo:'Çıkmazdan dön',done_route:'Rotaya dön',restart:'Yeniden başlat',rescue:'Kurtarma',recorder:'Kara kutu',trial:'Deneme',ad:'Reklam',gold_buy:'Gold Fleet al',gold_preview:'Altın önizleme',privacy:'Gizlilik',shop:'Mağaza',shopClose:'Mağazayı kapat',wallet:'Biletler',buy:'Ürün seçimi',share:'Paylaş',restore:'Geri yükle',settings:'Ayarlar',fleet:'Filo',calendar:'Takvim',kit:'Kaptan Seti',passport:'Pasaport',empty_top:'Boş alan · üst',empty_mid:'Boş alan · orta',empty_foot:'Boş alan · alt',locked:'Kilitli',other:'Diğer',blocked:'Yol kapalı',covered:'Üstü kapalı',buried:'Altta kaldı',sealed:'Mühürlü',chained:'Zincirli',wall:'Duvar',fragile_no_plane:'Kırılacak bagaj · uçak yok',guard:'Öğretici engeli',bays_full:'Bekleme dolu',no_transfer_room:'Aktarma yeri yok'};
let session=null,report=null,tab='simple',period=7,range={},pending=0,which=1,cityNo=0,metric='players',generation=0,heatId=0,heatResult=null,heatFail=false;
const fmtTime=d=>new Date(d).toLocaleTimeString('tr-TR',{timeZone:tz,hour:'2-digit',minute:'2-digit'});
function clock(){$('time').textContent=fmtTime(Date.now())}
function err(s=''){$('status').hidden=!s;$('status').className=s?'error':'';$('status').textContent=s}
function message(s,isError=false){$('message').className=isError?'error':'';$('message').textContent=s}
async function post(path,body,token){
 const res=await fetch(base+path,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json',apikey:key,...(token?{Authorization:'Bearer '+token}:{})},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw Object.assign(new Error('Request failed'),{code:res.status});
 if(res.status===204)return null;
 return res.json()
}
function leave(reason){
 const s=session;session=null;report=null;heatResult=null;generation++;pending++;heatId++;$('app').hidden=true;$('entry').hidden=false;$('view').replaceChildren();$('key').value='';$('games').open=false;err();$('refresh').disabled=false;$('updated').textContent='';
 message(reason||'Oturum kapatıldı.',!!reason);$('key').focus();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 if(s)post('/auth/v1/logout?scope=local',{},s.access_token).catch(()=>{})
}
let renewing=null;
async function auth(){
 const g=generation;if(!session)throw new Error('closed');
 if(Date.now()/1000>session.expires_at-90){
  try{
   if(!renewing)renewing=post('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh_token}).finally(()=>{renewing=null});
   const s=await renewing;if(g===generation)session=s
  }catch(e){if(g===generation&&[400,401,403].includes(e.code))leave('Oturum süresi doldu. Tekrar giriş yap.');throw e}
 }
 if(g!==generation||!session)throw new Error('closed');return session.access_token
}
async function query(d,board=0){
 const g=generation;
 try{const token=await auth(),a=await post('/rest/v1/rpc/pa_view',{...d,board},token);
 if(!a||a.limited)throw Object.assign(new Error(),{code:429});return a}
 catch(e){if(g===generation&&[401,403].includes(e.code))leave('Oturum doğrulanamadı. Tekrar giriş yap.');throw e}
}
function periodDates(n){const d2=nowDay();return {d1:shift(d2,1-n),d2}}
function controls(){
 const today=nowDay();for(const id of ['from','to']){$(id).min=shift(today,-29);$(id).max=today}
 $('from').value=range.d1;$('to').value=range.d2;
 document.querySelectorAll('[data-n]').forEach(b=>b.classList.toggle('on',Number(b.dataset.n)===period));
 document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('on',b.dataset.tab===tab);b.setAttribute('aria-pressed',b.dataset.tab===tab)})
}
async function refresh(auto=false){
 if(!session)return;
 if(auto&&($('refresh').disabled||document.hidden||$('from').value!==range.d1||$('to').value!==range.d2))return;
 if(period)range=periodDates(period);controls();const t=++pending;
 $('refresh').disabled=true;if(!auto){err();$('updated').textContent='Veriler yükleniyor…'}
 const d={...range};
 try{
  const data=await query(d);
  if(t!==pending||!session)return;report=data;err();
  $('updated').textContent=date(data.from)+' – '+date(data.to)+' · '+fmtTime(data.now)+' itibarıyla';
  if(tab==='route')heatResult=null;
  const old=$('view').querySelectorAll('.scroll'),pos=Array.from(old,a=>[a.scrollTop,a.scrollLeft]);render();if(auto)$('view').querySelectorAll('.scroll').forEach((a,i)=>{if(pos[i]){a.scrollTop=pos[i][0];a.scrollLeft=pos[i][1]}});
  if(tab==='route')heat();
 }catch(e){if(t===pending&&session){err((e.code===429?'Yenileme sınırına ulaşıldı. Bir dakika bekle.':'Veri alınamadı. Bağlantıyı kontrol edip Yenile’ye bas.')+(report?' Son başarılı rapor gösteriliyor.':''));$('updated').textContent=report?date(report.from)+' – '+date(report.to)+' · '+fmtTime(report.now)+' · Güncel değil':'Bağlantı kesildi'}}
 finally{if(t===pending)$('refresh').disabled=false}
}
$('login').onsubmit=async e=>{
 e.preventDefault();if($('enter').disabled)return;
 $('enter').disabled=true;message('Giriş doğrulanıyor…');
 try{const pass=$('key').value;$('key').value='';const s=await post('/auth/v1/token?grant_type=password',{email:account,password:pass});if(!s?.access_token)throw new Error();
 session=s;generation++;tab='simple';period=7;cityNo=0;which=1;metric='players';$('entry').hidden=true;$('app').hidden=false;$('view').innerHTML='<div class="empty">Rapor yükleniyor…</div>';clock();await refresh()}
 catch(e){message(e.code===429?'Çok fazla deneme. Biraz sonra tekrar dene.':e.code===400||e.code===401?'Şifre yanlış. Tekrar dene.':'Sunucuya ulaşılamadı. Bağlantıyı kontrol et.',true);$('key').focus()}
 finally{$('enter').disabled=false}
};
$('logout').onclick=()=>leave();$('refresh').onclick=()=>refresh();
$('period').onclick=e=>{const n=+e.target.dataset.n;if(n){period=n;refresh()}};
$('range').onsubmit=e=>{e.preventDefault();const d1=$('from').value,d2=$('to').value;if(d1>d2||d1<shift(nowDay(),-29)||d2>nowDay())return err('Son 30 gün içinde geçerli bir tarih aralığı seç.');period=0;range={d1,d2};refresh()};
$('views').onclick=e=>{if(e.target.dataset.tab){tab=e.target.dataset.tab;controls();render();if(tab==='route')heat();window.scrollTo(0,0)}};
$('wide').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{err('Bu tarayıcı tam ekranı desteklemiyor.')}};
document.addEventListener('fullscreenchange',()=>{$('wide').textContent=document.fullscreenElement?'Tam ekrandan çık':'⛶ Tam ekran'});
document.addEventListener('click',e=>{if(!$('games').contains(e.target))$('games').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('games').open=false});
const empty=s=>'<div class="empty">'+s+'</div>';
const section=(t,s='')=>'<div class="section"><h3>'+t+'</h3><small>'+s+'</small></div>';
const tile=(t,v,s)=>'<div class="tile"><label>'+t+'</label><div class="big">'+v+'</div><small>'+s+'</small></div>';
const table=(heads,rows)=>rows.length?'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':empty('Bu aralıkta kayıt yok.');
const card=(title,body,sub='',cls='')=>'<article class="card '+cls+'"><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+body+'</article>';
const rows=a=>a.map(([k,v,b])=>'<div class="row"><span>'+k+'</span><b class="'+(b&&v?'warn':'')+'">'+(typeof v==='number'?num(v):v)+'</b></div>').join('');
const bar=(s,v,base)=>'<div class="barrow"><div class="row">'+s+'<b>'+num(v)+' · '+pct(v,base)+'</b></div><div class="track"><i style="width:'+Math.min(100,base?100*v/base:0)+'%"></i></div></div>';
const ratio=(a,b)=>b>=10?pct(a,b):'—';
const retention=(r,i)=>{const t=r.returning[i];return t?ratio(t.back,t.eligible):'—'};
const kpis=r=>{
 const a=r.total,l=r.live;
 return '<div class="live"><span><i class="led"></i>Son 5 dk aktif <b>'+num(l.recent)+'</b></span><span>Bugün oynayan <b>'+num(l.players)+'</b></span><span>Bugün ilk kez görülen <b>'+num(l.fresh)+'</b></span><span>Bugün geçilen <b>'+num(l.wins)+'</b></span><span class="sub push">Her 60 sn güncellenir</span></div>'+
 '<div class="grid tiles">'+tile('Kurulum',num(r.installs),'İlk kez ölçülen')+tile('Aktif oyuncu',num(a.players),'Tekil kurulum')+tile('Geçilen bölüm',num(a.wins),'Günlük uçuş dahil')+tile('Oturum',num(a.sessions),a.players?num(a.sessions/a.players)+' / oyuncu':'Aktif oturum')+tile('D1 dönüş',retention(r,1),'D7 · '+retention(r,7))+tile('Aktif süre',a.sessions?dur(a.ms/a.sessions):'—','Oturum başına')+tile('Mağazayı açan',num(a.shop),'Tekil kurulum')+'</div>'+
 (a.events?'':empty('<strong>Bu tarih aralığında oyun verisi yok.</strong> TestFlight’ta analitiğe izin verilip oynandığında sayılar burada güncellenir.'))
};
const trendLabels={players:'Aktif oyuncu',fresh:'İlk kez ölçülen',sessions:'Oturum',wins:'Geçilen bölüm',sales:'Test satışı'};
function plot(r){
 const vals=r.daily.map(x=>Number(x[metric])||0),max=Math.max(1,...vals);
 return '<div class="flex"><h2>Günlük hareket</h2><select class="push" id="trend" aria-label="Grafik ölçütü">'+Object.keys(trendLabels).map(k=>'<option value="'+k+'" '+(k===metric?'selected':'')+'>'+trendLabels[k]+'</option>').join('')+'</select></div><div id="plot">'+vals.map((n,i)=>'<div class="stick" title="'+date(r.daily[i].day)+' · '+num(n)+'">'+(vals.length<15||n===max?'<b>'+num(n)+'</b>':'')+'<i style="height:'+Math.max(0,n*85/max)+'%"></i></div>').join('')+'</div><div class="flex dates"><small>'+date(r.from)+'</small><small>'+trendLabels[metric]+' · en yüksek '+zero(Math.max(...vals))+'</small><small>'+date(r.to)+'</small></div>'
}
function funnel(r){
 const f=r.firsts;
 return card('İlk adımlar',f.fresh>=10?[['İlk kez başlayan',f.fresh],['Bölüme girdi',f.entered],['İlk hamleyi yaptı',f.moved],['İlk uçağı kaldırdı',f.flew],['Bölüm geçti',f.won],['4. bölümü geçti',f.four],['10. bölümü geçti',f.ten]].map(([k,n])=>bar(k,n,f.fresh)).join(''):empty('Yeni kurulum <strong>'+num(f.fresh)+'/10</strong><br>Oranlar 10 yeni kurulumda açılır.'),'Önceki kaydı olmayan yeni kurulumlar. Her adım ayrı sayılır.')
}
function retentionCard(r){
 return card('Oyuna geri dönenler',table(['Gün','Ölçülebilir','Dönen','Oran'],[1,2,3,7].map(n=>{const d=r.returning[n]||{};return ['D'+n,zero(d.eligible),d.eligible>=10?num(d.back):'—',retention(r,n)]})), 'Seçili dönemde başlayan yeni oyuncular. İlgili günün bitmesi ve en az 10 kurulum gerekir.','col2')
}
function shop(r){
 const a=r.total,d=r.daily,usd=day=>d.find(x=>x.day===day);
 return '<div class="money"><div><h2>Test satışları</h2><small>Sandbox · Gerçek gelir yok</small></div>'+
 (usd(r.today)?'<span>Bugün <b>'+money(usd(r.today).gross)+'</b></span>':'')+
 (usd(shift(r.today,-1))?'<span>Dün <b>'+money(usd(shift(r.today,-1)).gross)+'</b></span>':'')+
 '<span>Dönem <b>'+money(a.gross)+'</b></span><span>Adet <b>'+num(a.sales)+'</b></span><span>Alıcı <b>'+num(a.buyers)+'</b></span></div>'+
 section('Mağaza ve kurtarma','Onaylanan test işlemleri ABD liste fiyatıyla hesaplanır.')+
 '<div class="grid">'+card('Ürün performansı',table(['Ürün','Fiyat','Başladı','Onay','İptal','Bekliyor','Hata','Tutar'],r.products.map(p=>[esc(p.label),money(p.usd),num(p.starts),num(p.sales),num(p.cancelled),num(p.pending),num(p.failed),money(p.sales*p.usd)])),'İşlem olayları sayılır. Tutar yalnızca doğrulanan Sandbox alımlarını içerir.','col2')+
 card('Mağaza adımları',rows([['Teklif veya mağaza gören',a.reach],['Mağazayı açan',a.shop],['Kaptan Seti şeridi',a.kit],['Satın alma başlangıcı',a.starts],['Geri yükleme başarılı',a.restores],['Ayrı tutulan işlemler',a.separate]]),'İlk iki satır tekil oyuncu, kalanı olay sayısı.')+'</div>'
}
function behavior(r){const a=r.total;return '<div class="grid">'+card('Zorlanma noktaları',rows([['Çözüm yolu kapandı',a.blocked],['Takılma sinyali',a.stuck],['Yeniden başlatma',a.retries],['Bölümden ayrılma',a.exits],['Arka plana geçiş',a.bg]]),'Bir bölümde birden çok kez oluşabilir.')+
 card('Radar ve bilet',rows([['Radar kullanıldı',a.radar],['Radar hakkı bitti',a.empty],['Ek bekleme yeri',a.bay],['Kara kutu',a.recorder]]),'Kullanım sayıları')+
 card('Günlük uçuş ve filo',rows([['Günlük uçuşa giriş',a.daily],['Günlük zafer',a.dailywon],['Filo açıldı',a.fleet],['Uçak seçildi',a.equip],['Altın önizleme',a.preview],['Paylaşım tamamlandı',a.shared]]))+'</div>'}
function difficulty(r){
 const valid=(r.levels||[]).filter(v=>!v.small).sort((a,b)=>b.stuck-a.stuck||b.retries-a.retries||b.exits-a.exits);
 return card('En çok takılınan bölümler',valid.length?table(['Bölüm','Oyuncu','Geçen','Takılma','Tekrar','Çıkış','Ort. süre'],valid.slice(0,8).map(x=>[linkLv(x.lv),num(x.players),num(x.cleared),num(x.stuck),num(x.retries),num(x.exits),dur(x.avg_ms)])):empty('En az 10 oyuncunun oynadığı bölüm henüz yok. Rota sekmesinde bölüm başına oyuncu sayıları görülebilir.'),'Takılma yaşayan farklı denemelere göre sıralanır. Süre yalnız başarıyla tamamlanan bölümün son parçasıdır.','wide')
}
function linkLv(lv){return '<button data-lv="'+Number(lv)+'">'+city[Math.floor((lv-1)/10)]+' · '+num(lv)+'</button>'}
function simple(r){
 return shop(r)+behavior(r)+section('Oyuncu hareketi','Dönem içinde gerçekleşen olaylar')+'<div class="grid"><article class="card col2" id="trendCard">'+plot(r)+'</article>'+funnel(r)+retentionCard(r)+card('Test karnesi',rows([['Yeni kurulum',r.firsts.fresh],['Ertesi gün dönüş',retention(r,1)],['3. gün dönüş',retention(r,3)],['7. gün dönüş',retention(r,7)]])+'<p>TestFlight verileriyle ticari başarı kararı verilmez. ABD mağaza testi henüz açık değil.</p>')+difficulty(r)+'</div>'
}
function detail(r){
 const a=r.total;
 return section('Günlük rapor','Günler Los Angeles saatine göre kapanır.')+'<div class="grid">'+card('Oturumlar ve bölümler',table(['Gün','İlk görülen','Aktif','Oturum','Aktif süre','Geçilen','Test satışı','Test tutarı'],[...r.daily].reverse().map(d=>[date(d.day),zero(d.fresh),zero(d.players),zero(d.sessions),dur(d.active_ms||0),zero(d.wins),zero(d.sales),money(d.gross)])),'','wide')+
 card('Ekranda geçirilen süre',table(['Ekran','Kayıt','Aktif','Arka plan'],(r.screens||[]).map(x=>[esc(labels[x.label]||x.label),num(x.n),dur(x.ms),num(x.bg)])),'Ekran kapanışında kaydedilir. Ani kapanışta son süre eksik kalabilir.')+
 card('Nereye dokundular?',table(['Hedef','İşledi','Reddedildi'],(r.actions||[]).map(x=>[esc(labels[x.label]||x.label),num(x.ok),num(x.bad)])),'Kaydedilen arayüz dokunuşları. Bavullar Rota’da.')+
 card('Teknik sağlık',rows([['Kayıt hatası',a.saveerrors,1],['Oyun hatası',a.jserrors,1],['Teslim edilemeyen',a.undelivered,1],['Ort. açılış',a.bootms==null?'—':num(a.bootms)+' ms'],['50 ms üstü kareler',pct(a.slow,a.frames)],['Toplam olay',a.events]]),'Ölçülen oyun içi hatalar ve performans örnekleri.')+retentionCard(r)+funnel(r)+difficulty(r)+'</div>'+behavior(r)+shop(r)
}
function heatView(){
 if(heatFail)return empty('Dokunma haritası alınamadı. Yenile’ye bas.');
 if(!heatResult)return empty('Dokunma haritası yükleniyor…');
 if(heatResult.small)return empty('<strong>'+num(heatResult.n)+'/10</strong> · Bu bölüm için en az 10 kurulumdan dokunma kaydı gerekli.');
 const w=+dim[2*(which-1)],h=+dim[2*(which-1)+1],grid=Array.from({length:w*h},()=>[0,0]);
 for(const [k,v] of Object.entries(heatResult.cells||{})){const [y,x]=k.split('.').map(Number);if(y<h&&x<w){grid[y*w+x][0]+=Number(v[0]);grid[y*w+x][1]+=Number(v[1])}}
 const max=Math.max(...grid.map(c=>c[1]),1);
 return '<div id="heat" style="grid-template-columns:repeat('+w+',minmax(0,1fr))">'+grid.map(([a,b],i)=>'<div class="square" title="Satır '+(Math.floor(i/w)+1)+' · Sütun '+(1+i%w)+'" style="background:'+(b?'rgba(226,87,52,'+(.15+.7*b/max)+')':a?'#215a4b':'#312944')+'"><b>'+num(b)+'</b><small>'+num(a+b)+' tık</small></div>').join('')+'</div>'+
 rows(Object.entries(heatResult.errors||{}).sort((a,b)=>b[1]-a[1]).map(([k,n])=>[esc(labels[k]||k),num(n)]))
}
function route(r){
 const lvls=r.levels||[],find=i=>lvls.find(x=>x.lv===i),one=find(which),nums=Array.from({length:10},(_,i)=>cityNo*10+i+1),c=city[cityNo];
 return section('Rota · 150 bölüm','Şehirler oyun içi duraklardır. Oyuncunun konumunu göstermiyor.')+
 '<article class="card"><div class="flex"><h2>'+c+' · '+nums[0]+'–'+nums[9]+'</h2><select class="push" id="city" aria-label="Şehir">'+city.map((name,i)=>'<option value="'+i+'" '+(i===cityNo?'selected':'')+'>'+name+' · '+(10*i+1)+'–'+(10*i+10)+'</option>').join('')+'</select></div><div class="routes">'+nums.map(i=>'<button class="'+(find(i)?'seen ':'')+(i===which?'select':'')+'" data-lv="'+i+'">'+i+'<small>'+zero(find(i)?.players)+' kişi</small></button>').join('')+'</div></article>'+
 '<div class="grid">'+card('Bölüm '+which+' · Dokunma haritası','<div id="heatBody">'+heatView()+'</div>','Üstte hatalı, altta toplam dokunuş. Kırmızı yoğunlaştıkça hata sayısı artar. Katmanlar birlikte sayılır.')+
 card('Bölüm '+which+' · Oynanış',one&&!one.small?rows([['Oyuncu',one.players],['Başlayan deneme',one.starts],['Geçen oyuncu',one.cleared],['Toplam zafer',one.wins],['Yeniden başlatma',one.retries],['Takılma yaşanan deneme',one.stuck],['Çözümün kapandığı deneme',one.blocked],['Hatalı ilk dokunuş',one.wrong],['Radar',one.scans],['Bölümden çıkış',one.exits],['Arka plana alma',one.bg],['Ort. yıldız',num(one.stars)],['Ort. hamle',num(one.moves)],['Ort. bitiş süresi',dur(one.avg_ms)]]):empty((one?num(one.players):'0')+'/10 · Ayrıntılar 10 farklı kurulumda açılır.'),'Ortalamalar kazanılan denemeler içindir. Süre son oyun parçasını kapsar.')+
 card('Şehirde ilerleme',table(['Bölüm','Oyuncu','Geçen','Tekrar'],nums.map(i=>{const l=find(i);return ['Bölüm '+i,zero(l?.players),num(l?.cleared),num(l?.retries)]})),'Aynı oyuncu birden fazla bölümde görünebilir.')+
 card('Oynanan tüm bölümler',table(['Durak','Oyuncu','Başladı','Geçen','Zafer','Takılma','Çıkış','Arka plan','Tekrar','Radar','Ort. yıldız','Ort. hamle'],lvls.map(l=>[linkLv(l.lv),...[l.players,l.starts,l.cleared,l.wins,l.stuck,l.exits,l.bg,l.retries,l.scans,l.stars,l.moves].map(num)])),'En az 10 oyuncusu olan bölümler için ayrıntılar görünür.','wide')+'</div>'
}
async function heat(){
 const k=++heatId;if(!report||tab!=='route')return;const start=report.from,end=report.to;heatFail=false;heatResult=null;
 try{const a=await query({d1:start,d2:end},which);if(k!==heatId)return;heatResult=a}
 catch{if(k!==heatId)return;heatFail=true}
 if(tab==='route'&&session&&$('heatBody'))$('heatBody').innerHTML=heatView()
}
function render(){
 if(!report)return;$('view').innerHTML=kpis(report)+(tab==='route'?route(report):tab==='detail'?detail(report):simple(report))
}
function pick(n){if(!Number.isInteger(n)||n<1||n>150)return;const jump=tab!=='route';tab='route';which=n;cityNo=Math.floor((n-1)/10);heatResult=null;heatFail=false;controls();render();heat();if(jump)window.scrollTo(0,0)}
$('view').onclick=e=>{const b=e.target.closest('[data-lv]');if(b)pick(+b.dataset.lv)};
$('view').onchange=e=>{if(e.target.id==='city')pick(1+10*Number(e.target.value));if(e.target.id==='trend'){metric=e.target.value;$('trendCard').innerHTML=plot(report)}};
setInterval(clock,15000);setInterval(()=>refresh(true),60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session&&report&&Date.now()-Date.parse(report.now)>60000)refresh(true)});
window.addEventListener('pagehide',()=>{session=null;report=null;generation++;pending++;heatId++;$('app').hidden=true;$('entry').hidden=false;$('view').replaceChildren();$('enter').disabled=false;$('key').value='';message('Ekip erişimi · Salt okunur')});
})();
