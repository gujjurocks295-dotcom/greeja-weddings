var sb=null, currentUser=null, currentCardUrl="", currentGalleryUrls=[], selectedDesign="kankotri", selectedInviteLang="en", dashLang="en";
var DESIGNS=[
  {id:"kankotri",name:"Kankotri Classic",gu:"શુભ કંકોત્રી",bg:"linear-gradient(90deg,#991b1b,#d97706)"},
  {id:"royal-maroon",name:"Royal Rajwadi",gu:"રોયલ રજવાડી",bg:"linear-gradient(90deg,#4c0519,#be123c)"},
  {id:"emerald-gold",name:"Mehendi Emerald",gu:"મહેંદી લીલો",bg:"linear-gradient(90deg,#064e3b,#059669)"},
  {id:"blush-rose",name:"Pastel Floral",gu:"પિંક ફ્લોરલ",bg:"linear-gradient(90deg,#9d174d,#ec4899)"},
  {id:"midnight-gold",name:"Midnight Velvet",gu:"મિડનાઇટ ગોલ્ડ",bg:"linear-gradient(90deg,#0f172a,#d97706)"}
];
var GL={
  en:{blessing:"",sub:"We Are Getting Married",weds:"&",wel:"Invitation",ev:"Wedding Celebrations",ven:"Venue",map:"Open in Google Maps ↗",card:"Official Wedding Card",pdf:"View / Download Card (PDF) ↗",full:"Open Full Card ↗",vid:"Our Wedding Film",wvid:"Watch Wedding Film ↗",gal:"Memories Gallery",foot:"Crafted with ❤️ by GreeJa Wedding Studio"},
  gu:{blessing:"॥ શ્રી ગણેશાય નમઃ ॥",sub:"શુભ લગ્ન આમંત્રણ",weds:"સંગ",wel:"સ્નેહભર્યું આમંત્રણ",ev:"માંગલિક પ્રસંગો",ven:"શુભ સ્થળ",map:"ગૂગલ મેપ્સમાં રસ્તો જુઓ ↗",card:"લગ્ન કંકોત્રી",pdf:"લગ્ન કંકોત્રી જુઓ (PDF) ↗",full:"પૂરી કંકોત્રી જુઓ ↗",vid:"અમારો લગ્ન વિડીયો",wvid:"વિડીયો જુઓ ↗",gal:"યાદગાર ફોટો ગેલેરી",foot:"❤️ થી ડિજિટલ કંકોત્રી — GreeJa Wedding Studio"}
};
var DL={
  en:{qr:"Your Guest Invitation Link",s1:"1. Couple & Design",b:"Bride Name *",g:"Groom Name *",sl:"Link Name (English) *",dt:"Wedding Date(s)",il:"Guest Language (કંકોત્રીની ભાષા)",ds:"Choose Design",wl:"Welcome Note",s2:"2. Venue & Map",vn:"Venue Name & City",mp:"Google Maps Link",s3:"3. Wedding Functions",s4:"4. Card, Video & Photos",cu:"Invitation Card (Image / PDF)",vu:"YouTube Link or Short Video (Max 45MB)",gu:"Photo Gallery (Auto-compressed)",sv:"Save & Update Wedding Website",lo:"Log Out"},
  gu:{qr:"તમારી ડિજિટલ કંકોત્રી લિંક",s1:"૧. વર-કન્યા અને ડિઝાઇન",b:"કન્યાનું નામ *",g:"વરરાજાનું નામ *",sl:"લિંકનું નામ (અંગ્રેજીમાં) *",dt:"શુભ તારીખ",il:"કંકોત્રીની ભાષા",ds:"ડિઝાઇન પસંદ કરો",wl:"આમંત્રણ સંદેશ",s2:"૨. શુભ સ્થળ",vn:"સ્થળનું નામ અને શહેર",mp:"ગૂગલ મેપ્સ લિંક",s3:"૩. માંગલિક પ્રસંગો",s4:"૪. કંકોત્રી, વિડીયો અને ફોટા",cu:"લગ્ન કંકોત્રી (ફોટો / PDF)",vu:"YouTube લિંક અથવા વિડીયો",gu:"ફોટો ગેલેરી",sv:"સેવ કરો અને અપડેટ કરો",lo:"લૉગ આઉટ"}
};

function setStatus(t){var el=document.getElementById("loading-status");if(el)el.textContent=t}
function showToast(m,err){var t=document.getElementById("toast");t.textContent=m;t.style.background=err?"#dc2626":"#1c1917";t.classList.remove("hidden");setTimeout(function(){t.classList.add("hidden")},3500)}
function esc(s){return String(s||"").replace(/[&<>"']/g,function(m){return({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[m]})}
function safeUrl(u){if(!u)return"";var t=u.trim();return(t.startsWith("https://")||t.startsWith("http://"))?t:""}
function slugify(t){return(t||"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")}
function hideAll(){["loading-view","config-warning","auth-view","dashboard-view","guest-view","not-found-view"].forEach(function(id){document.getElementById(id).classList.add("hidden")})}
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement("script"),d=false;setTimeout(function(){if(!d){d=true;rej(new Error("Timeout"))}},10000);s.src=src;s.onload=function(){if(!d){d=true;res()}};s.onerror=function(){if(!d){d=true;rej(new Error("Load error"))}};document.head.appendChild(s)})}
async function loadFallback(urls){for(var i=0;i<urls.length;i++){try{await loadScript(urls[i]);return true}catch(e){}}return false}

async function compressImg(file){
  if(!file.type.startsWith("image/")||file.type.includes("gif")||file.size<250*1024)return file;
  try{
    var bmp=await createImageBitmap(file),w=bmp.width,h=bmp.height,m=1280;
    if(w>m||h>m){if(w>h){h=Math.round(h*m/w);w=m}else{w=Math.round(w*m/h);h=m}}
    var c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(bmp,0,0,w,h);
    var b=await new Promise(function(r){c.toBlob(r,"image/jpeg",.8)});
    return b?new File([b],file.name.replace(/\.[^.]+$/,".jpg"),{type:"image/jpeg"}):file;
  }catch(e){return file}
}

async function initApp(){
  if(!SUPABASE_KEY||SUPABASE_KEY==="PASTE_YOUR_PUBLISHABLE_KEY_HERE"){hideAll();document.getElementById("config-warning").classList.remove("hidden");return}
  if(_inviteSlug){setStatus("Opening invitation...");var rows=await _guestFetchPromise;renderGuestView(Array.isArray(rows)&&rows.length?rows[0]:null);return}
  setStatus("Connecting to dashboard...");
  var ok=await loadFallback(["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2","https://unpkg.com/@supabase/supabase-js@2"]);
  if(!ok||!window.supabase){showFatal("Database library blocked on your network.");return}
  await loadFallback(["https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js","https://cdn.jsdelivr.net/npm/qrious@4.0.2/dist/qrious.min.js"]);
  setStatus("Checking session...");
  sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  var r=await sb.auth.getSession();
  if(r.data&&r.data.session&&r.data.session.user){currentUser=r.data.session.user;await loadDashboard()}
  else{hideAll();document.getElementById("auth-view").classList.remove("hidden")}
}

function setDashLang(l){
  dashLang=l;var d=DL[l];
  document.getElementById("dash-lang-en").className=l==="en"?"btn btn-dark":"btn btn-soft";
  document.getElementById("dash-lang-gu").className=l==="gu"?"btn btn-dark":"btn btn-soft";
  document.getElementById("lbl-qr-title").textContent=d.qr;document.getElementById("sec-1-title").textContent=d.s1;
  document.getElementById("lbl-bride").textContent=d.b;document.getElementById("lbl-groom").textContent=d.g;
  document.getElementById("lbl-slug").textContent=d.sl;document.getElementById("lbl-date").textContent=d.dt;
  document.getElementById("lbl-invite-lang").textContent=d.il;document.getElementById("lbl-design").textContent=d.ds;
  document.getElementById("lbl-welcome").textContent=d.wl;document.getElementById("sec-2-title").textContent=d.s2;
  document.getElementById("lbl-venue").textContent=d.vn;document.getElementById("lbl-map").textContent=d.mp;
  document.getElementById("sec-3-title").textContent=d.s3;document.getElementById("sec-4-title").textContent=d.s4;
  document.getElementById("lbl-card-upload").textContent=d.cu;document.getElementById("lbl-video-upload").textContent=d.vu;
  document.getElementById("lbl-gallery-upload").textContent=d.gu;document.getElementById("save-btn").textContent=d.sv;
  document.getElementById("btn-logout").textContent=d.lo;renderDesigns();
}

function selectInviteLang(l){selectedInviteLang=l;document.getElementById("inv-lang-en").className="d-btn"+(l==="en"?" active":"");document.getElementById("inv-lang-gu").className="d-btn"+(l==="gu"?" active":"")}
function selectDesign(id){selectedDesign=id;renderDesigns()}
function renderDesigns(){
  var b=document.getElementById("design-picker");b.innerHTML="";
  DESIGNS.forEach(function(d){
    var btn=document.createElement("button");btn.type="button";btn.className="d-btn"+(selectedDesign===d.id?" active":"");
    btn.onclick=function(){selectDesign(d.id)};
    btn.innerHTML='<div class="swatch" style="background:'+d.bg+'"></div><div style="font-size:12px;font-weight:700">'+(dashLang==="gu"?d.gu:d.name)+'</div><div style="font-size:10px;color:#78716c">'+(dashLang==="gu"?d.name:d.gu)+'</div>';
    b.appendChild(btn);
  });
}
function loadGujaratiPreset(){
  document.getElementById("events-container").innerHTML="";
  addEventRow("મંડપ મુહૂર્ત અને હલ્દી","સવારે ૯:૩૦ કલાકે","પીળા વસ્ત્રોમાં પધારશો");
  addEventRow("મહેંદી અને રાસ-ગરબા","રાત્રે ૮:૦૦ કલાકે","પરંપરાગત પરિધાન");
  addEventRow("જાન પ્રસ્થાન અને હસ્તમેળાપ","બપોરે ૧૨:૩૯ કલાકે","ભોજન સમારંભ સાથે");
  showToast("ગુજરાતી પ્રસંગો ઉમેરાયા!");
}

document.getElementById("login-form").addEventListener("submit",async function(e){
  e.preventDefault();var btn=document.getElementById("login-btn"),eb=document.getElementById("login-error");
  eb.classList.add("hidden");btn.disabled=true;btn.textContent="Signing in...";
  var r=await sb.auth.signInWithPassword({email:document.getElementById("login-email").value.trim(),password:document.getElementById("login-password").value});
  btn.disabled=false;btn.textContent="Sign In to Dashboard";
  if(r.error){eb.textContent=r.error.message;eb.classList.remove("hidden");return}
  currentUser=r.data.user;await loadDashboard();
});
async function handleLogout(){await sb.auth.signOut();currentUser=null;hideAll();document.getElementById("auth-view").classList.remove("hidden")}

async function loadDashboard(){
  hideAll();document.getElementById("dashboard-view").classList.remove("hidden");
  document.getElementById("user-email-label").textContent=currentUser.email;
  var r=await sb.from("weddings").select("*").eq("user_id",currentUser.id).maybeSingle();
  if(r.error){showToast("Error: "+r.error.message,true);return}
  var data=r.data;document.getElementById("events-container").innerHTML="";
  if(data){
    document.getElementById("bride-name").value=data.bride_name||"";
    document.getElementById("groom-name").value=data.groom_name||"";
    document.getElementById("slug-input").value=data.slug||"";
    document.getElementById("wedding-date").value=data.wedding_date||"";
    document.getElementById("welcome-message").value=data.welcome_message||"";
    document.getElementById("venue-name").value=data.venue_name||"";
    document.getElementById("venue-map-url").value=data.venue_map_url||"";
    document.getElementById("video-url-input").value=data.video_url||"";
    var p=(data.theme_color||"kankotri|en").split("|");
    selectedDesign=DESIGNS.some(function(x){return x.id===p[0]})?p[0]:"royal-maroon";
    selectInviteLang(p[1]==="gu"?"gu":"en");
    currentCardUrl=data.card_url||"";currentGalleryUrls=Array.isArray(data.gallery_urls)?data.gallery_urls:[];
    var evs=Array.isArray(data.events)?data.events:[];
    if(evs.length)evs.forEach(function(ev){addEventRow(ev.name,ev.time,ev.details)});else addEventRow("Haldi Ceremony","","");
    updateQR(data.slug);
  }else{selectedDesign="kankotri";selectInviteLang("en");addEventRow("Haldi Ceremony","","");addEventRow("Wedding Ceremony","","");updateQR("")}
  renderDesigns();renderCardStatus();renderVideoStatus();renderGalleryGrid();
}

function invUrl(slug){return window.location.origin+window.location.pathname+"?invite="+encodeURIComponent(slug)}
function updateQR(slug){
  var c=document.getElementById("qr-canvas"),ub=document.getElementById("live-invite-url"),pb=document.getElementById("preview-link-btn"),ph=document.getElementById("qr-placeholder-text");
  if(!slug){c.classList.add("hidden");ph.classList.remove("hidden");ub.textContent="Save details below";pb.style.opacity=".4";return}
  var u=invUrl(slug);c.classList.remove("hidden");ph.classList.add("hidden");ub.textContent=u;pb.href=u;pb.style.opacity="1";
  if(window.QRious)new QRious({element:c,value:u,size:600,padding:32,level:"H",background:"#ffffff",foreground:"#1c1917"});
}
function downloadQR(){var s=slugify(document.getElementById("slug-input").value);if(!s)return showToast("Save first!",true);var a=document.createElement("a");a.download="wedding-qr-"+s+".png";a.href=document.getElementById("qr-canvas").toDataURL("image/png");a.click()}
function copyInviteLink(){var s=slugify(document.getElementById("slug-input").value);if(!s)return showToast("Save first!",true);navigator.clipboard.writeText(invUrl(s));showToast("Link copied!")}
function addEventRow(n,t,d){
  var div=document.createElement("div");div.className="ev-item";
  div.innerHTML='<button type="button" onclick="this.parentElement.remove()" style="position:absolute;top:10px;right:10px;border:0;background:none;color:#dc2626;font-size:11px;font-weight:700">Remove</button><input class="inp ev-name" placeholder="Function Name" style="margin-bottom:6px;padding-right:64px" value="'+esc(n||"")+'" /><div class="row2"><input class="inp ev-time" placeholder="Date & Time" value="'+esc(t||"")+'" /><input class="inp ev-details" placeholder="Note / Dress Code" value="'+esc(d||"")+'" /></div>';
  document.getElementById("events-container").appendChild(div);
}
function collectEvents(){var l=[];document.querySelectorAll("#events-container .ev-item").forEach(function(r){var n=r.querySelector(".ev-name").value.trim(),t=r.querySelector(".ev-time").value.trim(),d=r.querySelector(".ev-details").value.trim();if(n)l.push({name:n,time:t,details:d})});return l}

async function uploadBucket(raw,pref,comp){
  var f=comp?await compressImg(raw):raw;if(f.size>48*1024*1024)throw new Error("Max 48MB");
  var ext=f.name.split(".").pop().toLowerCase()||"bin",path=currentUser.id+"/"+pref+"-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)+"."+ext;
  var u=await sb.storage.from("wedding-media").upload(path,f,{upsert:true});if(u.error)throw u.error;
  return sb.storage.from("wedding-media").getPublicUrl(path).data.publicUrl;
}
async function uploadCardFile(inp){var f=inp.files[0];if(!f)return;document.getElementById("card-status").textContent="Uploading...";try{currentCardUrl=await uploadBucket(f,"card",true);renderCardStatus();showToast("Uploaded! Tap Save.")}catch(e){document.getElementById("card-status").textContent=e.message;showToast(e.message,true)}}
async function uploadVideoFile(inp){var f=inp.files[0];if(!f)return;document.getElementById("video-status").textContent="Uploading...";try{document.getElementById("video-url-input").value=await uploadBucket(f,"video",false);renderVideoStatus();showToast("Uploaded! Tap Save.")}catch(e){document.getElementById("video-status").textContent=e.message;showToast(e.message,true)}}
async function uploadGalleryFiles(inp){var fs=Array.from(inp.files||[]);if(!fs.length)return;showToast("Uploading "+fs.length+" photo(s)...");for(var i=0;i<fs.length;i++){try{currentGalleryUrls.push(await uploadBucket(fs[i],"photo",true))}catch(e){showToast(e.message,true)}}inp.value="";renderGalleryGrid();showToast("Uploaded! Tap Save.")}
function removePhoto(i){currentGalleryUrls.splice(i,1);renderGalleryGrid()}
function renderCardStatus(){document.getElementById("card-status").innerHTML=currentCardUrl?'Uploaded ✓ <a href="'+esc(currentCardUrl)+'" target="_blank" style="color:#881337">View</a> <button type="button" onclick="currentCardUrl=\'\';renderCardStatus()" style="color:#dc2626;border:0;background:none">Remove</button>':""}
function renderVideoStatus(){document.getElementById("video-status").textContent=document.getElementById("video-url-input").value.trim()?"Video linked ✓":""}
function renderGalleryGrid(){
  var g=document.getElementById("gallery-preview-grid");g.innerHTML="";
  currentGalleryUrls.forEach(function(u,i){var d=document.createElement("div");d.className="gal-thumb";d.innerHTML='<img src="'+esc(u)+'" /><button type="button" class="gal-del" onclick="removePhoto('+i+')">&times;</button>';g.appendChild(d)});
}

document.getElementById("wedding-form").addEventListener("submit",async function(e){
  e.preventDefault();var btn=document.getElementById("save-btn"),b=document.getElementById("bride-name").value.trim(),g=document.getElementById("groom-name").value.trim();
  var slug=slugify(document.getElementById("slug-input").value)||slugify(b+"-weds-"+g);document.getElementById("slug-input").value=slug;
  if(!slug)return showToast("Enter English letters for link!",true);
  btn.disabled=true;btn.textContent="Saving...";
  var r=await sb.from("weddings").upsert({user_id:currentUser.id,slug:slug,bride_name:b,groom_name:g,wedding_date:document.getElementById("wedding-date").value.trim(),theme_color:selectedDesign+"|"+selectedInviteLang,welcome_message:document.getElementById("welcome-message").value.trim(),venue_name:document.getElementById("venue-name").value.trim(),venue_map_url:document.getElementById("venue-map-url").value.trim(),events:collectEvents(),card_url:currentCardUrl,video_url:document.getElementById("video-url-input").value.trim(),gallery_urls:currentGalleryUrls,updated_at:new Date().toISOString()},{onConflict:"user_id"});
  btn.disabled=false;btn.textContent=DL[dashLang].sv;
  if(r.error){showToast(r.error.code==="23505"?"Link taken! Try adding -2027.":r.error.message,true);return}
  updateQR(slug);showToast("Saved! Website & QR updated!");
});

function ytEmbed(u){var m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);return m?"https://www.youtube.com/embed/"+m[1]:null}

function renderGuestView(data){
  hideAll();
  if(!data){if(_guestFetchError)document.getElementById("not-found-reason").textContent="Could not load ("+_guestFetchError+").";document.getElementById("not-found-view").classList.remove("hidden");return}
  var p=(data.theme_color||"royal-maroon|en").split("|"),did=DESIGNS.some(function(x){return x.id===p[0]})?p[0]:"royal-maroon",L=GL[p[1]==="gu"?"gu":"en"];
  var gv=document.getElementById("guest-view");gv.className="gv-page theme-"+did;gv.classList.remove("hidden");
  document.title=data.bride_name+" "+L.weds+" "+data.groom_name;
  document.getElementById("g-blessing").textContent=L.blessing;document.getElementById("g-subtitle").textContent=L.sub;
  document.getElementById("g-couple-names").textContent=data.bride_name+" "+L.weds+" "+data.groom_name;
  document.getElementById("g-wedding-date").textContent=data.wedding_date||"";document.getElementById("g-venue-short").textContent=data.venue_name||"";
  document.getElementById("g-footer").textContent=L.foot;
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
}

function openLightbox(u){document.getElementById("lightbox-img").src=u;document.getElementById("lightbox").classList.remove("hidden")}
function closeLightbox(){document.getElementById("lightbox").classList.add("hidden")}
initApp();
