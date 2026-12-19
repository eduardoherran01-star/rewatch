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
  const response=await fetcher(url.href,{method:'GET',redirect:'manual',headers:{Accept:'text/html'},signal:AbortSignal.timeout(8000)});
  if(response.status!==200)throw new Error('La plataforma no permitió consultar la información pública del enlace');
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
