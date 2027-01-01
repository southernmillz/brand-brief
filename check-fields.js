// Checks that google-script/Code.gs lists the same questions as questions.js.
// Run with --write to update Code.gs.
const fs = require('fs'), path = require('path'), vm = require('vm');
const at = f => path.join(__dirname, f);
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(at('questions.js'), 'utf8'), ctx);
const { fields, sections } = ctx.window.BRIEF;
const section = f => sections.find(s => s.q.includes(f) || (s.dirs && f.id.startsWith('r_'))).t;
const line = f => '  ' + JSON.stringify([f.id, f.label || f.t, section(f), ...(f.ty === 'scale' ? [f.l, f.r] : [])]);
const block = '// id, question, section, and the two ends of a scale\nconst FIELDS = [\n' + fields.map(line).join(',\n') + '\n];';
const gs = fs.readFileSync(at('google-script/Code.gs'), 'utf8');
const next = gs.replace(/(\/\/ id, question, section[^\n]*\n)?const FIELDS = \[[\s\S]*?\n\];/, () => block);
if (process.argv.includes('--write')) fs.writeFileSync(at('google-script/Code.gs'), next);
else if (next !== gs) { console.error('Code.gs is out of date. Run: node check-fields.js --write'); process.exit(1); }
console.log(fields.length + ' questions in sync');
