var cdTimer=null, audioCtx=null, shlokaAudio=null, droneTimer=null, vidObs=null, slideTimer=null, slideIdx=0, slideImgs=[], slideDots=[], customShlokaUrl="", musicMuted=false, shlokaStarted=false;
var DESIGNS=[
  {id:"kankotri",name:"Kankotri Classic",gu:"શુભ કંકોત્રી",bg:"linear-gradient(90deg,#991b1b,#d97706)"},
  {id:"royal-maroon",name:"Royal Rajwadi",gu:"રોયલ રજવાડી",bg:"linear-gradient(90deg,#4c0519,#be123c)"},
  {id:"emerald-gold",name:"Mehendi Emerald",gu:"મહેંદી લીલો",bg:"linear-gradient(90deg,#064e3b,#059669)"},
  {id:"blush-rose",name:"Pastel Floral",gu:"પિંક ફ્લોરલ",bg:"linear-gradient(90deg,#9d174d,#ec4899)"},
  {id:"midnight-gold",name:"Midnight Velvet",gu:"મિડનાઇટ ગોલ્ડ",bg:"linear-gradient(90deg,#0f172a,#d97706)"}
];
var GL={
  en:{blessing:"॥ Shree Ganeshay Namah ॥",welDefault:"Heartily Welcomes You",sub:"We Are Getting Married",weds:"&",wel:"Invitation",ev:"Wedding Celebrations",ven:"Venue",map:"Open in Google Maps ↗",card:"Family Photo",pdf:"View / Download Photo ↗",full:"Open Full Photo ↗",vid:"Our Wedding Film",wvid:"Watch Wedding Film ↗",tapRestart:"Tap video to restart from beginning",slideT:"Special Moments",slideTip:"Auto-plays • Tap photo to switch",gal:"Memories Gallery",rsvpT:"RSVP / Confirm Attendance",rsvpS:"Let the family know you're coming!",rsvpB:"💬 Confirm on WhatsApp",enter:"🔔 Tap to Enter Celebration",bellTip:"Tap or Pull Bell",loadAudio:"🔊 Tap for Shloka Music",loadAudioOn:"🔊 Shloka Playing...",cd:["Days","Hrs","Min","Sec"],today:"🎉 Today is the Wedding Day!",married:"✨ Happily Married!",foot:"Crafted with ❤️ by GreeJa Wedding Studio"},
  gu:{blessing:"॥ શ્રી ગણેશાય નમઃ ॥",welDefault:"આપનું હાર્દિક સ્વાગત કરે છે",sub:"શુભ લગ્ન આમંત્રણ",weds:"સંગ",wel:"સ્નેહભર્યું આમંત્રણ",ev:"માંગલિક પ્રસંગો",ven:"શુભ સ્થળ",map:"ગૂગલ મેપ્સમાં રસ્તો જુઓ ↗",card:"પરિવારનો ફોટો",pdf:"ફોટો જુઓ / ડાઉનલોડ કરો ↗",full:"પૂરો ફોટો જુઓ ↗",vid:"અમારો લગ્ન વિડીયો",wvid:"વિડીયો જુઓ ↗",tapRestart:"ફરીથી શરૂ કરવા વિડીયો પર ટચ કરો",slideT:"ખાસ યાદગાર ક્ષણો",slideTip:"આપોઆપ બદલાશે • ફોટો બદલવા ટચ કરો",gal:"યાદગાર ફોટો ગેલેરી",rsvpT:"આપશ્રીની ઉપસ્થિતિ જણાવશો",rsvpS:"પરિવારને WhatsApp પર શુભેચ્છા / હાજરી જણાવો",rsvpB:"💬 WhatsApp પર હાજરી જણાવો",enter:"🔔 આમંત્રણ ખોલો",bellTip:"ઘંટડી વગાડો",loadAudio:"🔊 શ્લોક સંગીત સાંભળવા ટચ કરો",loadAudioOn:"🔊 શ્લોક શરૂ છે...",cd:["દિવસ","કલાક","મિનિટ","સેકન્ડ"],today:"🎉 આજે શુભ લગ્ન દિવસ છે!",married:"✨ શુભ લગ્ન સંપન્ન!",foot:"❤️ થી ડિજિટલ કંકોત્રી — GreeJa Wedding Studio"}
};

function esc(s){return String(s||"").replace(/[&<>"']/g,function(m){return({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[m]})}
function safeUrl(u){if(!u)return"";var t=u.trim();return(t.startsWith("https://")||t.startsWith("http://"))?t:""}
function formatWa(n){var d=String(n||"").replace(/\D/g,"");if(d.length===10)d="91"+d;return(d.length>=10&&d.length<=15)?d:""}
function hideAll(){["loading-view","config-warning","auth-view","dashboard-view","shloka-gate","guest-view","not-found-view"].forEach(function(id){document.getElementById(id).classList.add("hidden")})}
function ytEmbed(u){var m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);return m?"https://www.youtube.com/embed/"+m[1]+"?enablejsapi=1&playsinline=1&mute=1":null}
function openLightbox(u){document.getElementById("lightbox-img").src=u;document.getElementById("lightbox").classList.remove("hidden")}
function closeLightbox(){document.getElementById("lightbox").classList.add("hidden")}

function playBellSound(){
  try{
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!audioCtx)audioCtx=new AC();
    if(audioCtx.state==="suspended")audioCtx.resume();
    var now=audioCtx.currentTime;
    [{f:440,g:0.24,d:3.2},{f:443,g:0.14,d:3.0},{f:880,g:0.14,d:2.6},{f:1214,g:0.09,d:2.1},{f:1694,g:0.06,d:1.6},{f:2376,g:0.03,d:1.1}].forEach(function(p){
      var osc=audioCtx.createOscillator(),gn=audioCtx.createGain();
      osc.type="sine";osc.frequency.setValueAtTime(p.f,now);
      gn.gain.setValueAtTime(0.001,now);
      gn.gain.linearRampToValueAtTime(p.g,now+0.015);
      gn.gain.exponentialRampToValueAtTime(0.0001,now+p.d);
      osc.connect(gn);gn.connect(audioCtx.destination);
      osc.start(now);osc.stop(now+p.d+0.05);
    });
  }catch(e){}
}

function ringBell(){
  playBellSound();
  var b=document.getElementById("hero-bell");
  if(b){b.classList.remove("ring-now");void b.offsetWidth;b.classList.add("ring-now")}
}
function playSacredDroneOnce(){
  try{
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!audioCtx)audioCtx=new AC();
    if(audioCtx.state==="suspended")audioCtx.resume();
    var now=audioCtx.currentTime;
    [196.00,261.63,329.63,392.00,523.25].forEach(function(f,i){
      var o=audioCtx.createOscillator(),g=audioCtx.createGain();
      o.type=i<2?"triangle":"sine";o.frequency.setValueAtTime(f,now);
      g.gain.setValueAtTime(0.001,now);
      g.gain.linearRampToValueAtTime(0.055/(i+1),now+0.7);
      g.gain.exponentialRampToValueAtTime(0.0001,now+3.9);
      o.connect(g);g.connect(audioCtx.destination);
      o.start(now);o.stop(now+4.0);
    });
  }catch(e){}
}

function playSacredSingingFallback(){
  if(musicMuted)return;
  playSacredDroneOnce();
  if(droneTimer)clearInterval(droneTimer);
  droneTimer=setInterval(function(){if(!musicMuted)playSacredDroneOnce()},3600);
  try{
    if("speechSynthesis"in window&&!window.speechSynthesis.speaking){
      var u=new SpeechSynthesisUtterance("वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ । निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥");
      u.lang="hi-IN";u.rate=0.76;u.pitch=0.92;
      window.speechSynthesis.speak(u);
    }
  }catch(e){}
}

function stopShlokaAudio(){
  if(droneTimer){clearInterval(droneTimer);droneTimer=null}
  try{if(shlokaAudio){shlokaAudio.pause();shlokaAudio.currentTime=0}}catch(e){}
  try{if("speechSynthesis"in window)window.speechSynthesis.cancel()}catch(e){}
  shlokaStarted=false;
}

function playShlokaMusic(forceRestart){
  if(musicMuted)return;
  if(shlokaAudio&&!shlokaAudio.paused&&!forceRestart)return;
  if(forceRestart)stopShlokaAudio();
  shlokaStarted=true;
  var src=customShlokaUrl||"shloka.mp3";
  try{
    shlokaAudio=new Audio(src);
    shlokaAudio.loop=true;
    shlokaAudio.play().catch(function(){playSacredSingingFallback()});
  }catch(e){playSacredSingingFallback()}
}

function updateAudioBtn(){
  var btn=document.getElementById("audio-toggle-btn");
  if(btn)btn.textContent=musicMuted?"🔇":"🔊";
}

function toggleShlokaAudio(){
  musicMuted=!musicMuted;
  if(musicMuted)stopShlokaAudio();
  else playShlokaMusic(true);
  updateAudioBtn();
}

function tapLoadingAudio(){
  musicMuted=false;
  playShlokaMusic(true);
  var lb=document.getElementById("loading-audio-btn");
  if(lb)lb.textContent="🔊 Shloka Playing...";
}

function initThrowableBell(){
  var b=document.getElementById("hero-bell");if(!b||b.dataset.bound)return;
  b.dataset.bound="1";
  var dragging=false,moved=false,sx=0,sy=0,lx=0,ly=0,vx=0,vy=0,bx=0,by=0,raf=0;
  b.addEventListener("pointerdown",function(e){
    e.preventDefault();if(raf)cancelAnimationFrame(raf);
    var rect=b.getBoundingClientRect();
    bx=rect.left;by=rect.top;sx=e.clientX;sy=e.clientY;lx=sx;ly=sy;vx=0;vy=0;
    dragging=true;moved=false;b.setPointerCapture(e.pointerId);
  });
  b.addEventListener("pointermove",function(e){
    if(!dragging)return;
    var dx=e.clientX-lx,dy=e.clientY-ly;
    if(!moved&&(Math.abs(e.clientX-sx)>6||Math.abs(e.clientY-sy)>6)){
      moved=true;b.style.position="fixed";b.style.zIndex="60";b.style.margin="0";
      var ch=document.getElementById("bell-chain");if(ch)ch.style.opacity="0.25";
    }
    if(moved){
      bx+=dx;by+=dy;vx=dx;vy=dy;lx=e.clientX;ly=e.clientY;
      b.style.left=bx+"px";b.style.top=by+"px";
      b.style.transform="rotate("+Math.max(-25,Math.min(25,vx*1.5))+"deg)";
    }
  });
  function release(){
    if(!dragging)return;dragging=false;
    if(!moved){ringBell();return}
    playBellSound();
    var w=b.offsetWidth||70,h=b.offsetHeight||90;
    function step(){
      bx+=vx;by+=vy;vx*=0.94;vy*=0.94;
      var maxX=window.innerWidth-w,maxY=window.innerHeight-h;
      if(bx<0){bx=0;vx=Math.abs(vx)*0.75;if(vx>3)playBellSound()}
      if(bx>maxX){bx=maxX;vx=-Math.abs(vx)*0.75;if(Math.abs(vx)>3)playBellSound()}
      if(by<0){by=0;vy=Math.abs(vy)*0.75;if(vy>3)playBellSound()}
      if(by>maxY){by=maxY;vy=-Math.abs(vy)*0.75;if(Math.abs(vy)>3)playBellSound()}
      b.style.left=bx+"px";b.style.top=by+"px";
      b.style.transform="rotate("+Math.max(-22,Math.min(22,vx*1.4))+"deg)";
      if(Math.abs(vx)>0.4||Math.abs(vy)>0.4)raf=requestAnimationFrame(step);
      else b.style.transform="rotate(0deg)";
    }
    raf=requestAnimationFrame(step);
  }
  b.addEventListener("pointerup",release);
  b.addEventListener("pointercancel",release);
}

function enterInvitation(){
  document.getElementById("shloka-gate").classList.add("hidden");
  document.getElementById("guest-view").classList.remove("hidden");
  updateAudioBtn();
  playShlokaMusic(false);
  initThrowableBell();
  setTimeout(ringBell,120);
  setupVideoAutoPlay();
}

function setupVideoAutoPlay(){
  var v=document.getElementById("g-video-el"), yt=document.getElementById("g-yt-frame");
  var target=v||yt;if(!target||!("IntersectionObserver"in window))return;
  if(vidObs)vidObs.disconnect();
  vidObs=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        stopShlokaAudio();
        if(v){v.muted=true;v.play().catch(function(){})}
        if(yt&&yt.contentWindow){yt.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}',"*")}
      }else{if(v&&!v.paused)v.pause()}
    });
  },{threshold:0.45});
  vidObs.observe(target);
}

function restartVideo(){
  var v=document.getElementById("g-video-el");
  if(v){stopShlokaAudio();v.currentTime=0;v.muted=false;v.play().catch(function(){})}
}
function showSlide(n){
  if(!slideImgs.length)return;
  slideIdx=(n+slideImgs.length)%slideImgs.length;
  slideImgs.forEach(function(im,i){im.classList.toggle("active",i===slideIdx)});
  slideDots.forEach(function(dt,i){dt.classList.toggle("active",i===slideIdx)});
}
function nextSlide(){showSlide(slideIdx+1);resetSlideTimer()}
function resetSlideTimer(){
  if(slideTimer)clearInterval(slideTimer);
  if(slideImgs.length>1)slideTimer=setInterval(function(){showSlide(slideIdx+1)},3500);
}
function setupSlideshow(urls){
  var sec=document.getElementById("g-slide-section"),st=document.getElementById("g-slide-stage"),dt=document.getElementById("g-slide-dots");
  st.innerHTML="";dt.innerHTML="";slideImgs=[];slideDots=[];
  var valid=urls.map(safeUrl).filter(Boolean);
  if(!valid.length){sec.classList.add("hidden");return}
  valid.forEach(function(u,i){
    var im=document.createElement("img");im.src=u;im.loading="lazy";im.className="slide-img"+(i===0?" active":"");
    st.appendChild(im);slideImgs.push(im);
    var dot=document.createElement("span");dot.className="s-dot"+(i===0?" active":"");
    dot.onclick=function(e){e.stopPropagation();showSlide(i);resetSlideTimer()};
    dt.appendChild(dot);slideDots.push(dot);
  });
  sec.classList.remove("hidden");resetSlideTimer();
}

function startCountdown(dateStr,L){
  var box=document.getElementById("g-countdown");if(!box)return;
  if(cdTimer)clearInterval(cdTimer);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(dateStr||"")){box.classList.add("hidden");return}
  var pts=dateStr.split("-"),target=new Date(Number(pts[0]),Number(pts[1])-1,Number(pts[2]),0,0,0).getTime();
  box.classList.remove("hidden");
  function tick(){
    var diff=target-Date.now();
    if(diff<=0){box.innerHTML='<div class="cd-msg">'+(diff>-86400000?L.today:L.married)+'</div>';if(cdTimer)clearInterval(cdTimer);return}
    var vals=[Math.floor(diff/86400000),Math.floor((diff%86400000)/3600000),Math.floor((diff%3600000)/60000),Math.floor((diff%60000)/1000)];
    box.innerHTML=vals.map(function(v,i){return'<div class="cd-box"><b>'+(v<10?"0"+v:v)+'</b><span>'+L.cd[i]+'</span></div>'}).join("");
  }
  tick();cdTimer=setInterval(tick,1000);
}

function renderGuestView(data){
  hideAll();
  if(!data){if(_guestFetchError)document.getElementById("not-found-reason").textContent="Could not load ("+_guestFetchError+").";document.getElementById("not-found-view").classList.remove("hidden");return}
  var p=(data.theme_color||"royal-maroon|en").split("|"),did=DESIGNS.some(function(x){return x.id===p[0]})?p[0]:"royal-maroon",lang=p[1]==="gu"?"gu":"en",L=GL[lang],family=(p[4]||"").trim();
  var allImgs=Array.isArray(data.gallery_urls)?data.gallery_urls:[];
  var shlokaItem=allImgs.find(function(u){return u.indexOf("shloka::")===0});
  customShlokaUrl=shlokaItem?safeUrl(shlokaItem.slice(8)):"";
  if(customShlokaUrl&&shlokaStarted&&!musicMuted)playShlokaMusic(true);

  var gv=document.getElementById("guest-view"),gate=document.getElementById("shloka-gate");
  gv.className="gv-page theme-"+did+(lang==="gu"?" lang-gu":"");
  gate.className="gate-wrap theme-"+did+(lang==="gu"?" lang-gu":"");
  gate.classList.remove("hidden");

  document.getElementById("gate-family").textContent=family;document.getElementById("gate-family").classList.toggle("hidden",!family);
  document.getElementById("gate-welcome-default").textContent=L.welDefault;
  document.getElementById("gate-enter-btn").textContent=L.enter;
  document.title=data.bride_name+" "+L.weds+" "+data.groom_name;

  document.getElementById("g-blessing").textContent=L.blessing;
  document.getElementById("g-bell-tip").textContent=L.bellTip;
  document.getElementById("g-family-top").textContent=family;document.getElementById("g-family-top").classList.toggle("hidden",!family);
  document.getElementById("g-welcome-default").textContent=L.welDefault;
  document.getElementById("g-subtitle").textContent=L.sub;
  document.getElementById("g-couple-names").textContent=data.bride_name+" "+L.weds+" "+data.groom_name;
  document.getElementById("g-wedding-date").textContent=data.wedding_date||"";
  document.getElementById("g-footer").innerHTML=L.foot+'<br/><a href="tel:+917069505312" style="color:inherit;font-weight:700;text-decoration:none;display:inline-block;margin-top:6px">📞 +91 7069505312</a>';
  startCountdown(p[2],L);

  if(data.welcome_message){document.getElementById("g-welcome-label").textContent=L.wel;document.getElementById("g-welcome-text").textContent=data.welcome_message;document.getElementById("g-welcome-card").classList.remove("hidden")}
  if(Array.isArray(data.events)&&data.events.length){
    document.getElementById("g-events-title").textContent=L.ev;var el=document.getElementById("g-events-list");el.innerHTML="";
    data.events.forEach(function(ev){var d=document.createElement("div");d.className="gv-event";d.innerHTML='<h3 style="margin:0;color:var(--ac);font-size:17px">'+esc(ev.name)+'</h3>'+(ev.time?'<p style="margin:4px 0 0;font-size:12px;font-weight:700;color:var(--hd)">'+esc(ev.time)+'</p>':"")+(ev.details?'<p style="margin:4px 0 0;font-size:12px;opacity:.85">'+esc(ev.details)+'</p>':"");el.appendChild(d)});
    document.getElementById("g-events-card").classList.remove("hidden");
  }
  var mu=safeUrl(data.venue_map_url);
  if(data.venue_name||mu){document.getElementById("g-venue-title").textContent=L.ven;document.getElementById("g-venue-full").textContent=data.venue_name||"";if(mu){var b=document.getElementById("g-map-btn");b.textContent=L.map;b.href=mu;b.classList.remove("hidden")}document.getElementById("g-venue-card").classList.remove("hidden")}
  var cu=safeUrl(data.card_url);
  if(cu){document.getElementById("g-card-title").textContent=L.card;document.getElementById("g-card-container").innerHTML=cu.toLowerCase().split("?")[0].endsWith(".pdf")?'<a href="'+esc(cu)+'" target="_blank" class="gv-btn">'+L.pdf+'</a>':'<img src="'+esc(cu)+'" loading="lazy" onclick="openLightbox(\''+esc(cu)+'\')" style="width:100%;border-radius:14px;cursor:pointer;margin-bottom:8px" /><a href="'+esc(cu)+'" target="_blank" download style="color:var(--ac);font-size:12px;font-weight:700">'+L.full+'</a>';document.getElementById("g-card-section").classList.remove("hidden")}
  var vu=safeUrl(data.video_url);
  if(vu){
    document.getElementById("g-video-title").textContent=L.vid;var yt=ytEmbed(vu),vc=document.getElementById("g-video-container");
    if(yt){vc.innerHTML='<div class="gv-vbox"><iframe id="g-yt-frame" src="'+yt+'" loading="lazy" allow="autoplay;encrypted-media" allowfullscreen></iframe></div>'}
    else if(/\.(mp4|webm|mov)(\?|$)/i.test(vu)){vc.innerHTML='<video id="g-video-el" src="'+esc(vu)+'" controls playsinline muted preload="metadata" onclick="restartVideo()" ontouchend="restartVideo()" style="width:100%;border-radius:14px;background:#000;cursor:pointer"></video><p style="font-size:11px;opacity:.7;margin:6px 0 0">'+L.tapRestart+'</p>'}
    else{vc.innerHTML='<a href="'+esc(vu)+'" target="_blank" class="gv-btn">'+L.wvid+'</a>'}
    document.getElementById("g-video-section").classList.remove("hidden");
  }
  var slides=allImgs.filter(function(u){return u.indexOf("slide::")===0}).map(function(u){return u.slice(7)});
  var photos=allImgs.filter(function(u){return u.indexOf("slide::")!==0&&u.indexOf("shloka::")!==0});
  document.getElementById("g-slide-title").textContent=L.slideT;document.getElementById("g-slide-tip").textContent=L.slideTip;
  setupSlideshow(slides);
  if(photos.length){
    document.getElementById("g-gallery-title").textContent=L.gal;var gg=document.getElementById("g-gallery-grid");gg.innerHTML="";
    photos.forEach(function(u){var s=safeUrl(u);if(!s)return;var im=document.createElement("img");im.src=s;im.loading="lazy";im.onclick=function(){openLightbox(s)};gg.appendChild(im)});
    document.getElementById("g-gallery-section").classList.remove("hidden");
  }
  var wa=formatWa(p[3]);
  if(wa){
    document.getElementById("g-rsvp-title").textContent=L.rsvpT;document.getElementById("g-rsvp-sub").textContent=L.rsvpS;
    var rb=document.getElementById("g-rsvp-btn");rb.textContent=L.rsvpB;
    var msg=lang==="gu"?("નમસ્તે! "+data.bride_name+" અને "+data.groom_name+" ને લગ્નની ખૂબ ખૂબ શુભેચ્છાઓ! અમને આપની ડિજિટલ કંકોત્રી મળી છે અને અમે અવશ્ય પધારીશું. 🎉"):("Hello! Congratulations to "+data.bride_name+" & "+data.groom_name+"! We received your wedding invitation and are excited to attend! 🎉");
    rb.href="https://wa.me/"+wa+"?text="+encodeURIComponent(msg);
    document.getElementById("g-rsvp-card").classList.remove("hidden");
  }
}

if(typeof _inviteSlug!=="undefined"&&_inviteSlug){
  try{playShlokaMusic(false)}catch(e){}
  var _lv=document.getElementById("loading-view");
  if(_lv)_lv.addEventListener("pointerdown",function(){tapLoadingAudio()},{once:true});
    }
