const { randomBytes, scryptSync } = require('node:crypto');
const readline = require('node:readline');
const rl=readline.createInterface({input:process.stdin,output:process.stdout});
rl.question('Admin password (at least 12 characters): ', password => { if(password.length<12){console.error('Password is too short');process.exitCode=1;}else{const salt=randomBytes(16).toString('hex'); console.log(`ADMIN_PASSWORD_HASH=${salt}:${scryptSync(password,salt,32).toString('hex')}`);}rl.close();});
