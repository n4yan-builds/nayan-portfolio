import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import {SUPABASE_URL,SUPABASE_KEY,ADMIN_UID} from './config.js';
const db=createClient(SUPABASE_URL,SUPABASE_KEY);
async function admin(){const {data,error}=await db.auth.getUser();if(error||data.user?.id!==ADMIN_UID)throw Error('Admin access required');}
const $=id=>document.getElementById(id);const defaults={name:'Nayan Rai',initials:'NR.',intro:'Engineering intelligent systems. Capturing stories through a lens.',bio:'An aspiring computer science engineer exploring the space where intelligent systems meet visual culture.',portrait:'',background:'',github:'',instagram:'',linkedin:'',resume:'',showreel:'',projects:[{title:'Smart Backpack',description:'IoT and embedded systems project',url:'',image:''},{title:'SMS Shield',description:'Software project',url:'',image:''},{title:'Jewel Try-On',description:'Virtual try-on project',url:'',image:''}],gallery:[],achievements:[]};let data=structuredClone(defaults);const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};function url(v){try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}function link(label,v){const a=el('a',label);if(url(v)){a.href=url(v);a.target='_blank';a.rel='noopener noreferrer'}else a.textContent+=' (not added)';return a}function render(){for(const k of ['name','intro','bio'])$(k).textContent=data[k]||'';$('brand').textContent=data.initials; $('heroName').textContent=data.name; const bg=url(data.background); $('heroBackground').style.backgroundImage=bg?'url('+JSON.stringify(bg)+')':'';const portrait=url(data.portrait)||'portrait-placeholder.svg';for(const id of ['portrait']){const p=$(id);p.hidden=false;p.src=portrait;p.alt=url(data.portrait)?'Portfolio portrait':'Illustrative placeholder portrait';}for(const k of ['projects','gallery','achievements']){$(k).replaceChildren();if(!data[k].length)$(k).append(el('p','Content coming soon.'));for(const item of data[k]){const a=el('article');if(url(item.image)){const im=el('img');im.src=url(item.image);im.alt=item.title||'';a.append(im)}a.append(el('h3',item.title),el('p',item.description));if(item.url)a.append(link('View ↗',item.url));$(k).append(a)}}const socialPlatforms = [
    { key: 'github', name: 'GitHub', icon: 'fa-brands fa-github' },
    { key: 'instagram', name: 'Instagram', icon: 'fa-brands fa-instagram' },
    { key: 'linkedin', name: 'LinkedIn', icon: 'fa-brands fa-linkedin' },
    { key: 'resume', name: 'Resume', icon: 'fa-solid fa-file-pdf' },
    { key: 'showreel', name: 'Showreel', icon: 'fa-solid fa-film' }
];

$('links').replaceChildren();

socialPlatforms.forEach(platform => {
    const validUrl = url(data[platform.key]);

    if (!validUrl) return;

    const a = document.createElement('a');
    a.href = validUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';

    const icon = document.createElement('i');
    icon.className = platform.icon;
    icon.setAttribute('aria-hidden', 'true');

    const label = document.createElement('span');
    label.textContent = platform.name;

    a.append(icon, label);
    $('links').append(a);
});}async function api(path,method='GET',body){let result;if(path==='content'&&method==='GET'){result=await db.from('portfolio').select('content').eq('id',1).single();if(result.error)throw result.error;return result.data.content}if(path==='login'){result=await db.auth.signInWithPassword(body);if(result.error)throw result.error;try{await admin()}catch(e){await db.auth.signOut();throw e}return}if(path==='logout'){result=await db.auth.signOut();if(result.error)throw result.error;return}await admin();if(path==='session')return;if(path==='content'&&method==='PUT'){result=await db.from('portfolio').update({content:body,updated_at:new Date().toISOString()}).eq('id',1).select('id').single();if(result.error)throw result.error;return}throw Error('Unknown request')}
async function load(){try{const d=await api('content');if(d)data={...defaults,...d}}catch(e){console.warn(e);status('Could not load saved content: '+e.message)}render()}function status(t){$('status').textContent=t}function editor(){ $('login').hidden=true;$('editor').hidden=false;const f=$('fields');f.replaceChildren();function field(parent,obj,k){const l=el('label',k);const input=el(k==='description'||k==='bio'?'textarea':'input');input.value=obj[k]||'';input.oninput=()=>obj[k]=input.value;l.append(input);if(['portrait','image','background'].includes(k)){const upload=el('input');upload.type='file';upload.accept='image/jpeg,image/png,image/webp';upload.onchange=async()=>{const file=upload.files[0];if(!file)return;upload.disabled=true;$('save').disabled=true;try{await admin();const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type];if(!ext||file.size>10*1024*1024)throw Error('Choose JPEG, PNG or WebP up to 10 MB');const path=crypto.randomUUID()+'.'+ext;const {error}=await db.storage.from('portfolio-media').upload(path,file,{contentType:file.type});if(error)throw error;obj[k]=db.storage.from('portfolio-media').getPublicUrl(path).data.publicUrl;input.value=obj[k];status('Uploaded. Click Save changes to publish.')}catch(e){status(e.message)}finally{upload.disabled=false;$('save').disabled=false}};l.append(upload)}parent.append(l)}for(const k of Object.keys(defaults).filter(k=>!Array.isArray(defaults[k])))field(f,data,k);for(const k of ['projects','gallery','achievements']){f.append(el('h3',k));data[k].forEach((item,i)=>{const b=el('fieldset');for(const key of ['title','description','image','url'])field(b,item,key);const remove=el('button','Remove');remove.onclick=()=>{data[k].splice(i,1);editor()};b.append(remove);f.append(b)});const add=el('button','Add '+k);add.onclick=()=>{data[k].push({title:'',description:'',image:'',url:''});editor()};f.append(add)}}$('menu').onclick=()=>document.querySelector('nav').classList.toggle('open');$('studio').onclick=async()=>{$('room').showModal();status('');try{await api('session');editor()}catch{$('login').hidden=false;$('editor').hidden=true}};$('close').onclick=()=>$('room').close();$('login').onsubmit=async e=>{e.preventDefault();try{await api('login','POST',Object.fromEntries(new FormData(e.target)));e.target.reset();editor();status('Signed in')}catch(e){status(e.message)}};$('save').onclick=async()=>{try{await api('content','PUT',data);render();status('Saved')}catch(e){status(e.message)}};$('logout').onclick=async()=>{try{await api('logout','POST',{});$('editor').hidden=true;$('login').hidden=false;status('Signed out')}catch(e){status(e.message)}};load();
