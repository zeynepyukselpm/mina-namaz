(()=>{
  const el=byId, config=window.MINA_FIREBASE;
  let auth,db,stop=()=>{},generation=0,creating=false,registering=false;
  function message(text,warn=false){
    el("account-msg").textContent=text;
    el("sync-status").hidden=!warn;
    el("sync-status").textContent=warn?text:"";
  }
  function lock(value){
    for(const id of ["tab-cetele","tab-hesap","profile","toggle-reminder","dismiss-reminder","btn-reset-all"])el(id).inert=value;
  }
  function paint(){
    el("name").value=state.name;
    el("surname").value=state.surname||"";
    syncCalcUI();renderAll();syncPush();
  }
  function profile(member){
    el("profile").parentElement.hidden=!!member && cloudSession?.blocked;
    el("btn-reset-all").hidden=!!member;
    el("surname").hidden=!member;
    el("name").required=el("surname").required=!!member;
    el("saved").textContent=member?"Adın ve soyadın hesabınla eşitlenir.":"Adını boş bırakırsan Misafir olarak görünürsün.";
  }
  function guest(){
    cloudSession=null;state=loadState();lock(false);profile(false);paint();
    el("login").hidden=!config;el("member").hidden=true;el("account-email").textContent="";
    message(config?"Misafir olarak kullanıyorsun. Başka bir cihazda kayıtlarını görmek için giriş yap.":"Bulut bağlantısı henüz kurulmadı. Kayıtların yalnızca bu cihazda saklanıyor.");
  }
  if(!config){guest();return;}
  lock(true);
  try{
    firebase.initializeApp(config);auth=firebase.auth();db=firebase.firestore();
  }catch{guest();el("login").hidden=true;message("Hesap bağlantısı kurulamadı. Misafir kayıtları bu cihazda saklanır.",true);return;}
  function mode(value){
    registering=value;el("identity").hidden=!value;
    el("first").required=el("last").required=value;
    el("signin").classList.toggle("active",!value);
    el("signup").classList.toggle("active",value);
    el("submit-auth").textContent=value?"Hesap oluştur":"Giriş yap";
    el("password").autocomplete=value?"new-password":"current-password";
    el("forgot").hidden=value;
  }
  el("signin").onclick=()=>mode(false);
  el("signup").onclick=()=>mode(true);
  function problem(e){
    const errors={"auth/email-already-in-use":"Bu e-posta kayıtlı. Giriş yapmayı dene.","auth/weak-password":"Daha güçlü bir şifre seç.","auth/too-many-requests":"Çok fazla deneme yapıldı. Biraz sonra tekrar dene.","auth/network-request-failed":"İnternet bağlantını kontrol et.","auth/invalid-credential":"E-posta veya şifre hatalı.","auth/invalid-email":"Geçerli bir e-posta yaz."};
    message(errors[e.code]||"İşlem tamamlanamadı. Bağlantını ve hesap bilgilerini kontrol et.");
  }
  el("login").onsubmit=async e=>{
    e.preventDefault();
    const email=el("email").value.trim(),password=el("password").value;
    const first=el("first").value.trim(),last=el("last").value.trim();
    if(registering&&(!first||!last))return message("Adını ve soyadını gir.");
    el("login").inert=true;creating=registering;
    try{
      if(creating){
        const {user}=await auth.createUserWithEmailAndPassword(email,password);
        await user.updateProfile({displayName:first+" "+last});
        await user.sendEmailVerification();
      }else await auth.signInWithEmailAndPassword(email,password);
      el("login").reset();mode(false);
    }catch(e){problem(e);}
    finally{
      el("password").value="";el("login").inert=false;
      if(creating&&auth.currentUser)session(auth.currentUser);
      creating=false;
    }
  };
  el("forgot").onclick=async()=>{
    if(!el("email").reportValidity())return;
    try{await auth.sendPasswordResetEmail(el("email").value.trim());message("Kayıtlı adresin için gelen kutunu kontrol et.");}catch(e){problem(e);}
  };
  el("logout").onclick=()=>auth.signOut().catch(problem);
  el("verify").onclick=async()=>{
    try{await auth.currentUser.sendEmailVerification();message("Doğrulama bağlantısı gönderildi.");}catch(e){problem(e);}
  };
  el("check").onclick=async()=>{
    try{await auth.currentUser.reload();await auth.currentUser.getIdToken(true);session(auth.currentUser);}catch(e){problem(e);}
  };
  const encode=s=>JSON.stringify({quoteStart:s.quoteStart ?? firstDay,name:s.name,surname:s.surname||"",vakit:s.vakit,calc:s.calc,streak:s.streak,lastMarkDate:s.lastMarkDate});
  async function session(user){
    const g=++generation;stop();stop=()=>{};
    if(!user){guest();return;}
    state=defaultState();cloudSession={blocked:true,save(){}};
    lock(true);profile(true);paint();
    el("login").hidden=true;el("member").hidden=false;
    el("account-email").textContent=user.email;
    el("verify").hidden=el("check").hidden=user.emailVerified;
    if(!user.emailVerified){
      message("E-postandaki bağlantıyı aç, ardından “E-postamı doğruladım” düğmesine dokun.",true);
      return;
    }
    message("Hesabın yükleniyor…",true);
    const ref=db.collection("minaUsers").doc(user.uid);
    const key="mina_device_"+user.uid;
    let revision=0,stored="",writing=false;
    function status(text,warn=false){if(g===generation)message(text,warn);}
    function apply(data){
      if(g!==generation||data.revision<revision)return;
      revision=data.revision;stored=data.payload;
      const parsed=JSON.parse(stored);
      const prefs=JSON.parse(localStorage.getItem(key)||"{}");
      state={...defaultState(),...parsed,...prefs,vakit:{...defaultState().vakit,...parsed.vakit}};
      cloudSession={save,blocked:false};
      lock(false);profile(true);paint();
      status("Eşitlendi • "+user.email);
    }
    async function save(){
      if(g!==generation||writing)return;
      const {reminderEnabled,reminderDismissedDate,notified}=state;
      localStorage.setItem(key,JSON.stringify({reminderEnabled,reminderDismissedDate,notified}));
      const payload=encode(state);
      if(payload===stored)return;
      writing=true;lock(true);el("logout").disabled=true;
      status("Kaydediliyor…",true);
      const expected=revision;
      try{
        const result=await db.runTransaction(async tx=>{
          const snap=await tx.get(ref);
          if(!snap.exists||snap.data().revision!==expected)throw Error("conflict");
          const next={revision:expected+1,payload};
          tx.set(ref,next);return next;
        });
        apply(result);
      }catch(err){
        if(g!==generation)return;
        try{apply((await ref.get({source:"server"})).data());}
        catch{apply({revision,payload:stored});}
        status(err.message==="conflict"?"Başka bir cihazda değişiklik oldu. Güncel kayıt yüklendi. Son işlemini kontrol et.":"Değişiklik kaydedilemedi. İnternete bağlanıp tekrar dene.",true);
      }finally{
        writing=false;el("logout").disabled=false;
        if(g===generation)lock(false);
      }
    }
    try{
      let snapshot=await ref.get({source:"server"});
      if(g!==generation)return;
      if(!snapshot.exists){
        const local=loadState();
        const hasLocal=VAKITLER.some(v=>local.vakit[v.key].done)||Object.values(local.calc.start).some(Boolean)||Object.values(local.calc.end).some(Boolean);
        const importLocal=hasLocal&&confirm("Bu cihazdaki misafir çetelesi ve hesaplayıcı bilgileri "+user.email+" hesabına kopyalansın mı? Misafir kopyası cihazda kalır.");
        const initial=importLocal?local:defaultState();
        const names=(user.displayName||"").trim().split(/\s+/);
        initial.surname=names.length>1?names.pop():"";
        initial.name=names.join(" ")||initial.name||"";
        await db.runTransaction(async tx=>{
          const current=await tx.get(ref);
          if(!current.exists)tx.set(ref,{revision:1,payload:encode(initial)});
        });
        snapshot=await ref.get({source:"server"});
      }
      if(g!==generation)return;
      apply(snapshot.data());
      stop=ref.onSnapshot({includeMetadataChanges:true},snap=>{
        if(g!==generation||snap.metadata.hasPendingWrites||!snap.exists)return;
        if(snap.data().revision>revision)apply(snap.data());
        if(snap.metadata.fromCache)status("Bağlantı bekleniyor. Hesaba kaydetmek için internet gerekli.",true);
        else if(!writing&&el("account-msg").textContent.startsWith("Bağlantı bekleniyor"))status("Eşitlendi • "+user.email);
      },()=>status("Eşitleme kesildi. Tekrar giriş yap.",true));
    }catch{status("Hesap yüklenemedi. İnterneti kontrol edip tekrar giriş yap.",true);}
  }
  auth.onAuthStateChanged(user=>{if(!creating)session(user);},problem);
  window.addEventListener("online",()=>{if(auth.currentUser&&cloudSession?.blocked)session(auth.currentUser);});
})();
