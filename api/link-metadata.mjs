// Conservative public metadata retrieval. This does NOT download audio, captions, or video.
// Only retrieve explicitly supported public video-host pages (no arbitrary URL fetching).
const HOSTS=['youtube.com','youtu.be','tiktok.com','instagram.com','facebook.com','fb.watch'];
function platformUrl(raw){
  if(typeof raw!=='string'||raw.length>2048)throw new Error('Enlace demasiado largo o inválido');
  let url;try{url=new URL(raw);}catch{throw new Error('Enlace inválido');}
  if(url.protocol!=='https:'||url.username||url.password||url.port)throw new Error('Solo se admiten enlaces HTTPS públicos');
  const hostname=url.hostname.toLowerCase();
  if(!HOSTS.some(host=>hostname===host||hostname.endsWith('.'+host)))throw new Error('La plataforma del enlace aún no admite análisis automático');
  if(!url.pathname||url.pathname==='/')throw new Error('Proporciona el enlace directo de un video');
  url.hash='';
  return url;
}
function decodeText(s){
  return s.replace(/&(?:amp|quot|apos|lt|gt|nbsp|#(\d+)|#x([0-9a-f]+));/gi,(m,d,h)=>{
    const table={'&amp;':'&','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>','&nbsp;':' '};
    if(d||h){const n=parseInt(d||h,d?10:16);return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):'';}
    return table[m.toLowerCase()]??m;
  }).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
}
function metadataFields(html){
  const meta={};
  for(const match of html.matchAll(/<meta\s+[^>]*>/gi)){
    const attrs={};
    for(const attr of match[0].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attrs[attr[1].toLowerCase()]=attr[2]??attr[3];
    const key=(attrs.property||attrs.name||'').toLowerCase();
    if(['og:title','og:description','description','twitter:description','twitter:title'].includes(key) && attrs.content)meta[key]=decodeText(attrs.content);
  }
  return {title:(meta['og:title']||meta['twitter:title']||'').slice(0,200),
    description:(meta['og:description']||meta['description']||meta['twitter:description']||'').slice(0,6000)};
}
async function publicDescription(raw,fetcher=fetch){
  const url=platformUrl(raw);
  let target=url;
  let response;
  const signal=AbortSignal.timeout(8000);
  const family=u=>['facebook.com','fb.watch'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h))?'facebook': ['youtube.com','youtu.be'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h))?'youtube':u.hostname.endsWith('tiktok.com')?'tiktok':'instagram';
  for(let hop=0;hop<=4;hop++){
    response=await fetcher(target.href,{method:'GET',redirect:'manual',headers:{Accept:'text/html'},signal});
    if(![301,302,303,307,308].includes(response.status))break;
    const location=response.headers.get('location');
    await response.body?.cancel().catch(()=>{});
    if(!location||hop===4)throw new Error('No se pudo resolver el enlace compartido. Usa el enlace directo del video.');
    const candidate=platformUrl(new URL(location,target).href);
    if(family(candidate)!==family(url))throw new Error('Redirección fuera de la plataforma no permitida');
    if(/\/(login|checkpoint|consent|oauth)(\/|\.php|$)/i.test(candidate.pathname))throw new Error('La plataforma requiere iniciar sesión; no hay acceso público autorizado al video.');
    target=candidate;
  }
  if(response.status!==200)throw new Error('La plataforma no permitió consultar la información pública del enlace (HTTP '+response.status+').');
  if(!(response.headers.get('content-type')||'').toLowerCase().includes('text/html'))throw new Error('No hay una descripción pública disponible');
  const reader=response.body?.getReader();
  if(!reader)throw new Error('No se pudo consultar la página pública');
  const chunks=[];let total=0;
  try{
    while(total<240000){
      const part=await reader.read();if(part.done)break;
      total+=part.value.byteLength;
      chunks.push(part.value);
    }
  }finally{await reader.cancel().catch(()=>{});}
  const bytes=new Uint8Array(total);let offset=0;
  for(const part of chunks){bytes.set(part,offset);offset+=part.byteLength;}
  const fields=metadataFields(new TextDecoder().decode(bytes));
  const description=fields.description;
  if(description.length<100 || description.split(/\s+/).length<16 ||
     /^(enjoy the videos and music you love|log in to|watch videos|inicia sesión)/i.test(description)){
    throw new Error('El enlace no ofrece una descripción suficientemente detallada. No se puede resumir el contenido real del video con los datos disponibles.');
  }
  return {type:'description',text:'Título público: '+(fields.title||'Sin título')+'\nDescripción pública: '+description,
    url:url.href,origin:'link_metadata',videoGrounded:false};
}
export { platformUrl, metadataFields, publicDescription };
