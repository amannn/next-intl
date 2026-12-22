// Next.js 12 uses `SlowBuffer`, which Node.js 25 removed
const buffer = require('node:buffer');
buffer.SlowBuffer = buffer.Buffer;
