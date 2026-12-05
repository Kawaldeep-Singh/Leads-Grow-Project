import type { Metadata } from 'next';
import { CareersPage } from '@/components/careers/CareersPage';
export const metadata:Metadata={title:'Careers | LeadsGrow',description:'At Leads Grow, we believe great people create great opportunities.',alternates:{canonical:'/careers'},robots:{index:true,follow:true}};
export default function Page(){return <CareersPage/>;}
