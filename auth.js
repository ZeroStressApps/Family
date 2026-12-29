(function(){
  "use strict";
  const STORAGE_KEY="zerostressfamily-family-data-v2";
  const authScreen=document.getElementById("authScreen");
  const userBar=document.getElementById("userBar");
  const currentUserName=document.getElementById("currentUserName");
  const menuAdmin=document.getElementById("menuAdmin");
  const menuPassword=document.getElementById("menuPassword");
  const logoutBtn=document.getElementById("logoutBtn");
  const setupDialog=document.getElementById("familySetupDialog");
  const setupForm=document.getElementById("familySetupForm");

  function setLocked(value){document.body.classList.toggle("zsf-locked",!!value);}
  function readData(){
    try{
      let raw=localStorage.getItem(STORAGE_KEY);
      if(!raw){
        raw=localStorage.getItem("zerostressfamily-family-data-v1");
        if(raw)localStorage.setItem(STORAGE_KEY,raw);
      }
      return raw?JSON.parse(raw):null;
    }catch(e){return null;}
  }
  function saveData(d){localStorage.setItem(STORAGE_KEY,JSON.stringify(d));}
  function enterFamily(d){
    window.ZSF_LOAD_FAMILY_DATA(d);
    const adminName=localStorage.getItem("zerostressfamily-admin-name")||"Administrador/a";
    window.ZSF_CURRENT_USER={uid:"local-family-admin",email:"",name:adminName,role:"administrador",familyMember:{name:adminName}};
    window.ZSF_IS_ADMIN=true;
    window.ZSF_AUTH_CURRENT_USER={uid:"local-family-admin",email:""};
    window.ZSF_CURRENT_MEMBER_NAME=adminName;
    if(currentUserName)currentUserName.textContent=adminName;
    if(menuAdmin)menuAdmin.hidden=false;
    if(menuPassword)menuPassword.hidden=true;
    if(logoutBtn)logoutBtn.hidden=true;
    if(authScreen)authScreen.hidden=true;
    if(userBar)userBar.hidden=false;
    setLocked(false);
    if(window.ZSF_SET_REMINDER_USER)window.ZSF_SET_REMINDER_USER("local-family-admin",adminName);
    if(typeof window.switchView==="function")window.switchView("calendar");
    if(window.ZSF_RENDER_TREE)window.ZSF_RENDER_TREE();
    if(window.ZSF_RENDER_NOTICES)window.ZSF_RENDER_NOTICES();
  }
  window.ZSF_ENTER_FAMILY=enterFamily;
  window.ZSF_STORAGE_KEY=STORAGE_KEY;

  document.getElementById("startFamilySetup")?.addEventListener("click",()=>{
    if(setupDialog&&!setupDialog.open)setupDialog.showModal();
  });
  document.getElementById("enterExistingFamily")?.addEventListener("click",()=>{
    const d=readData();if(d)enterFamily(d);
  });
  setupForm?.addEventListener("submit",e=>{
    e.preventDefault();
    const d={
      familyName:document.getElementById("setupFamilyName").value.trim(),
      theme:document.getElementById("setupFamilyTheme").value.trim()||"Nuestra historia, nuestros momentos",
      year:new Date().getFullYear(),people:[],reminders:[],notices:[],challenges:[],modules:{challenges:false}
    };
    const admin=document.getElementById("setupAdminName").value.trim();
    if(!d.familyName||!admin)return;
    localStorage.setItem("zerostressfamily-admin-name",admin);
    saveData(d);
    if(setupDialog?.open)setupDialog.close();
    enterFamily(d);
  });
  const userMenuBtn=document.getElementById("userMenuBtn");
  const userMenu=document.getElementById("userMenu");
  const menuAdminBtn=document.getElementById("menuAdmin");
  const menuReminders=document.getElementById("menuReminders");
  function closeMenu(){if(userMenu){userMenu.hidden=true;userMenuBtn?.setAttribute("aria-expanded","false");}}
  userMenuBtn?.addEventListener("click",e=>{e.stopPropagation();if(userMenu?.hidden){userMenu.hidden=false;userMenuBtn.setAttribute("aria-expanded","true");}else closeMenu();});
  document.addEventListener("click",e=>{if(userMenu&&!userMenu.hidden&&!e.target.closest(".user-menu-wrap"))closeMenu();});
  menuAdminBtn?.addEventListener("click",()=>{closeMenu();if(window.switchView)window.switchView("admin");window.scrollTo({top:0,behavior:"smooth"});});
  menuReminders?.addEventListener("click",()=>{closeMenu();if(window.switchView)window.switchView("reminders");window.scrollTo({top:0,behavior:"smooth"});});
  logoutBtn?.addEventListener("click",()=>{
    closeMenu();
    if(confirm("Vas a salir del espacio familiar en este navegador. Los datos no se borrarán.")){
      if(authScreen)authScreen.hidden=false;
      if(userBar)userBar.hidden=true;
      setLocked(true);
    }
  });

  const existing=readData();
  if(existing&&existing.familyName){
    enterFamily(existing);
    const existingBtn=document.getElementById("enterExistingFamily");if(existingBtn)existingBtn.hidden=true;
  }else{
    setLocked(true);
    if(authScreen)authScreen.hidden=false;
    const start=document.getElementById("startFamilySetup");if(start)start.textContent="Crear espacio familiar";
  }
})();
