import { useEffect, useState } from "react";

// Auch nach Standby auf den aktuellen Tag und die laufende Minute springen.
export function useMinute() {
  const [,setMinute]=useState(()=>Math.floor(Date.now()/60000));
  useEffect(()=>{
    let handle;
    function tick() {
      clearTimeout(handle);
      if (document.hidden) return;
      const now=Date.now();
      setMinute(Math.floor(now/60000));
      handle=setTimeout(tick,60000-now%60000+25);
    }
    tick();
    document.addEventListener("visibilitychange",tick);
    window.addEventListener("pageshow",tick);
    return ()=>{
      clearTimeout(handle);
      document.removeEventListener("visibilitychange",tick);
      window.removeEventListener("pageshow",tick);
    };
  },[]);
}
