var cdTimer=null;
var DESIGNS=[
  {id:"kankotri",name:"Kankotri Classic",gu:"શુભ કંકોત્રી",bg:"linear-gradient(90deg,#991b1b,#d97706)"},
  {id:"royal-maroon",name:"Royal Rajwadi",gu:"રોયલ રજવાડી",bg:"linear-gradient(90deg,#4c0519,#be123c)"},
  {id:"emerald-gold",name:"Mehendi Emerald",gu:"મહેંદી લીલો",bg:"linear-gradient(90deg,#064e3b,#059669)"},
  {id:"blush-rose",name:"Pastel Floral",gu:"પિંક ફ્લોરલ",bg:"linear-gradient(90deg,#9d174d,#ec4899)"},
  {id:"midnight-gold",name:"Midnight Velvet",gu:"મિડનાઇટ ગોલ્ડ",bg:"linear-gradient(90deg,#0f172a,#d97706)"}
];
var GL={
  en:{blessing:"",sub:"We Are Getting Married",weds:"&",wel:"Invitation",ev:"Wedding Celebrations",ven:"Venue",map:"Open in Google Maps ↗",card:"Official Wedding Card",pdf:"View / Download Card (PDF) ↗",full:"Open Full Card ↗",vid:"Our Wedding Film",wvid:"Watch Wedding Film ↗",gal:"Memories Gallery",rsvpT:"RSVP / Confirm Attendance",rsvpS:"Let the family know you're coming!",rsvpB:"💬 Confirm on WhatsApp",cd:["Days","Hrs","Min","Sec"],today:"🎉 Today is the Wedding Day!",married:"✨ Happily Married!",foot:"Crafted with ❤️ by GreeJa Wedding Studio"},
  gu:{blessing:"॥ શ્રી ગણેશાય નમઃ ॥",sub:"શુભ લગ્ન આમંત્રણ",weds:"સંગ",wel:"સ્નેહભર્યું આમંત્રણ",ev:"માંગલિક પ્રસંગો",ven:"શુભ સ્થળ",map:"ગૂગલ મેપ્સમાં રસ્તો જુઓ ↗",card:"લગ્ન કંકોત્રી",pdf:"લગ્ન કંકોત્રી જુઓ (PDF) ↗",full:"પૂરી કંકોત્રી જુઓ ↗",vid:"અમારો લગ્ન વિડીયો",wvid:"વિડીયો જુઓ ↗",gal:"યાદગાર ફોટો ગેલેરી",rsvpT:"આપશ્રીની ઉપસ્થિતિ જણાવશો",rsvpS:"પરિવારને WhatsApp પર શુભેચ્છા / હાજરી જણાવો",rsvpB:"💬 WhatsApp પર હાજરી જણાવો",cd:["દિવસ","કલાક","મિનિટ","સેકન્ડ"],today:"🎉 આજે શુભ લગ્ન દિવસ છે!",married:"✨ શુભ લગ્ન સંપન્ન!",foot:"❤️ થી ડિજિટલ કંકોત્રી — GreeJa Wedding Studio"}
};

function esc(s){return String(s||"").replace(/[&<>"']/g,function(m){return({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[m]})}
function safeUrl(u){if(!u)return"";var t=u.trim();return(t.startsWith("https://")||t.startsWith("http://"))?t:""}
function formatWa(n){var d=String(n||"").replace(/\D/g,"");if(d.length===10)d="91"+d;return(d.length>=10&&d.length<=15)?d:""}
function hideAll(){["loading-view","config-warning","auth-view","dashboard-view","guest-view","not-found-view"].forEach(function(id){document.getElementById(id).classList.add("hidden")})}
function ytEmbed(u){var m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);return m?"https://www.youtube.com/embed/"+m[1]:null}
function openLightbox(u){document.getElementById("lightbox-img").src=u;document.getElementById("lightbox").classList.remove("hidden")}
function closeLightbox(){document.getElementById("lightbox").classList.add("hidden")}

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
  var p=(data.theme_color||"royal-maroon|en").split("|"),did=DESIGNS.some(function(x){return x.id===p[0]})?p[0]:"royal-maroon",lang=p[1]==="gu"?"gu":"en",L=GL[lang];
  var gv=document.getElementById("guest-view");gv.className="gv-page theme-"+did;gv.classList.remove("hidden");
  document.title=data.bride_name+" "+L.weds+" "+data.groom_name;
  document.getElementById("g-blessing").textContent=L.blessing;document.getElementById("g-subtitle").textContent=L.sub;
  document.getElementById("g-couple-names").textContent=data.bride_name+" "+L.weds+" "+data.groom_name;
  document.getElementById("g-wedding-date").textContent=data.wedding_date||"";document.getElementById("g-venue-short").textContent=data.venue_name||"";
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
  if(vu){document.getElementById("g-video-title").textContent=L.vid;var yt=ytEmbed(vu);document.getElementById("g-video-container").innerHTML=yt?'<div class="gv-vbox"><iframe src="'+yt+'" loading="lazy" allowfullscreen></iframe></div>':(/\.(mp4|webm|mov)(\?|$)/i.test(vu)?'<video src="'+esc(vu)+'" controls playsinline preload="metadata" style="width:100%;border-radius:14px;background:#000"></video>':'<a href="'+esc(vu)+'" target="_blank" class="gv-btn">'+L.wvid+'</a>');document.getElementById("g-video-section").classList.remove("hidden")}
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
