import { careersPage } from '@/data/careers';
export type Field = 'name'|'email'|'phone'|'role'|'experience'|'company'|'message';
export const fields: Field[] = ['name','email','phone','role','experience','company','message'];
export const clean = (value: string) => value.replace(/[\x00-\x1f\x7f]/g, ' ').trim();
export function validate(values: Record<Field,string>) {
 const e: Partial<Record<Field,string>> = {}; const t=careersPage.states;
 for (const k of ['name','email','phone','role'] as const) if(!values[k]) e[k]=t.required;
 if(values.name && (values.name.length<2 || values.name.length>80)) e.name=t.required;
 if(values.role && (values.role.length<2 || values.role.length>100)) e.role=t.required;
 if(values.email && (values.email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))) e.email=t.email;
 if(values.phone && (!/^[+\d\s()\-]+$/.test(values.phone) || !/^\d{10,15}$/.test(values.phone.replace(/\D/g,'')))) e.phone=t.phone;
 if(values.experience.length>40) e.experience=t.error;
 if(values.company.length>120) e.company=t.error;
 if(values.message.length>2000) e.message=t.error;
 return e;
}
export function fileError(file: File | null) { if(!file)return careersPage.states.fileRequired; if(file.size>5*1024*1024)return careersPage.states.fileSize; const ext=file.name.toLowerCase().split('.').pop(); const types: Record<string,string[]>={pdf:['application/pdf'],doc:['application/msword'],docx:['application/vnd.openxmlformats-officedocument.wordprocessingml.document']}; return !ext || !types[ext]?.includes(file.type) ? careersPage.states.fileType : ''; }
export function validMagic(name:string, bytes:Uint8Array) {const ext=name.toLowerCase().split('.').pop();const hex=Array.from(bytes.slice(0,8),b=>b.toString(16).padStart(2,'0')).join('');return ext==='pdf'?hex.startsWith('255044462d'):ext==='doc'?hex.startsWith('d0cf11e0a1b11ae1'):ext==='docx'?hex.startsWith('504b0304'):false;}
