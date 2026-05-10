import { handle } from 'hono/vercel';
import { createApp } from './app.js';

export default handle(createApp());
