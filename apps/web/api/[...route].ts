import { handle } from 'hono/vercel';
import { createApp } from '../../api/src/app.js';

export default handle(createApp());
