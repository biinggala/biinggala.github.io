import type { APIRoute } from 'astro';
import { previewIndex } from '../../lib/previews';
export const GET: APIRoute = () => previewIndex('ko');
