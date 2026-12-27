// Checks that google-script/Code.gs lists the same questions as questions.js.
// Run with --write to update Code.gs.
const fs = require('fs'), path = require('path'), vm = require('vm');
const at = f => path.join(__dirname, f);
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(at('questions.js'), 'utf8'), ctx);
const block = 'const FIELDS = [\n' + ctx.window.BRIEF.fields.map(f => `  [${JSON.stringify(f.id)}, ${JSON.stringify(f.label || f.t)}]`).join(',\n') + '\n];';
const gs = fs.readFileSync(at('google-script/Code.gs'), 'utf8');
const next = gs.replace(/const FIELDS = \[[\s\S]*?\n\];/, () => block);
if (process.argv.includes('--write')) fs.writeFileSync(at('google-script/Code.gs'), next);
else if (next !== gs) { console.error('Code.gs is out of date. Run: node check-fields.js --write'); process.exit(1); }
console.log(ctx.window.BRIEF.fields.length + ' questions in sync');
