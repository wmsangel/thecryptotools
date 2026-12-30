/**
 * ============================================================================
 * Recovery from a missing build chunk.
 * ============================================================================
 * Right after a deploy the new HTML can reach a visitor before every
 * /_next/static/ file has reached their edge location, and a tab left open
 * across a deploy can ask for a chunk that no longer exists. Either way one 404
 * turns the whole page into "Application error". A reload fixes both, so this
 * does it for the visitor — at most twice in two minutes, so that a file which
 * is really gone can never become a reload loop.
 *
 * A plain string, not a module: it has to run from <head>, before and
 * independently of the chunks whose failure it handles.
 */
export const CHUNK_GUARD_SCRIPT = `(function(w){
var KEY='tct-chunk-reload',MAX=2,WINDOW_MS=120000,pending=false;
function reload(){
if(pending)return true;
if(w.navigator.onLine===false)return false;
var now=Date.now(),s;
try{
s=JSON.parse(w.sessionStorage.getItem(KEY)||'null');
if(!s||now-s.t>WINDOW_MS)s={n:0,t:now};
if(s.n>=MAX)return false;
s.n++;
w.sessionStorage.setItem(KEY,JSON.stringify(s));
}catch(e){return false;}
pending=true;
w.setTimeout(function(){w.location.reload();},s.n===1?1000:5000);
return true;
}
w.__tctChunkReload=reload;
w.addEventListener('error',function(e){
var el=e.target,u='';
if(el&&el.tagName==='SCRIPT')u=el.src;
else if(el&&el.tagName==='LINK'&&el.rel==='stylesheet')u=el.href;
if(u&&u.indexOf('/_next/static/')!==-1)reload();
},true);
w.addEventListener('unhandledrejection',function(e){
if(e.reason&&e.reason.name==='ChunkLoadError')reload();
});
})(window);`;

export function isChunkLoadError(error: { name?: string; message?: string }): boolean {
  return error.name === "ChunkLoadError" || /Loading (CSS )?chunk \S+ failed/.test(error.message ?? "");
}
