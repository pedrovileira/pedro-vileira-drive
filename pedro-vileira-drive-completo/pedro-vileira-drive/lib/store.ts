import { randomUUID } from "crypto";
export type MediaItem = { id:string; publicId:string; secureUrl:string; resourceType:string; format:string; bytes:number; width?:number; height?:number; alt:string; order:number; createdAt:string };
export type Project = { id:string; slug:string; title:string; description:string; status:"draft"|"published"; coverMediaId:string|null; createdAt:string; updatedAt:string; media:MediaItem[] };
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
  return values.filter(Boolean).map(v=>JSON.parse(v as string) as Project).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
}
export async function getProject(id:string):Promise<Project|null>{const v=await command<string|null>("GET",projectKey(id));return v?JSON.parse(v):null;}
export async function saveProject(p:Project){await command("SET",projectKey(p.id),JSON.stringify(p));await command("SADD",idsKey(),p.id);}
export async function createProject(title:string,description:string):Promise<Project>{
  const id=randomUUID(), slug=title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||id.slice(0,8), now=new Date().toISOString();
  const p:Project={id,slug,title:title.slice(0,100),description:description.slice(0,500),status:"draft",coverMediaId:null,createdAt:now,updatedAt:now,media:[]};await saveProject(p);return p;
}
export async function deleteProject(id:string){await command("DEL",projectKey(id));await command("SREM",idsKey(),id);}
