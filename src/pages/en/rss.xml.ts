import type { APIRoute } from 'astro';
import { notesFeed } from '../../lib/feed';

export const GET: APIRoute = ({ site }) => notesFeed('en', site!);
