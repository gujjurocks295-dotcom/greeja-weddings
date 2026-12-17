var sb=null, currentUser=null, currentCardUrl="", currentShlokaUrl="", currentSlideUrls=[], currentGalleryUrls=[], selectedDesign="kankotri", selectedInviteLang="en", dashLang="en";
var DL={
  en:{qr:"Your Guest Invitation Link",s1:"1. Couple & Design",b:"Bride Name *",g:"Groom Name *",fam:"Parivar Name (Editable - e.g., Devganiya Parivar)",sl:"Link Name (English) *",dt:"Wedding Date Text",cd:"Countdown Timer Date (Optional)",il:"Guest Language (કંકોત્રીની ભાષા)",ds:"Choose Design",wl:"Welcome Note",s2:"2. Venue, Map & WhatsApp RSVP",vn:"Venue Name & City",mp:"Google Maps Link",wa:"WhatsApp Number for RSVP (Optional)",s3:"3. Wedding Functions",s4:"4. Family Photo, Shloka Audio, Video & Photos",cu:"Family Photo (Image)",shl:"Sanskrit Shloka Singing Audio (MP3 - Optional)",vu:"YouTube Link or Short Video (Max 45MB)",su:"Blur Slideshow After Video (Upload 7-8 Photos)",gu:"Extra Photo Gallery",sv:"Save & Update Wedding Website",lo:"Log Out"},
  gu:{qr:"તમારી ડિજિટલ કંકોત્રી લિંક",s1:"૧. વર-કન્યા અને ડિઝાઇન",b:"કન્યાનું નામ *",g:"વરરાજાનું નામ *",fam:"પરિવારનું નામ (ફક્ત પરિવારનું નામ લખો)",sl:"લિંકનું નામ (અંગ્રેજીમાં) *",dt:"શુભ તારીખ (લખાણ)",cd:"કાઉન્ટડાઉન તારીખ (વૈકલ્પિક)",il:"કંકોત્રીની ભાષા",ds:"ડિઝાઇન પસંદ કરો",wl:"આમંત્રણ સંદેશ",s2:"૨. શુભ સ્થળ અને WhatsApp RSVP",vn:"સ્થળનું નામ અને શહેર",mp:"ગૂગલ મેપ્સ લિંક",wa:"WhatsApp નંબર (RSVP માટે)",s3:"૩. માંગલિક પ્રસંગો",s4:"૪. પરિવાર ફોટો, શ્લોક ઓડિયો, વિડીયો અને ફોટા",cu:"પરિવારનો ફોટો (Family Photo)",shl:"સંસ્કૃત શ્લોક ગીત ઓડિયો (MP3 - વૈકલ્પિક)",vu:"YouTube લિંક અથવા વિડીયો",su:"વિડીયો પછી બ્લર સ્લાઇડશો (૭-૮ ફોટા)",gu:"ફોટો ગેલેરી",sv:"સેવ કરો અને અપડેટ કરો",lo:"લૉગ આઉટ"}
};

function setStatus(t){var el=document.getElementById("loading-status");if(el)el.textContent=t}
function showToast(m,err){var t=document.getElementById("toast");t.textContent=m;t.style.background=err?"#dc2626":"#1c1917";t.classList.remove("hidden");setTimeout(function(){t.classList.add("hidden")},3500)}
function slugify(t){return(t||"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")}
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
  document.getElementById("lbl-family").textContent=d.fam;document.getElementById("lbl-slug").textContent=d.sl;
  document.getElementById("lbl-date").textContent=d.dt;document.getElementById("lbl-cd").textContent=d.cd;
  document.getElementById("lbl-invite-lang").textContent=d.il;document.getElementById("lbl-design").textContent=d.ds;
  document.getElementById("lbl-welcome").textContent=d.wl;document.getElementById("sec-2-title").textContent=d.s2;
  document.getElementById("lbl-venue").textContent=d.vn;document.getElementById("lbl-map").textContent=d.mp;
  document.getElementById("lbl-wa").textContent=d.wa;document.getElementById("sec-3-title").textContent=d.s3;
  document.getElementById("sec-4-title").textContent=d.s4;document.getElementById("lbl-card-upload").textContent=d.cu;
  document.getElementById("lbl-shloka-upload").textContent=d.shl;document.getElementById("lbl-video-upload").textContent=d.vu;
  document.getElementById("lbl-slide-upload").textContent=d.su;document.getElementById("lbl-gallery-upload").textContent=d.gu;
  document.getElementById("save-btn").textContent=d.sv;document.getElementById("btn-logout").textContent=d.lo;
  renderDesigns();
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
    document.getElementById("countdown-date").value=p[2]||"";
    document.getElementById("whatsapp-num").value=p[3]||"";
    document.getElementById("family-host").value=p[4]||"";
    currentCardUrl=data.card_url||"";
    var allImgs=Array.isArray(data.gallery_urls)?data.gallery_urls:[];
    var shlItem=allImgs.find(function(u){return u.indexOf("shloka::")===0});
    currentShlokaUrl=shlItem?shlItem.slice(8):"";
    currentSlideUrls=allImgs.filter(function(u){return u.indexOf("slide::")===0}).map(function(u){return u.slice(7)});
    currentGalleryUrls=allImgs.filter(function(u){return u.indexOf("slide::")!==0&&u.indexOf("shloka::")!==0});
    var evs=Array.isArray(data.events)?data.events:[];
    if(evs.length)evs.forEach(function(ev){addEventRow(ev.name,ev.time,ev.details)});else addEventRow("Haldi Ceremony","","");
    updateQR(data.slug);
  }else{selectedDesign="kankotri";selectInviteLang("en");document.getElementById("countdown-date").value="";document.getElementById("whatsapp-num").value="";document.getElementById("family-host").value="";currentCardUrl="";currentShlokaUrl="";currentSlideUrls=[];currentGalleryUrls=[];addEventRow("Haldi Ceremony","","");addEventRow("Wedding Ceremony","","");updateQR("")}
  renderDesigns();renderCardStatus();renderShlokaStatus();renderVideoStatus();renderSlideGrid();renderGalleryGrid();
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

var peState={resolve:null,bmp:null,file:null,scale:1,x:0,y:0,rot:0,bright:100,ratio:0,drag:false,lx:0,ly:0};
function initPhotoEditor(){
  var c=document.getElementById("pe-canvas");if(!c||c.dataset.bound)return;
  c.dataset.bound="1";
  c.addEventListener("pointerdown",function(e){e.preventDefault();peState.drag=true;peState.lx=e.clientX;peState.ly=e.clientY;c.setPointerCapture(e.pointerId)});
  c.addEventListener("pointermove",function(e){if(!peState.drag)return;peState.x+=e.clientX-peState.lx;peState.y+=e.clientY-peState.ly;peState.lx=e.clientX;peState.ly=e.clientY;peDraw()});
  function stop(){peState.drag=false}
  c.addEventListener("pointerup",stop);c.addEventListener("pointercancel",stop);
}
function peDraw(){
  var c=document.getElementById("pe-canvas");if(!c||!peState.bmp)return;
  var bw=peState.bmp.width,bh=peState.bmp.height,rot90=(peState.rot%180!==0),iw=rot90?bh:bw,ih=rot90?bw:bh;
  var r=peState.ratio||(iw/ih),cw=290,ch=Math.max(150,Math.min(350,Math.round(cw/r)));
  c.width=cw*2;c.height=ch*2;c.style.width=cw+"px";c.style.height=ch+"px";
  var ctx=c.getContext("2d");ctx.fillStyle="#1c1917";ctx.fillRect(0,0,c.width,c.height);
  ctx.save();ctx.filter="brightness("+peState.bright+"%)";
  ctx.translate(c.width/2+peState.x*2,c.height/2+peState.y*2);ctx.rotate(peState.rot*Math.PI/180);
  var base=peState.ratio?Math.max(c.width/iw,c.height/ih):Math.min(c.width/iw,c.height/ih),s=base*peState.scale;
  ctx.drawImage(peState.bmp,-bw*s/2,-bh*s/2,bw*s,bh*s);ctx.restore();
}
function peZoom(v){peState.scale=Number(v);peDraw()}
function peBright(v){peState.bright=Number(v);peDraw()}
function peRotate(){peState.rot=(peState.rot+90)%360;peState.x=0;peState.y=0;peDraw()}
function peSetRatio(r){
  peState.ratio=r;peState.x=0;peState.y=0;
  [["pe-r-0",0],["pe-r-1",1],["pe-r-43",4/3],["pe-r-34",3/4]].forEach(function(it){
    var b=document.getElementById(it[0]);if(b)b.className="btn "+(Math.abs(r-it[1])<0.02?"btn-dark":"btn-soft");
  });
  peDraw();
}
function peCleanup(){
  document.getElementById("photo-editor-modal").classList.add("hidden");
  if(peState.bmp&&peState.bmp.close)peState.bmp.close();
  peState.bmp=null;peState.file=null;peState.resolve=null;
}
function peSkip(){var res=peState.resolve,f=peState.file;peCleanup();if(res)res(f)}
function peCancel(){var res=peState.resolve;peCleanup();if(res)res(null)}
function peApply(){
  if(!peState.bmp)return peSkip();
  var bw=peState.bmp.width,bh=peState.bmp.height,rot90=(peState.rot%180!==0),iw=rot90?bh:bw,ih=rot90?bw:bh;
  var r=peState.ratio||(iw/ih),ow=r>=1?1280:Math.round(1280*r),oh=r>=1?Math.round(1280/r):1280;
  var prev=document.getElementById("pe-canvas"),pw=prev.width/2,ph=prev.height/2;
  var out=document.createElement("canvas");out.width=ow;out.height=oh;
  var ctx=out.getContext("2d");ctx.fillStyle="#ffffff";ctx.fillRect(0,0,ow,oh);
  ctx.filter="brightness("+peState.bright+"%)";
  ctx.translate(ow/2+(peState.x/pw)*ow,oh/2+(peState.y/ph)*oh);ctx.rotate(peState.rot*Math.PI/180);
  var base=peState.ratio?Math.max(ow/iw,oh/ih):Math.min(ow/iw,oh/ih),s=base*peState.scale;
  ctx.drawImage(peState.bmp,-bw*s/2,-bh*s/2,bw*s,bh*s);
  out.toBlob(function(blob){
    var res=peState.resolve,orig=peState.file;peCleanup();
    if(res)res(blob?new File([blob],orig.name.replace(/\.[^.]+$/,".jpg"),{type:"image/jpeg"}):orig);
  },"image/jpeg",0.86);
}
async function openPhotoEditor(file,defRatio,title){
  initPhotoEditor();
  try{peState.bmp=await createImageBitmap(file)}catch(e){return file}
  return new Promise(function(resolve){
    peState.resolve=resolve;peState.file=file;peState.scale=1;peState.x=0;peState.y=0;peState.rot=0;peState.bright=100;
    document.getElementById("pe-title").textContent=title||"Adjust & Crop Photo";
    document.getElementById("pe-zoom").value="1";document.getElementById("pe-bright").value="100";
    peSetRatio(defRatio||0);
    document.getElementById("photo-editor-modal").classList.remove("hidden");
  });
}
async function uploadBucket(raw,pref,comp){
  var f=comp?await compressImg(raw):raw;if(f.size>48*1024*1024)throw new Error("Max 48MB");
  var ext=f.name.split(".").pop().toLowerCase()||"bin",path=currentUser.id+"/"+pref+"-"+Date.now()+"-"+Math.random().toString(36).slice(2,6)+"."+ext;
  var u=await sb.storage.from("wedding-media").upload(path,f,{upsert:true});if(u.error)throw u.error;
  return sb.storage.from("wedding-media").getPublicUrl(path).data.publicUrl;
}
async function uploadCardFile(inp){
  var f=inp.files[0];if(!f)return;
  if(f.type.startsWith("image/")&&!f.type.includes("gif")){f=await openPhotoEditor(f,0,"Adjust Family Photo");if(!f){inp.value="";return}}
  document.getElementById("card-status").textContent="Uploading...";
  try{currentCardUrl=await uploadBucket(f,"card",true);renderCardStatus();showToast("Uploaded! Tap Save.")}catch(e){document.getElementById("card-status").textContent=e.message;showToast(e.message,true)}
  inp.value="";
}
async function uploadShlokaFile(inp){var f=inp.files[0];if(!f)return;document.getElementById("shloka-status").textContent="Uploading...";try{currentShlokaUrl=await uploadBucket(f,"shloka",false);renderShlokaStatus();showToast("Shloka audio uploaded! Tap Save.")}catch(e){document.getElementById("shloka-status").textContent=e.message;showToast(e.message,true)}}
async function uploadVideoFile(inp){var f=inp.files[0];if(!f)return;document.getElementById("video-status").textContent="Uploading...";try{document.getElementById("video-url-input").value=await uploadBucket(f,"video",false);renderVideoStatus();showToast("Uploaded! Tap Save.")}catch(e){document.getElementById("video-status").textContent=e.message;showToast(e.message,true)}}
async function uploadSlideFiles(inp){
  var fs=Array.from(inp.files||[]);if(!fs.length)return;
  if(currentSlideUrls.length+fs.length>8){showToast("Max 8 slideshow photos!",true);fs=fs.slice(0,Math.max(0,8-currentSlideUrls.length))}
  if(!fs.length)return;var cnt=0;
  for(var i=0;i<fs.length;i++){
    var f=await openPhotoEditor(fs[i],4/3,"Slideshow Photo ("+(i+1)+" of "+fs.length+")");if(!f)continue;
    showToast("Uploading "+(i+1)+"/"+fs.length+"...");
    try{currentSlideUrls.push(await uploadBucket(f,"slide",true));cnt++;renderSlideGrid()}catch(e){showToast(e.message,true)}
  }
  inp.value="";if(cnt)showToast("Slides uploaded! Tap Save.");
}
async function uploadGalleryFiles(inp){
  var fs=Array.from(inp.files||[]);if(!fs.length)return;var cnt=0;
  for(var i=0;i<fs.length;i++){
    var f=await openPhotoEditor(fs[i],1,"Gallery Photo ("+(i+1)+" of "+fs.length+")");if(!f)continue;
    showToast("Uploading "+(i+1)+"/"+fs.length+"...");
    try{currentGalleryUrls.push(await uploadBucket(f,"photo",true));cnt++;renderGalleryGrid()}catch(e){showToast(e.message,true)}
  }
  inp.value="";if(cnt)showToast("Uploaded! Tap Save.");
}

function removeSlide(i){currentSlideUrls.splice(i,1);renderSlideGrid()}
function removePhoto(i){currentGalleryUrls.splice(i,1);renderGalleryGrid()}
function renderCardStatus(){document.getElementById("card-status").innerHTML=currentCardUrl?'Uploaded ✓ <a href="'+esc(currentCardUrl)+'" target="_blank" style="color:#881337">View</a> <button type="button" onclick="currentCardUrl=\'\';renderCardStatus()" style="color:#dc2626;border:0;background:none">Remove</button>':""}
function renderShlokaStatus(){document.getElementById("shloka-status").innerHTML=currentShlokaUrl?'Uploaded ✓ <a href="'+esc(currentShlokaUrl)+'" target="_blank" style="color:#881337">Listen</a> <button type="button" onclick="currentShlokaUrl=\'\';renderShlokaStatus()" style="color:#dc2626;border:0;background:none">Remove</button>':""}
function renderVideoStatus(){document.getElementById("video-status").textContent=document.getElementById("video-url-input").value.trim()?"Video linked ✓":""}
function renderSlideGrid(){
  var g=document.getElementById("slide-preview-grid");g.innerHTML="";
  currentSlideUrls.forEach(function(u,i){var d=document.createElement("div");d.className="gal-thumb";d.innerHTML='<img src="'+esc(u)+'" /><button type="button" class="gal-del" onclick="removeSlide('+i+')">&times;</button>';g.appendChild(d)});
}
function renderGalleryGrid(){
  var g=document.getElementById("gallery-preview-grid");g.innerHTML="";
  currentGalleryUrls.forEach(function(u,i){var d=document.createElement("div");d.className="gal-thumb";d.innerHTML='<img src="'+esc(u)+'" /><button type="button" class="gal-del" onclick="removePhoto('+i+')">&times;</button>';g.appendChild(d)});
}

document.getElementById("wedding-form").addEventListener("submit",async function(e){
  e.preventDefault();var btn=document.getElementById("save-btn"),b=document.getElementById("bride-name").value.trim(),g=document.getElementById("groom-name").value.trim();
  var slug=slugify(document.getElementById("slug-input").value)||slugify(b+"-weds-"+g);document.getElementById("slug-input").value=slug;
  if(!slug)return showToast("Enter English letters for link!",true);
  var cd=document.getElementById("countdown-date").value||"", wa=document.getElementById("whatsapp-num").value.replace(/\D/g,""), fam=document.getElementById("family-host").value.replace(/\|/g," ").trim();
  var allPhotos=(currentShlokaUrl?["shloka::"+currentShlokaUrl]:[]).concat(currentSlideUrls.map(function(u){return"slide::"+u})).concat(currentGalleryUrls);
  btn.disabled=true;btn.textContent="Saving...";
  var r=await sb.from("weddings").upsert({user_id:currentUser.id,slug:slug,bride_name:b,groom_name:g,wedding_date:document.getElementById("wedding-date").value.trim(),theme_color:selectedDesign+"|"+selectedInviteLang+"|"+cd+"|"+wa+"|"+fam,welcome_message:document.getElementById("welcome-message").value.trim(),venue_name:document.getElementById("venue-name").value.trim(),venue_map_url:document.getElementById("venue-map-url").value.trim(),events:collectEvents(),card_url:currentCardUrl,video_url:document.getElementById("video-url-input").value.trim(),gallery_urls:allPhotos,updated_at:new Date().toISOString()},{onConflict:"user_id"});
  btn.disabled=false;btn.textContent=DL[dashLang].sv;
  if(r.error){showToast(r.error.code==="23505"?"Link taken! Try adding -2027.":r.error.message,true);return}
  updateQR(slug);showToast("Saved! Website & QR updated!");
});
initApp();
