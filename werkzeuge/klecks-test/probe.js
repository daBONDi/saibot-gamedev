const { laden } = require('./umgebung');
const U = laden();
console.log('geladen, zustand =', U.K('zustand'), 'FEST =', U.K('FEST && FEST.id'), 'Phase =', U.K('festPhase()'));
