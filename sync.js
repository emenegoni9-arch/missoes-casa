// Liga o app ao banco de dados. O código da família vai no link (?f=...).
{
const C=window.CONFIG||{}, ok=C.projectId&&C.projectId!=='COLE_AQUI'&&C.apiKey!=='COLE_AQUI';
const code=new URLSearchParams(location.search).get('f')||'', valid=/^[A-Za-z0-9]{20}$/.test(code);
const here=location.origin+location.pathname, link=s=>`${here}?f=${code}#${s}`;
let fs=null;
if(ok){firebase.initializeApp(C);fs=firebase.firestore();if(window.TESTE)fs.useEmulator('127.0.0.1',8080)}
const wrap=r=>({set:d=>r.set(d),update:d=>r.update(d),delete:()=>r.delete(),onSnapshot:(f,e)=>r.onSnapshot({includeMetadataChanges:true},f,e)});
if(ok&&valid){
  const base=`familias/${code}/`;
  window.claude={use:async()=>({doc:p=>wrap(fs.doc(base+p)),collection:p=>wrap(fs.collection(base+p))})};
  // Ícone na tela inicial: guarda o link inteiro, com o código e o lado certo
  const side=location.hash==='#bruna'||location.hash==='#enzo'?location.hash.slice(1):'';
  const m={name:'Missões de casa',short_name:'Missões',display:'standalone',background_color:'#2b1029',theme_color:'#5b2a86',id:here,start_url:side?link(side):here+'?f='+code,scope:location.origin+location.pathname.replace(/[^/]*$/,''),icons:[{src:new URL('icone.png',location.href.split(/[?#]/)[0]).href,sizes:'512x512',type:'image/png'}]};
  const l=document.createElement('link');l.rel='manifest';l.href='data:application/manifest+json,'+encodeURIComponent(JSON.stringify(m));document.head.append(l);
}
window.entrada={
  pronta:ok&&valid,
  montar(){
    const $=i=>document.getElementById(i);
    if(this.pronta){
      $('copiar').onclick=async()=>{const u=link('enzo');$('linkenzo').textContent=u;$('linkenzo').hidden=false;
        try{await navigator.clipboard.writeText(u);$('copiar').textContent='Link copiado'}catch(e){$('copiar').textContent='Copie o link abaixo'}};
      return;
    }
    $('app').hidden=$('who').hidden=true;$('fam').hidden=false;$('count').textContent='';$('level').textContent='Quase lá';
    if(!ok){$('famt').textContent='Falta ligar o banco de dados. Abra o arquivo config.js no GitHub e cole os dados do Firebase.';$('criar').hidden=true;return}
    if(code)$('famt').textContent='Este link está incompleto. Peça o link de novo para quem criou a lista.';
    $('criar').onclick=async()=>{
      const b=$('criar');b.disabled=true;b.textContent='Criando…';
      const A='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';let c='';
      while(c.length<20){const v=crypto.getRandomValues(new Uint8Array(1))[0];if(v<A.length*4)c+=A[v%A.length]}
      const d=new Date(),day=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      try{
        await Promise.race([fs.doc(`familias/${c}/state/moral`).set({points:100,day}),new Promise((_,r)=>setTimeout(()=>r(new Error('tempo')),12000))]);
        location.href=`${here}?f=${c}#bruna`;
      }catch(e){b.disabled=false;b.textContent='Tentar de novo';$('famt').textContent=e.code==='permission-denied'?'O Firebase recusou. Confira se as regras foram coladas e publicadas.':'Não consegui falar com o banco de dados. Confira a internet e os dados do config.js.'}
    };
  }
};
}
