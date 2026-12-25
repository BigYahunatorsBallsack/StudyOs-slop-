import { useEffect, useRef, useState } from "react";
import { annotate } from "../lib/zulip.js";
import { cleanIds, sourcesFor } from "../lib/zulipRules.js";

const empty = {messages:[],before:{},missing:[],stamp:0,error:"",loading:false};
const byId = list => [...new Map(list.map(m=>[m.id,m])).values()].sort((a,b)=>b.id-a.id);

/* Der Schlüssel wechselt sofort bei Konto-, Kanal- oder Filterwechsel.
   Späte Antworten dürfen niemals in einem anderen Konto sichtbar werden. */
export function useZulipQuery(cloud, owner, ids, opts = {}, auto = false) {
  const key = ids.length && owner ? JSON.stringify({owner,ids,opts}) : "";
  const [result,setResult] = useState({...empty,key:""});
  const latest = useRef(cloud);
  latest.current = cloud;
  const running = useRef(null);
  const state = result.key === key ? result : {...empty,loading:!!key};
  const fetchPage = async (before = null) => {
    if (!key || running.current?.key === key) return;
    const token = {key};
    running.current = token;
    setResult(prev=>({...(prev.key === key ? prev : empty), key, loading:true, error:""}));
    try {
      const args = before ? { ids:Object.keys(before).map(Number),before } : {ids};
      const next = await latest.current.zulip({op:"messages", ...opts, ...args});
      if (running.current !== token) return;
      setResult(prev=>{
        const missing = [...new Set([...(before ? prev.missing : []),...next.missing])];
        const messages = byId([...(before ? prev.messages : []),...next.messages]).filter(m=>!missing.includes(m.channelId));
        return {...empty, key, messages, missing, before:next.before, stamp:Date.now()};
      });
    } catch (e) {
      if (running.current === token) setResult({...empty,key,error:e.message || "Abruf fehlgeschlagen."});
    } finally { if (running.current === token) running.current=null; }
  };
  useEffect(()=>{
    if (!key) { setResult({...empty,key:""}); return; }
    let last = Date.now();
    const update = () => {
      if (document.visibilityState === "hidden" || Date.now()-last < 60000) return;
      last=Date.now();
      fetchPage();
    };
    fetchPage();
    const timer = auto ? setInterval(update, 5*60000) : null;
    if (auto) {
      window.addEventListener("online",update);
      document.addEventListener("visibilitychange",update);
    }
    return ()=>{
      running.current=null;
      clearInterval(timer);
      window.removeEventListener("online",update);
      document.removeEventListener("visibilitychange",update);
    };
  },[key,auto]);
  return {...state, refresh:()=>fetchPage(), older:Object.keys(state.before).length ? ()=>fetchPage(state.before) : null};
}

export function useZulip(cloud,data,ready) {
  const owner = ready && cloud.phase === "ready" && !cloud.foreign ? cloud.user?.id || "" : "";
  const config = data.settings?.zulip;
  const active = !!owner && config?.owner === owner;
  const sources = active ? sourcesFor(config,data.modules) : [];
  const people = active ? cleanIds(config.people,30) : [];
  const page = useZulipQuery(cloud,owner,sources.map(s=>s.id),{},true);
  const [copy,setCopy] = useState({owner:"",messages:[]});
  useEffect(()=>{ setCopy({owner,messages:[]}); },[owner]);
  const local = copy.owner === owner ? copy.messages.filter(m=>!sources.some(s=>s.moduleId === m.moduleId) &&
    data.modules.some(mod=>mod.id === m.moduleId && !mod.archived)) : [];
  const importCopy = (mid,items) => setCopy({owner,messages:byId([...local.filter(m=>m.moduleId !== mid && m.channelId !== items[0]?.channelId),...items])});
  return { ...page, owner, sources, people, importCopy,
    messages:byId([...annotate(page.messages,sources,people),...local]), active };
}
