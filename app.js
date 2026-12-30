const $=id=>document.getElementById(id);
let items=[],source='';
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const open=()=>items.filter(i=>i.status!=='Confirmed');

function answer(item,text){
  text=text.trim(); if(!text)return;
  const no=/^no\b/i.test(text), yes=/^yes\b/i.test(text), question=item.q[0];
  if(item.kind==='feature'&&(no||yes)){item.line=(no?'Not included: ':'')+item.key;if(no)item.kind='excluded'}
  else item.line=question+' '+text;
  Object.assign(item,{status:'Confirmed',quote:text,by:'Client answer',q:null,edited:false});render();
}
function render(){
  $('brief').replaceChildren(); $('qs').replaceChildren(); $('check').replaceChildren();
  for(const status of ['Confirmed','Unclear','Missing']){
    const list=items.filter(i=>i.status===status);
    $('brief').append(el('h3',status+' ('+list.length+')'));
    for(const i of list){
      const box=el('div','','line '+status), input=el('input'), flag=el('small',i.edited?'Edited or added by you':'','flag');
      input.value=i.line; input.setAttribute('aria-label',status+' line');
      input.oninput=()=>{i.line=input.value;i.edited=true;flag.textContent='Edited or added by you';checklist()};
      const del=el('button','Remove','alt'); del.onclick=()=>{items.splice(items.indexOf(i),1);render()};
      box.append(el('b',status),input,el('small',i.quote?(i.by||'Request says')+': “'+i.quote+'”':'No supporting quote'),flag,del);
      $('brief').append(box);
    }
  }
  for(const i of open().filter(i=>i.q)){
    const [q,a,b]=i.q, li=el('li'), other=el('input'), save=el('button','Save answer','alt');
    li.append(el('div',q));
    for(const [tag,t] of [['A',a],['B',b]]){
      const btn=el('button',tag+': '+t,'alt');
      // options that ask for detail prefill the box; the rest record directly
      btn.onclick=()=>/please|share|list/i.test(t)?(other.value=t.replace(/ \(.*\)| you like| what it must do or show/,'')+': ',other.focus()):answer(i,t);
      li.append(btn,' ');
    }
    other.placeholder="Or type the client's answer"; other.setAttribute('aria-label','Answer to: '+q);
    save.onclick=()=>answer(i,other.value); li.append(other,save); $('qs').append(li);
  }
  if(!open().length)$('qs').append(el('li','No open questions.'));
  const done=items.length-open().length;$('count').textContent=done+' of '+items.length+' points settled';$('fill').style.width=(items.length?done/items.length*100:0)+'%';
  checklist();
}
function deliverables(){
  return items.filter(i=>i.kind!=='excluded'&&(i.kind==='deliverable'||i.kind==='feature'||i.kind==='added'))
    .map(i=>i.line+(i.status==='Confirmed'?'':' (to be confirmed)'));
}
function checklist(){
  $('check').replaceChildren(...deliverables().map(t=>{const li=el('li'),l=el('label'),c=el('input');c.type='checkbox';c.style.width='auto';l.append(c,' '+t);li.append(l);return li}));
}
function briefText(){
  const block=s=>s.toUpperCase()+'\n'+(items.filter(i=>i.status===s).map(i=>'- '+i.line+(s!=='Confirmed'?' [To be confirmed]':'')+(i.quote?' ("'+i.quote+'")':'')+(i.edited?' [edited by author]':'')).join('\n')||'- None');
  return 'DRAFT BRIEF\n\nOriginal request:\n'+source+'\n\n'+['Confirmed','Unclear','Missing'].map(block).join('\n\n')+'\n\nCHECKLIST\n'+deliverables().map(t=>'[ ] '+t).join('\n');
}
async function copy(text){
  try{await navigator.clipboard.writeText(text);$('msg').textContent='Copied.';alert('Copied.')}
  catch{prompt('Copy this text:',text)}
}
$('go').onclick=()=>{
  source=$('req').value.trim();
  if(!source){$('msg').textContent='Paste a request first.';return}
  items=analyse(source);
  const quotes=[...new Set(items.map(i=>i.quote).filter(Boolean))];
  let html=esc(source);for(const q of quotes)html=html.replace(esc(q),m=>'<mark>'+m+'</mark>');
  $('orig').innerHTML=html; $('out').hidden=false; $('msg').textContent='Draft ready below.'; render();
};
$('sample').onclick=()=>{$('req').value="Hi, I need a modern website for my bakery soon. It should have a photo gallery and a contact form. No login. Maybe online payment later. I will send the photos.";$('go').click()};
$('add').onclick=()=>{items.push({key:'added'+Date.now(),status:'Unclear',line:'New requirement',quote:'',kind:'added',edited:true});render()};
$('copyB').onclick=()=>copy(briefText());
$('copyQ').onclick=()=>copy(open().filter(i=>i.q).map((i,n)=>(n+1)+'. '+i.q[0]+'\n   A: '+i.q[1]+'\n   B: '+i.q[2]).join('\n'));
