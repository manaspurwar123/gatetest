const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');

// Usage:
// node scripts/test_extract.cjs --text "..."
// node scripts/test_extract.cjs --file ./samples/sample.pdf

const argv = process.argv.slice(2);
let text = null;
let file = null;
for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--text') text = argv[i + 1], i++;
    else if (argv[i] === '--file') file = argv[i + 1], i++;
}

(async () => {
    try {
        if (!text && !file) {
            console.error('Provide --text "..." or --file <path>');
            process.exit(2);
        }

        let body = {};
        if (text) {
            body = { isText: true, text };
        } else {
            const p = path.resolve(process.cwd(), file);
            const buf = fs.readFileSync(p);
            body = { fileData: buf.toString('base64'), mimeType: 'application/pdf' };
        }

        const res = await fetch('http://127.0.0.1:3000/api/extract', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        const txt = await res.text();
        console.log('STATUS', res.status);
        console.log(txt);
    } catch (err) {
        console.error('Error:', err && err.stack ? err.stack : err);
        process.exit(1);
    }
})();
