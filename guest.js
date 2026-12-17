var cdTimer=null, audioCtx=null, shlokaAudio=null, vidObs=null, currentGuestLang="en";
var DESIGNS=[
  {id:"kankotri",name:"Kankotri Classic",gu:"શુભ કંકોત્રી",bg:"linear-gradient(90deg,#991b1b,#d97706)"},
  {id:"royal-maroon",name:"Royal Rajwadi",gu:"રોયલ રજવાડી",bg:"linear-gradient(90deg,#4c0519,#be123c)"},
  {id:"emerald-gold",name:"Mehendi Emerald",gu:"મહેંદી લીલો",bg:"linear-gradient(90deg,#064e3b,#059669)"},
  {id:"blush-rose",name:"Pastel Floral",gu:"પિંક ફ્લોરલ",bg:"linear-gradient(90deg,#9d174d,#ec4899)"},
  {id:"midnight-gold",name:"Midnight Velvet",gu:"મિડનાઇટ ગોલ્ડ",bg:"linear-gradient(90deg,#0f172a,#d97706)"}
];
var GL={
  en:{blessing:"",sub:"We Are Getting Married",weds:"&",wel:"Invitation",ev:"Wedding Celebrations",ven:"Venue",map:"Open in Google Maps ↗",card:"Official Wedding Card",pdf:"View / Download Card (PDF) ↗",full:"Open Full Card ↗",vid:"Our Wedding Film",wvid:"Watch Wedding Film ↗",tapRestart:"Tap video to restart from beginning",gal:"Memories Gallery",rsvpT:"RSVP / Confirm Attendance",rsvpS:"Let the family know you're coming!",rsvpB:"💬 Confirm on WhatsApp",enter:"🔔 Tap to Enter Celebration",bellTip:"Tap Bell",cd:["Days","Hrs","Min","Sec"],today:"🎉 Today is the Wedding Day!",married:"✨ Happily Married!",foot:"Crafted with ❤️ by GreeJa Wedding Studio"},
  gu:{blessing:"॥ શ્રી ગણેશાય નમઃ ॥",sub:"શુભ લગ્ન આમંત્રણ",weds:"સંગ",wel:"સ્નેહભર્યું આમંત્રણ",ev:"માંગલિક પ્રસંગો",ven:"શુભ સ્થળ",map:"ગૂગલ મેપ્સમાં રસ્તો જુઓ ↗",card:"લગ્ન કંકોત્રી",pdf:"લગ્ન કંકોત્રી જુઓ (PDF) ↗",full:"પૂરી કંકોત્રી જુઓ ↗",vid:"અમારો લગ્ન વિડીયો",wvid:"વિડીયો જુઓ ↗",tapRestart:"ફરીથી શરૂ કરવા વિડીયો પર ટચ કરો",gal:"યાદગાર ફોટો ગેલેરી",rsvpT:"આપશ્રીની ઉપસ્થિતિ જણાવશો",rsvpS:"પરિવારને WhatsApp પર શુભેચ્છા / હાજરી જણાવો",rsvpB:"💬 WhatsApp પર હાજરી જણાવો",enter:"🔔 આમંત્રણ ખોલો",bellTip:"ઘંટડી વગાડો",cd:["દિવસ","કલાક","મિનિટ","સેકન્ડ"],today:"🎉 આજે શુભ લગ્ન દિવસ છે!",married:"✨ શુભ લગ્ન સંપન્ન!",foot:"❤️ થી ડિજિટલ કંકોત્રી — GreeJa Wedding Studio"}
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
    [523.25,1046.5,1567.98,2093].forEach(function(freq,idx){
      var osc=audioCtx.createOscillator(),g=audioCtx.createGain();
      osc.type="sine";osc.frequency.setValueAtTime(freq,now);
      g.gain.setValueAtTime(0.22/(idx+1),now);
      g.gain.exponentialRampToValueAtTime(0.0001,now+2.4);
      osc.connect(g);g.connect(audioCtx.destination);
      osc.start(now);osc.stop(now+2.5);
    });
  }catch(e){}
}

function ringBell(){
  playBellSound();
  var b=document.getElementById("hero-bell");
  if(b){b.classList.remove("ring-now");void b.offsetWidth;b.classList.add("ring-now")}
}

function stopShlokaVoice(){
  try{if(shlokaAudio){shlokaAudio.pause();shlokaAudio.currentTime=0}}catch(e){}
  try{if(window.speechSynthesis)window.speechSynthesis.cancel()}catch(e){}
}

function playShlokaVoice(){
  try{
    shlokaAudio=new Audio("shloka.mp3");
    shlokaAudio.play().catch(function(){
      if(window.speechSynthesis){
        window.speechSynthesis.cancel();
        var u=new SpeechSynthesisUtterance("वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥");
        u.lang="hi-IN";u.rate=0.82;u.pitch=0.95;
        window.speechSynthesis.speak(u);
      }
    });
  }catch(e){}
}

function enterInvitation(){
  playBellSound();
  playShlokaVoice();
  document.getElementById("shloka-gate").classList.add("hidden");
  document.getElementById("guest-view").classList.remove("hidden");
  setupVideoAutoPlay();
}

function setupVideoAutoPlay(){
  var v=document.getElementById("g-video-el"), yt=document.getElementById("g-yt-frame");
  var target=v||yt;if(!target||!("IntersectionObserver"in window))return;
  if(vidObs)vidObs.disconnect();
  vidObs=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        stopShlokaVoice();
        if(v){v.muted=true;v.play().catch(function(){})}
        if(yt&&yt.contentWindow){yt.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}',"*")}
      }else{
        if(v&&!v.paused)v.pause();
      }
    });
  },{threshold:0.45});
  vidObs.observe(target);
}

function restartVideo(){
  var v=document.getElementById("g-video-el");
  if(v){stopShlokaVoice();v.currentTime=0;v.muted=false;v.play().catch(function(){})}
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
  currentGuestLang=lang;
  var gv=document.getElementById("guest-view");
  gv.className="gv-page theme-"+did+(lang==="gu"?" lang-gu":"");
  var gate=document.getElementById("shloka-gate");
  gate.className="gate-wrap theme-"+did+(lang==="gu"?" lang-gu":"");
  gate.classList.remove("hidden");

  document.getElementById("gate-family").textContent=family;
  document.getElementById("gate-family").classList.toggle("hidden",!family);
  document.getElementById("gate-enter-btn").textContent=L.enter;
  document.title=data.bride_name+" "+L.weds+" "+data.groom_name;

  document.getElementById("g-blessing").textContent=L.blessing;
  document.getElementById("g-subtitle").textContent=L.sub;
  document.getElementById("g-bell-tip").textContent=L.bellTip;
  document.getElementById("g-couple-names").textContent=data.bride_name+" "+L.weds+" "+data.groom_name;
  document.getElementById("g-family-top").textContent=family;
  document.getElementById("g-family-top").classList.toggle("hidden",!family);
  document.getElementById("g-wedding-date").textContent=data.wedding_date||"";
  document.getElementById("g-venue-short").textContent=data.venue_name||"";
  document.getElementById("g-footer").textContent=L.foot;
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
    document.getElementById("g-video-title").textContent=L.vid;
    var yt=ytEmbed(vu), vc=document.getElementById("g-video-container");
    if(yt){vc.innerHTML='<div class="gv-vbox"><iframe id="g-yt-frame" src="'+yt+'" loading="lazy" allow="autoplay;encrypted-media" allowfullscreen></iframe></div>'}
    else if(/\.(mp4|webm|mov)(\?|$)/i.test(vu)){vc.innerHTML='<video id="g-video-el" src="'+esc(vu)+'" controls playsinline muted preload="metadata" onclick="restartVideo()" ontouchend="restartVideo()" style="width:100%;border-radius:14px;background:#000;cursor:pointer"></video><p style="font-size:11px;opacity:.7;margin:6px 0 0">'+L.tapRestart+'</p>'}
    else{vc.innerHTML='<a href="'+esc(vu)+'" target="_blank" class="gv-btn">'+L.wvid+'</a>'}
    document.getElementById("g-video-section").classList.remove("hidden");
  }
  if(Array.isArray(data.gallery_urls)&&data.gallery_urls.length){
    document.getElementById("g-gallery-title").textContent=L.gal;var gg=document.getElementById("g-gallery-grid");gg.innerHTML="";
    data.gallery_urls.forEach(function(u){var s=safeUrl(u);if(!s)return;var im=document.createElement("img");im.src=s;im.loading="lazy";im.onclick=function(){openLightbox(s)};gg.appendChild(im)});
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
