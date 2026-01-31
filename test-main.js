console.log('Test 1: Script started');

import { main } from './src/main.js';

console.log('Test 2: Import successful');

main().then(() => {
  console.log('Test 3: Main completed');
}).catch(error => {
  console.error('Test 4: Error:', error);
});
