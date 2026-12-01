import { createFileRoute } from '@tanstack/react-router';
async function handle({request}:{request:Request}) { const {handleZenApi}=await import('@/zenvik-cloud/api.server');return handleZenApi(request); }
export const Route=createFileRoute('/api/public/zenvik/$')({server:{handlers:{GET:handle,POST:handle,PUT:handle,PATCH:handle,DELETE:handle,OPTIONS:handle}}});
