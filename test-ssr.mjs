import { startSsrServer } from './scripts/ssr-server.mjs';
startSsrServer().then(() => console.log('SSR Server started')).catch(console.error);
