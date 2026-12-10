import { randomUUID } from "crypto";
export type MediaItem = { id:string; publicId:string; secureUrl:string; resourceType:string; format:string; bytes:number; width?:number; height?:number; alt:string; order:number; createdAt:string; kind?:"cover"|"hero"|"gallery" };
export type PortfolioFields = { subtitle:string; category:string; year:string; shortDescription:string; result:string; coverImage:string; hoverImage:string; heroImage:string; images:string[]; videos:string[]; services:string[]; tools:string[]; client:string; credits:string[]; color:string; featured:boolean; concept?:string; process?:{title:string;text:string}[] };

export type Project = { id:string; slug:string; title:string; description:string; status:"draft"|"published"; coverMediaId:string|null; createdAt:string; updatedAt:string; media:MediaItem[]; portfolio?:PortfolioFields; legacy?:boolean; sortOrder?:number };
const prefix = () => process.env.DRIVE_REDIS_PREFIX || "pvdrive:v1";
async function command<T>(...args:(string|number)[]):Promise<T> {
  const url=process.env.KV_REST_API_URL, token=process.env.KV_REST_API_TOKEN;
  if(!url||!token) throw new Error("Redis não configurado");
  const r=await fetch(url,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(args),cache:"no-store"});
  if(!r.ok) throw new Error("Redis request failed");
  const j=await r.json(); if(j.error) throw new Error(j.error); return j.result as T;
}
const idsKey=()=>`${prefix()}:project-ids`;
const projectKey=(id:string)=>`${prefix()}:project:${id}`;
export async function allProjects():Promise<Project[]> {
  const ids=(await command<string[]|null>("SMEMBERS",idsKey()))||[];
  const values=await Promise.all(ids.map(id=>command<string|null>("GET",projectKey(id))));
  return values.filter(Boolean).map(v=>JSON.parse(v as string) as Project).sort((a,b)=>(a.sortOrder??999)-(b.sortOrder??999)||b.updatedAt.localeCompare(a.updatedAt));
}
export async function getProject(id:string):Promise<Project|null>{const v=await command<string|null>("GET",projectKey(id));return v?JSON.parse(v):null;}
export async function saveProject(p:Project){await command("SET",projectKey(p.id),JSON.stringify(p));await command("SADD",idsKey(),p.id);}
export async function createProject(title:string,description:string):Promise<Project>{
  const id=randomUUID(), slug=title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||id.slice(0,8), now=new Date().toISOString();
  const p:Project={id,slug,title:title.slice(0,100),description:description.slice(0,500),status:"draft",coverMediaId:null,createdAt:now,updatedAt:now,media:[]};await saveProject(p);return p;
}
export async function deleteProject(id:string){await command("DEL",projectKey(id));await command("SREM",idsKey(),id);}

// Migração inicial idempotente: importa os seis projetos que já existiam no portfólio.
// Os caminhos locais são mantidos como URLs públicas do site; novos uploads usam Cloudinary.
const LEGACY = [
 {slug:"colinas-imoveis",title:"COLINAS IMÓVEIS",description:"Projeto de direção visual e comunicação digital para o mercado imobiliário.",portfolio:{subtitle:"Direção visual para o mercado imobiliário",category:"ART DIRECTION / SOCIAL MEDIA / REAL ESTATE",year:"2026",shortDescription:"Direção visual e comunicação digital para o mercado imobiliário.",result:"Aumento significativo de leads e relevância nas redes sociais.",coverImage:"/images/projects/colinas/cover.jpg",hoverImage:"/images/projects/colinas/cover.jpg",heroImage:"/images/projects/colinas/hero.jpg",images:[],videos:[],services:["Art Direction","Graphic Design","Social Media","Photography"],tools:["Photoshop","Illustrator","Figma"],client:"Colinas Imóveis",credits:["Pedro Vileira — Art Direction"],color:"#5563ff",featured:true},assets:[{path:"/images/projects/colinas/cover.jpg",kind:"cover"},{path:"/images/projects/colinas/hero.jpg",kind:"hero"}]},
 {slug:"toto",title:"TOTÓ",description:"Conceito de aplicativo voltado para tutores de cães, com experiência personalizada para cada pet.",portfolio:{subtitle:"Aplicativo para tutores de cães",category:"BRANDING / PRODUCT DESIGN / UI",year:"2026",shortDescription:"App conceito com experiência personalizada para cada pet.",result:"O projeto conquistou 1° lugar no Empreende25 realizado pelo CEDEMP e Receita Federal.",coverImage:"",hoverImage:"",heroImage:"",images:[],videos:[],services:["Branding","Product Design","UI"],tools:["Photoshop","Illustrator","Figma"],client:"Projeto autoral",credits:["Pedro Vileira"],color:"#5563ff",featured:true},assets:[]},
 {slug:"eleve",title:"ALL ONE",description:"Descrição do projeto ALL ONE.",portfolio:{subtitle:"Identidade de marca",category:"BRAND IDENTITY / ART DIRECTION",year:"2026",shortDescription:"Identidade de marca e direção de arte.",result:"O resultado foi em um material autentico e relevante, atraindo milhares de jovens para celebrar.",coverImage:"/images/projects/allone/cover.jpg",hoverImage:"/images/projects/allone/cover.jpg",heroImage:"/images/projects/allone/hero.jpg",images:["/images/projects/allone/01.jpg","/images/projects/allone/02.jpg","/images/projects/allone/03.jpg","/images/projects/allone/04.jpg","/images/projects/allone/05.jpg"],videos:[],services:["Brand Identity","Art Direction"],tools:["Photoshop","Illustrator","Figma"],client:"Cliente",credits:["Pedro Vileira"],color:"#5563ff",featured:true},assets:[{path:"/images/projects/allone/cover.jpg",kind:"cover"},{path:"/images/projects/allone/hero.jpg",kind:"hero"},{path:"/images/projects/allone/01.jpg",kind:"gallery"},{path:"/images/projects/allone/02.jpg",kind:"gallery"},{path:"/images/projects/allone/03.jpg",kind:"gallery"},{path:"/images/projects/allone/04.jpg",kind:"gallery"},{path:"/images/projects/allone/05.jpg",kind:"gallery"}]},
 {slug:"raiz",title:"RAIZ",description:"Descrição do projeto RAIZ.",portfolio:{subtitle:"Branding e digital",category:"BRANDING / DIGITAL",year:"2026",shortDescription:"Branding e presença digital.",result:"*****",coverImage:"",hoverImage:"",heroImage:"",images:[],videos:[],services:["Branding","Digital"],tools:["Photoshop","Illustrator","Figma"],client:"Cliente",credits:["Pedro Vileira"],color:"#5563ff",featured:true},assets:[]},
 {slug:"safra",title:"SAFRA",description:"Descrição do projeto SAFRA.",portfolio:{subtitle:"Campanha",category:"ART DIRECTION / CAMPAIGN",year:"2026",shortDescription:"Direção de arte e campanha.",result:"*****",coverImage:"",hoverImage:"",heroImage:"",images:[],videos:[],services:["Art Direction","Campaign"],tools:["Photoshop","Illustrator","Figma"],client:"Cliente",credits:["Pedro Vileira"],color:"#5563ff",featured:true},assets:[]},
 {slug:"personal-work",title:"FILM WORK",description:"Captações, produções audiovisuais e projetos realizados como filmmaker para diferentes empresas e marcas.",portfolio:{subtitle:"Captações e produções audiovisuais",category:"FILMMAKING / VIDEO PRODUCTION",year:"2026",shortDescription:"Captações e produções audiovisuais para empresas e marcas.",result:"*****",coverImage:"",hoverImage:"",heroImage:"",images:[],videos:[],services:["Filmmaking","Video Production"],tools:["DaVinci Resolve","CapCut"],client:"Diversos",credits:["Pedro Vileira"],color:"#5563ff",featured:true},assets:[]}
];
export async function seedLegacyProjects(){
 const existingProjects=await allProjects();
 const bySlug=new Map(existingProjects.map(project=>[project.slug,project]));
 const now=new Date().toISOString();
 for(const [index,item] of LEGACY.entries()){
  const legacyMedia:MediaItem[]=item.assets.map((asset,assetIndex)=>({id:`legacy-${item.slug}-${assetIndex}`,publicId:`legacy:${asset.path}`,secureUrl:`https://pedrovileira.com${asset.path}`,resourceType:"image",format:asset.path.split(".").pop()||"jpg",bytes:0,alt:`${item.title} — ${asset.kind}`,order:assetIndex,createdAt:now,kind:asset.kind as MediaItem["kind"]}));
  const existing=bySlug.get(item.slug);
  if(existing){
   const known=new Set(existing.media.map(media=>media.publicId));
   const missing=legacyMedia.filter(media=>!known.has(media.publicId)).map((media,mediaIndex)=>({...media,order:existing.media.length+mediaIndex}));
   await saveProject({...existing,portfolio:existing.portfolio||item.portfolio,media:[...existing.media,...missing],legacy:true,sortOrder:existing.sortOrder??index});
   continue;
  }
  const cover=legacyMedia.find(media=>media.kind==="cover");
  const project:Project={id:`legacy-${item.slug}`,slug:item.slug,title:item.title,description:item.description,status:"published",coverMediaId:cover?.id||null,createdAt:now,updatedAt:now,media:legacyMedia,portfolio:item.portfolio,legacy:true,sortOrder:index};
  await saveProject(project);
 }
 // Importa os vídeos do catálogo legado pv:videos para a pasta Film Work, sem apagar nem alterar os registros originais.
 const film=await allProjects().then(list=>list.find(project=>project.slug==="personal-work"));
 if(film){
  const rawVideos=(await command<string[]>("HVALS","pv:videos"))||[];
  const known=new Set(film.media.map(media=>media.publicId));
  const additions=rawVideos.map(raw=>JSON.parse(raw) as {id:string;publicId:string;cloudName:string;version:number;title:string;originalName:string;format:string;bytes:number;width:number;height:number;slot:number|null;createdAt:string})
   .filter(video=>!known.has(video.publicId))
   .sort((a,b)=>(a.slot??99)-(b.slot??99)||a.createdAt.localeCompare(b.createdAt))
   .map((video,index):MediaItem=>({id:`legacy-film-${video.id}`,publicId:video.publicId,secureUrl:`https://res.cloudinary.com/${video.cloudName}/video/upload/f_mp4,vc_h264,ac_aac,q_auto/v${video.version}/${video.publicId}.mp4`,resourceType:"video",format:"mp4",bytes:video.bytes,width:video.width,height:video.height,alt:video.title||video.originalName||`Film Work ${index+1}`,order:video.slot?video.slot-1:film.media.length+index,createdAt:video.createdAt,kind:"gallery"}));
  if(additions.length) await saveProject({...film,media:[...film.media,...additions],updatedAt:new Date().toISOString()});
 }
}
