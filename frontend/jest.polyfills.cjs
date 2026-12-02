// React Router 7 necesita TextEncoder/TextDecoder, que jsdom no trae
const { TextEncoder, TextDecoder } = require('node:util');
Object.assign(global, { TextEncoder, TextDecoder });
