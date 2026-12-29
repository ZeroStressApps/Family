(function(){
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const STORAGE_KEY = "zerostressfamily-family-data-v2";
  let editingMemberId = "";

  function getData(){ return window.ZSF_GET_DATA ? window.ZSF_GET_DATA() : {}; }
  function persist(){
    const d=getData();
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); }
    catch(e){ alert("No se han podido guardar los datos en este navegador."); }
    if(window.ZSF_UPDATE_DATA) window.ZSF_UPDATE_DATA(d);
    else if(window.ZSF_REFRESH) window.ZSF_REFRESH();
    renderAdminLists();
  }
  function setMessage(id,msg,error=false){
    const el=$(id); if(!el)return;
    el.textContent=msg; el.classList.toggle("error",error); el.classList.toggle("success",!!msg&&!error);
  }
  function renderRelationshipOptions(){
    const people=getData().people||[];
    ["memberParent1Input","memberParent2Input","memberPartnerInput"].forEach(id=>{
      const el=$(id);if(!el)return;
      const selected=el.value;
      el.innerHTML='<option value="">Sin asignar</option>'+people
        .filter(p=>p.id!==editingMemberId)
        .map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
      if(selected)el.value=selected;
    });
  }
  function renderAdminLists(){
    const d=getData();
    const list=$("familyMembersAdminList");
    if(list){
      list.innerHTML=(d.people||[]).length?(d.people||[]).map(p=>`
        <article class="admin-challenge-row zsf-member-row">
          <div><strong>${esc(p.name)}</strong><small>${p.birthday?"🎂 "+esc(p.birthday):"Sin cumpleaños"}${p.saint?" · 😇 "+esc(p.saint):""}${p.partnerId?` · 💍 ${esc((d.people||[]).find(x=>x.id===p.partnerId)?.name||"Pareja")}`:""}</small><small>${[p.phone,p.email].filter(Boolean).map(esc).join(" · ")||"Sin datos de contacto"}</small></div>
          <div class="zsf-row-actions"><button type="button" class="secondary-button" data-edit-member="${esc(p.id)}">Editar</button><button type="button" class="secondary-button danger-outline" data-delete-member="${esc(p.id)}">Eliminar</button></div>
        </article>`).join(""):'<div class="empty">Todavía no has añadido familiares. Empieza por ti y después incorpora el resto.</div>';
    }
    const notices=$("familyNoticesAdminList");
    if(notices){
      notices.innerHTML=(d.notices||[]).length?(d.notices||[]).map(n=>`
        <article class="admin-challenge-row zsf-member-row">
          <div><strong>${esc(n.title)}</strong><small>${n.enabled?"Activo":"Inactivo"}${n.startAt?" · Desde "+esc(n.startAt.replace("T"," ")):""}</small><small>${esc(n.message)}</small></div>
          <div class="zsf-row-actions"><button type="button" class="secondary-button" data-edit-notice="${esc(n.id)}">Editar</button><button type="button" class="secondary-button danger-outline" data-delete-notice="${esc(n.id)}">Eliminar</button></div>
        </article>`).join(""):'<div class="empty">No hay avisos configurados.</div>';
    }
    renderRelationshipOptions();
  }
  function fillSettings(){
    const d=getData();
    if($("familyNameInput"))$("familyNameInput").value=d.familyName||"";
    if($("familyThemeInput"))$("familyThemeInput").value=d.theme||"";
    if($("familyYearInput"))$("familyYearInput").value=d.year||new Date().getFullYear();
    if($("challengesEnabledInput"))$("challengesEnabledInput").checked=!!d.modules?.challenges;
    renderAdminLists();
  }
  function clearMemberForm(){
    $("memberForm")?.reset(); editingMemberId="";
    if($("memberIdInput"))$("memberIdInput").value="";
    if($("saveMemberBtn"))$("saveMemberBtn").textContent="Añadir familiar";
    if($("cancelMemberEdit"))$("cancelMemberEdit").hidden=true;
    renderRelationshipOptions();
  }
  function editMember(id){
    const p=(getData().people||[]).find(x=>x.id===id); if(!p)return;
    editingMemberId=id;
    $("memberIdInput").value=p.id;$("memberNameInput").value=p.name||"";
    $("memberBirthdayInput").value=p.birthday||"";$("memberSaintInput").value=p.saint||"";
    $("memberPhoneInput").value=p.phone||"";$("memberEmailInput").value=p.email||"";
    $("memberAddressInput").value=p.address||"";$("memberNotesInput").value=p.notes||"";
    renderRelationshipOptions();
    $("memberParent1Input").value=p.parent1Id||"";$("memberParent2Input").value=p.parent2Id||"";
    $("memberPartnerInput").value=p.partnerId||"";
    $("saveMemberBtn").textContent="Guardar cambios";$("cancelMemberEdit").hidden=false;
    $("memberForm").scrollIntoView({behavior:"smooth",block:"center"});
  }
  function renderTree(){
    const canvas=$("familyTreeCanvas"); if(!canvas)return;
    const people=getData().people||[];
    if(!people.length){canvas.innerHTML='<div class="empty">Todavía no hay familiares en el árbol. Añádelos desde Administración.</div>';return;}
    const byId=new Map(people.map(p=>[p.id,p]));
    function depth(p,seen=new Set()){
      if(seen.has(p.id))return 0;
      seen.add(p.id);
      const parents=[p.parent1Id,p.parent2Id].map(id=>byId.get(id)).filter(Boolean);
      return parents.length?1+Math.max(...parents.map(x=>depth(x,seen))):0;
    }
    const depths=new Map(people.map(p=>[p.id,depth(p)]));
    const generations=new Map();
    const rendered=new Set();
    people.forEach(p=>{
      if(rendered.has(p.id))return;
      const partner=byId.get(p.partnerId);
      const couple=partner&&partner.id!==p.id&&partner.partnerId===p.id;
      const members=couple?[p,partner]:[p];
      members.forEach(x=>rendered.add(x.id));
      const level=Math.min(...members.map(x=>depths.get(x.id)||0));
      if(!generations.has(level))generations.set(level,[]);
      generations.get(level).push(members);
    });
    const personCard=p=>{
      const parents=[p.parent1Id,p.parent2Id].map(id=>byId.get(id)?.name).filter(Boolean);
      return `<article class="tree-person-card"><span class="tree-person-avatar">${esc((p.name||"?").split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase())}</span><strong>${esc(p.name)}</strong>${p.birthday?`<small>🎂 ${esc(p.birthday.slice(5).split("-").reverse().join("/"))}</small>`:""}${p.saint?`<small>😇 ${esc(p.saint)}</small>`:""}${parents.length?`<small class="tree-parentage">Hijo/a de ${esc(parents.join(" y "))}</small>`:""}</article>`;
    };
    canvas.innerHTML=[...generations.keys()].sort((a,b)=>a-b).map(level=>`
      <section class="tree-generation">
        <span class="tree-generation-label">${level===0?"Generación de referencia":`Generación ${level+1}`}</span>
        <div class="tree-generation-people">${generations.get(level).map(pair=>pair.length===2
          ?`<div class="tree-couple" aria-label="Pareja: ${esc(pair[0].name)} y ${esc(pair[1].name)}">${personCard(pair[0])}<span class="tree-couple-link" title="Matrimonio" aria-label="Unión de pareja">💍</span>${personCard(pair[1])}</div>`
          :personCard(pair[0])).join("")}</div>
      </section>`).join("");
  }
  function renderNotices(){
    const el=$("familyNoticeBanner");if(!el)return;
    const now=Date.now();
    const active=(getData().notices||[]).filter(n=>n.enabled!==false&&(!n.startAt||new Date(n.startAt).getTime()<=now));
    el.hidden=!active.length;
    el.innerHTML=active.map(n=>`<article class="family-notice"><span>📣</span><div><strong>${esc(n.title)}</strong><p>${esc(n.message)}</p></div></article>`).join("");
  }
  function renderChallenges(){
    const d=getData(),tab=$("challengesTab"),list=$("challengesList");
    const enabled=!!d.modules?.challenges;
    if(tab)tab.hidden=!enabled;
    if(!list)return;
    const items=d.challenges||[];
    list.innerHTML=items.length?items.map(c=>`
      <article class="admin-challenge-row zsf-member-row ${c.done?"challenge-completed":""}">
        <div><strong>${esc(c.title)}</strong><small>${c.dueDate?"Fecha límite: "+esc(c.dueDate):"Sin fecha límite"}</small>${c.description?`<small>${esc(c.description)}</small>`:""}</div>
        <div class="zsf-row-actions"><button type="button" class="secondary-button" data-toggle-challenge="${esc(c.id)}">${c.done?"Reabrir":"Completar"}</button><button type="button" class="secondary-button danger-outline" data-delete-challenge="${esc(c.id)}">Eliminar</button></div>
      </article>`).join(""):'<div class="empty">Todavía no hay retos. Puedes añadir el primero arriba.</div>';
  }
  window.ZSF_RENDER_TREE=renderTree;
  window.ZSF_RENDER_NOTICES=renderNotices;
  window.ZSF_RENDER_CHALLENGES=renderChallenges;
  window.ZSF_LOAD_LOCAL_DATA=function(){
    try{
      let raw=localStorage.getItem(STORAGE_KEY);
      if(!raw){
        raw=localStorage.getItem("zerostressfamily-family-data-v1");
        if(raw)localStorage.setItem(STORAGE_KEY,raw);
      }
      return raw?JSON.parse(raw):null;
    }catch(e){return null;}
  };
  window.ZSF_SAVE_LOCAL_DATA=function(d){localStorage.setItem(STORAGE_KEY,JSON.stringify(d));};
  document.addEventListener("DOMContentLoaded",()=>{
    $("familySettingsForm")?.addEventListener("submit",e=>{
      e.preventDefault();const d=getData();
      d.familyName=$("familyNameInput").value.trim();
      d.theme=$("familyThemeInput").value.trim()||"Nuestra historia, nuestros momentos";
      d.year=Number($("familyYearInput").value)||new Date().getFullYear();
      d.modules={...(d.modules||{}),challenges:$("challengesEnabledInput").checked};
      persist();setMessage("familySettingsMessage","Configuración guardada.");
    });
    $("memberForm")?.addEventListener("submit",e=>{
      e.preventDefault();const d=getData();
      const name=$("memberNameInput").value.trim();
      const saint=$("memberSaintInput").value.trim();
      if(saint&&!/^(0?[1-9]|[12]\d|3[01])\/(0?[1-9]|1[0-2])$/.test(saint)){setMessage("memberFormMessage","El santo debe tener formato día/mes, por ejemplo 19/09.",true);return;}
      const person={
        id:editingMemberId||`person-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
        name,birthday:$("memberBirthdayInput").value,saint,
        phone:$("memberPhoneInput").value.trim(),email:$("memberEmailInput").value.trim(),
        address:$("memberAddressInput").value.trim(),notes:$("memberNotesInput").value.trim(),
        parent1Id:$("memberParent1Input").value,parent2Id:$("memberParent2Input").value,
        partnerId:$("memberPartnerInput").value
      };
      if(person.parent1Id===person.id||person.parent2Id===person.id){setMessage("memberFormMessage","Una persona no puede figurar como su propio progenitor.",true);return;}
      if(person.partnerId===person.id){setMessage("memberFormMessage","Una persona no puede ser su propia pareja.",true);return;}
      const previous=d.people.find(p=>p.id===person.id)?.partnerId||"";
      if(previous&&previous!==person.partnerId){
        const oldPartner=d.people.find(p=>p.id===previous);
        if(oldPartner&&oldPartner.partnerId===person.id)oldPartner.partnerId="";
      }
      if(person.partnerId){
        const newPartner=d.people.find(p=>p.id===person.partnerId);
        if(newPartner){
          const formerPartner=newPartner.partnerId;
          if(formerPartner&&formerPartner!==person.id){
            const former=d.people.find(p=>p.id===formerPartner);
            if(former&&former.partnerId===newPartner.id)former.partnerId="";
          }
          newPartner.partnerId=person.id;
        }
      }
      if(editingMemberId){const i=d.people.findIndex(p=>p.id===editingMemberId);if(i>=0)d.people[i]=person;}
      else d.people.push(person);
      persist();clearMemberForm();setMessage("memberFormMessage","Familiar guardado.");
    });
    $("cancelMemberEdit")?.addEventListener("click",clearMemberForm);
    $("familyMembersAdminList")?.addEventListener("click",e=>{
      const edit=e.target.closest("[data-edit-member]"),del=e.target.closest("[data-delete-member]");
      if(edit){editMember(edit.dataset.editMember);return;}
      if(del){
        const id=del.dataset.deleteMember;
        if(!confirm("¿Eliminar este familiar? También se quitarán sus relaciones de parentesco."))return;
        const d=getData();
        const removed=d.people.find(p=>p.id===id);
        if(removed?.partnerId){
          const partner=d.people.find(p=>p.id===removed.partnerId);
          if(partner&&partner.partnerId===id)partner.partnerId="";
        }
        d.people=d.people.filter(p=>p.id!==id);
        d.people.forEach(p=>{if(p.parent1Id===id)p.parent1Id="";if(p.parent2Id===id)p.parent2Id="";if(p.partnerId===id)p.partnerId="";});
        persist();
      }
    });
    $("noticeForm")?.addEventListener("submit",e=>{
      e.preventDefault();const d=getData(),id=$("noticeIdInput").value||`notice-${Date.now()}`;
      const notice={id,title:$("noticeTitleInput").value.trim(),message:$("noticeMessageInput").value.trim(),startAt:$("noticeStartInput").value,enabled:$("noticeEnabledInput").checked};
      d.notices=d.notices||[];const i=d.notices.findIndex(n=>n.id===id);if(i>=0)d.notices[i]=notice;else d.notices.push(notice);
      persist();$("noticeForm").reset();$("noticeIdInput").value="";$("cancelNoticeEdit").hidden=true;
    });
    $("cancelNoticeEdit")?.addEventListener("click",()=>{$("noticeForm").reset();$("noticeIdInput").value="";$("cancelNoticeEdit").hidden=true;});
    $("familyNoticesAdminList")?.addEventListener("click",e=>{
      const edit=e.target.closest("[data-edit-notice]"),del=e.target.closest("[data-delete-notice]");
      const d=getData();
      if(edit){const n=d.notices.find(x=>x.id===edit.dataset.editNotice);if(!n)return;
        $("noticeIdInput").value=n.id;$("noticeTitleInput").value=n.title;$("noticeMessageInput").value=n.message;
        $("noticeStartInput").value=n.startAt||"";$("noticeEnabledInput").checked=n.enabled!==false;$("cancelNoticeEdit").hidden=false;
        $("noticeForm").scrollIntoView({behavior:"smooth",block:"center"});
      }
      if(del&&confirm("¿Eliminar este aviso?")){d.notices=d.notices.filter(n=>n.id!==del.dataset.deleteNotice);persist();}
    });
    $("exportFamilyData")?.addEventListener("click",()=>{
      const blob=new Blob([JSON.stringify(getData(),null,2)],{type:"application/json"});
      const url=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=url;a.download="ZeroStressFamily-datos-familiares.json";a.click();URL.revokeObjectURL(url);
      setMessage("backupMessage","Copia exportada.");
    });
    $("importFamilyData")?.addEventListener("change",async e=>{
      const file=e.target.files?.[0];if(!file)return;
      try{
        const imported=JSON.parse(await file.text());
        if(!imported||!Array.isArray(imported.people))throw new Error("El archivo no contiene una lista de familiares válida.");
        if(!confirm("La importación sustituirá los datos familiares actuales. ¿Continuar?"))return;
        const current=getData();const next={...current,...imported,people:imported.people,notices:Array.isArray(imported.notices)?imported.notices:[],challenges:Array.isArray(imported.challenges)?imported.challenges:[],reminders:current.reminders||[]};
        window.ZSF_UPDATE_DATA(next);window.ZSF_SAVE_LOCAL_DATA(next);renderAdminLists();fillSettings();
        setMessage("backupMessage","Datos importados correctamente.");
      }catch(err){setMessage("backupMessage",err.message||"No se pudo importar el archivo.",true);}
      finally{e.target.value="";}
    });
    $("challengeForm")?.addEventListener("submit",e=>{
      e.preventDefault();const d=getData();
      d.challenges=d.challenges||[];
      d.challenges.push({id:`challenge-${Date.now()}`,title:$("challengeTitleInput").value.trim(),description:$("challengeDescriptionInput").value.trim(),dueDate:$("challengeDueInput").value,done:false});
      $("challengeForm").reset();persist();
    });
    $("challengesList")?.addEventListener("click",e=>{
      const toggle=e.target.closest("[data-toggle-challenge]"),del=e.target.closest("[data-delete-challenge]"),d=getData();
      if(toggle){const item=(d.challenges||[]).find(c=>c.id===toggle.dataset.toggleChallenge);if(item)item.done=!item.done;persist();}
      if(del&&confirm("¿Eliminar este reto?")){d.challenges=d.challenges.filter(c=>c.id!==del.dataset.deleteChallenge);persist();}
    });
    $("resetFamilyData")?.addEventListener("click",()=>{
      if(!confirm("Se borrarán los miembros, fechas, avisos y configuración de esta familia en este navegador. ¿Continuar?"))return;
      const d={familyName:"Mi familia",theme:"Nuestra historia, nuestros momentos",year:new Date().getFullYear(),people:[],reminders:[],notices:[],challenges:[],modules:{challenges:false}};
      try{localStorage.removeItem("zerostressfamily-reminders-v2:local-family-admin");localStorage.removeItem("zerostressfamily-shown-reminders-v2:local-family-admin");}catch(e){}
      window.ZSF_UPDATE_DATA(d);window.ZSF_SAVE_LOCAL_DATA(d);fillSettings();clearMemberForm();renderAdminLists();
      setMessage("backupMessage","El espacio familiar se ha vaciado.");
    });
    $("menuAdmin")?.addEventListener("click",()=>setTimeout(fillSettings,50));
    fillSettings();
  });
})();
