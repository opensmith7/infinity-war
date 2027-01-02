'use strict';

const languageKey='iron-front:language:1';
const supportedLanguages=['ko','en','zh','ja','zh-Hant'];
const translationCatalog=new Map((gameTranslations.trim()+'\n'+battleReportTranslations.trim()).split('\n').map(row=>{
  const [source,...translations]=row.split('|');
  return [source,translations];
}));

function browserGameLanguage(preferences=navigator.languages,fallback=navigator.language){
  for(const preference of [...(preferences||[]),fallback]){
    const [language,...subtags]=preference?.toLowerCase().split(/[-_]/)??[];
    if(language==='zh'){
      const [script,following]=subtags;
      const region=script?.length===4?following:script;
      if(script==='hant'||(script!=='hans'&&['tw','hk','mo'].includes(region)))return 'zh-Hant';
      return 'zh';
    }
    if(supportedLanguages.includes(language))return language;
  }
  return 'en';
}

let selectedGameLanguage;
try{
  const saved=localStorage.getItem(languageKey);
  if(supportedLanguages.includes(saved))selectedGameLanguage=saved;
}catch{}
let gameLanguage=selectedGameLanguage??browserGameLanguage();

const allLocalizedPatterns=[...localizedPatterns,...battleReportPatterns,...structuredUiPatterns];

function gameText(source){
  const index=supportedLanguages.indexOf(gameLanguage)-1;
  if(index<0)return source;
  const exact=translationCatalog.get(source)?.[index];
  if(exact)return exact;
  if(source.includes(' · '))return source.split(' · ').map(gameText).join(' · ');
  for(const [pattern,...labels] of allLocalizedPatterns){
    const match=source.match(pattern);
    if(match)return labels[index].replace(/\{(\d+)\}/g,(_,slot)=>gameText(match[Number(slot)]??''));
  }
  return source.split(/( → | \/ |, )/).map(part=>translationCatalog.get(part)?.[index]
    ??(part===source?part:gameText(part))).join('');
}

const localizedNodes=new WeakMap();
const localizedAttributes=['title','aria-label','alt','placeholder'];
const localeObserver=new MutationObserver(localizeChanges);

function translateValue(node,key,value,write){
  if(!value)return;
  let records=localizedNodes.get(node);
  if(!records?.has(key)&&!/[가-힣]/.test(value)&&!translationCatalog.has(value.trim()))return;
  if(!records){records=new Map();localizedNodes.set(node,records);}
  const record=records.get(key);
  const source=record?.rendered===value?record.source:value;
  const trimmed=source.trim();
  const compact=key==='text'&&node.parentElement?.hasAttribute('data-compact-copy');
  const short=compact?compactTranslations[trimmed]?.[gameLanguage]:undefined;
  const rendered=source.replace(trimmed,()=>short??gameText(trimmed));
  records.set(key,{source,rendered});
  if(rendered!==value)write(rendered);
}

function translateNode(node){
  if(node.nodeType===Node.TEXT_NODE){
    if(node.parentElement?.closest('script,style,[data-language]'))return;
    translateValue(node,'text',node.data,value=>{node.data=value;});
  }else if(node.nodeType===Node.ELEMENT_NODE){
    if(node.matches('script,style,[data-language]'))return;
    for(const attr of localizedAttributes){
      translateValue(node,attr,node.getAttribute(attr),value=>node.setAttribute(attr,value));
    }
    for(const child of node.childNodes)translateNode(child);
  }
}

function observeLocale(){
  localeObserver.observe(document.documentElement,{
    subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:localizedAttributes
  });
}

function localizeChanges(changes){
  localeObserver.disconnect();
  for(const change of changes){
    if(change.type==='attributes'){
      const {target,attributeName}=change;
      translateValue(target,attributeName,target.getAttribute(attributeName),value=>target.setAttribute(attributeName,value));
    }else if(change.type==='characterData')translateNode(change.target);
    else for(const child of change.addedNodes)translateNode(child);
  }
  observeLocale();
}

const languageControls=document.querySelectorAll('[data-language]');
function applyGameLanguage(){
  localeObserver.disconnect();
  document.documentElement.lang=gameLanguage==='zh'?'zh-Hans':gameLanguage;
  for(const control of languageControls)control.value=gameLanguage;
  translateNode(document.documentElement);
  observeLocale();
  document.dispatchEvent(new Event('game-language-change'));
}

for(const control of languageControls)control.addEventListener('change',()=>{
  if(!supportedLanguages.includes(control.value))return;
  selectedGameLanguage=gameLanguage=control.value;
  try{localStorage.setItem(languageKey,gameLanguage);}catch{}
  applyGameLanguage();
});

window.addEventListener('languagechange',()=>{
  if(selectedGameLanguage)return;
  gameLanguage=browserGameLanguage();
  applyGameLanguage();
});

applyGameLanguage();
