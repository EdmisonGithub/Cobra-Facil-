(function(){
var C=window.COBRA||{},app=$("app"),gate=$("gate"),sb=null,uid=null,timer=null,SUB="Controle quem deve, cobre pelo WhatsApp e emita recibos.";
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(function(){});
if(!C.url||!C.key||!window.supabase)return;
sb=window.supabase.createClient(C.url,C.key);
function msg(t){$("gm").textContent=t||""}
function note(t){$("sub").textContent=t||SUB}
function show(w){gate.className=w=="app"?"hide":"";app.className=w=="app"?"w":"w hide";$("g-auth").className=w=="auth"?"card":"card hide";$("g-pay").className=w=="pay"?"card":"card hide"}
show("auth");$("gb").href=C.buy||"#";
function applyS(){ensureCfg();cfgUI();["t1","t2"].forEach(function(k){$(k).value=S[k]});render()}
async function push(now){
 if(!uid)return;clearTimeout(timer);
 var go=async function(){try{var r=await sb.from("app_data").upsert({user_id:uid,data:S,updated_at:new Date().toISOString()});note(r.error?"Não foi possível sincronizar. Verifique sua assinatura e conexão.":"")}catch(e){note("Sem conexão: alterações não sincronizadas.")}};
 if(now)return go();timer=setTimeout(go,800)}
var _save=save;save=function(){_save();push()};
async function out(){await sb.auth.signOut();try{localStorage.removeItem(K)}catch(e){}location.reload()}
function acct(email){if($("acct"))return;var c=document.createElement("div");c.className="card";c.id="acct";var b=document.createElement("b");b.textContent="Conta";var p=document.createElement("p");p.className="mut";p.textContent=email;var x=document.createElement("button");x.className="b2";x.textContent="Sair";x.onclick=out;c.appendChild(b);c.appendChild(p);c.appendChild(x);$("v-cfg").appendChild(c)}
async function check(){
 try{
  var s=await sb.auth.getSession(),u=s.data.session&&s.data.session.user;
  if(!u){show("auth");return}
  uid=u.id;var em=(u.email||"").toLowerCase();
  var r=await sb.from("subscriptions").select("status").eq("email",em).maybeSingle();
  if(!r.data||r.data.status!="active"){$("pe").textContent=em;show("pay");return}
  var d=await sb.from("app_data").select("data").eq("user_id",uid).maybeSingle();
  if(d.data&&d.data.data&&d.data.data.c){S=Object.assign({c:[],h:[],cfg:{biz:"",pix:""},t1:S.t1,t2:S.t2},d.data.data)}else{await push(true)}
  applyS();acct(em);show("app");msg("")
 }catch(e){msg("Erro de conexão. Tente novamente.")}}
$("gi").onclick=async function(){msg("");var r=await sb.auth.signInWithPassword({email:$("ge").value.trim(),password:$("gp").value});if(r.error)msg("E-mail ou senha incorretos.");else check()};
$("gs").onclick=async function(){msg("");var r=await sb.auth.signUp({email:$("ge").value.trim(),password:$("gp").value});if(r.error)msg(r.error.message);else if(!r.data.session)msg("Enviamos um link de confirmação para o seu e-mail. Confirme e depois entre.");else check()};
$("gf").onclick=async function(){var e=$("ge").value.trim();if(!e){msg("Digite seu e-mail acima.");return}var r=await sb.auth.resetPasswordForEmail(e);msg(r.error?r.error.message:"Enviamos um link para redefinir a senha.")};
$("gr").onclick=check;$("go").onclick=out;
check();
})();
