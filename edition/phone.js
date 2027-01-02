// Keep one set of links, handlers and accessible names across the breakpoint.
// In a story the tab bar travels with the other tools, leaving the page clear.
;(()=>{
 const bar=document.querySelector('header'),nav=bar.querySelector('nav');
 const actions=bar.querySelector('.actions'),kit=bar.querySelector('.share-kit');
 const [theme,find,about,surprise,more,tools]=['theme','find','about','surprise','more','phone-tools'].map(id=>document.getElementById(id));
 let inStory=false,lastLayout='desktop';
 function toggle(open){
   tools.inert=!open;
   tools.hidden=!open;
   more.setAttribute('aria-expanded',String(open));
 }
 function arrange(story){
   inStory=story;
   const layout=window.phoneMap.matches?(story?'story':'map'):'desktop';
   toggle(false);
   if(layout===lastLayout)return;
   if(layout==='story')tools.append(nav);
   else bar.insertBefore(nav,actions);
   const visible=layout==='desktop'?[theme,kit,find,about,surprise]:[find,story?kit:theme];
   visible.forEach(el=>actions.insertBefore(el,more));
   if(layout!=='desktop')tools.append(surprise,story?theme:kit,about);
   lastLayout=layout;
 }
 more.addEventListener('click',()=>toggle(tools.hidden));
 document.addEventListener('pointerdown',e=>{
   if(!tools.hidden&&!tools.contains(e.target)&&!more.contains(e.target))toggle(false);
 });
 document.addEventListener('focusin',e=>{
   if(!tools.hidden&&!tools.contains(e.target)&&e.target!==more)toggle(false);
 });
 tools.addEventListener('click',e=>{
   if(e.target.closest('a,#surprise,#theme,#about'))toggle(false);
 });
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!tools.hidden&&!kit.querySelector('.share-options')){
     e.preventDefault();
     e.stopImmediatePropagation();
     toggle(false);
     more.focus();
   }
 },true);
 window.phoneMap.addEventListener('change',()=>arrange(inStory));
 window.syncPocket=arrange;
})();
