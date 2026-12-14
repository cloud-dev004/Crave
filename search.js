const fs = require('fs');
const path = require('path');

const dirs = ['d:/scp/frontend/src', 'd:/scp/server/src'];
const regex = /student|studentId|userId|\/orders\/my|Authorization|JWT|currentUser|authenticated student|req\.user|User ObjectId/i;

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.js') || fullPath.endsWith('.jsx')) {
      const lines = fs.readFileSync(fullPath, 'utf8').split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (regex.test(lines[i])) {
          console.log(`${fullPath}:${i + 1}: ${lines[i].trim()}`);
        }
      }
    }
  }
}

dirs.forEach(walk);
