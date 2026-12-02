import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';
import { GenerationStudio } from '@/components/studio/generation-studio';
import { categories } from '@/lib/studio/catalog';
import { studioHead } from '@/lib/studio/meta';
const tools=[...categories.map(c=>c.id),'cinema','influencer','layers','marketing'];
export const Route=createFileRoute('/studio/$tool')({validateSearch:z.object({model:z.string().optional(),draft:z.string().optional()}),beforeLoad:({params})=>{if(!tools.includes(params.tool))throw notFound();},head:({params})=>studioHead(`${categories.find(c=>c.id===params.tool)?.name||params.tool.replaceAll('-',' ')} Workspace`,'Create and save model-specific media drafts in your independent AI studio.'),component:StudioRoute});
function StudioRoute(){const {tool}=Route.useParams();const {model,draft}=Route.useSearch();return <GenerationStudio key={`${tool}-${model||''}-${draft||''}`} tool={tool} {...(model?{initialModel:model}:{})} {...(draft?{initialDraft:draft}:{})}/>}
