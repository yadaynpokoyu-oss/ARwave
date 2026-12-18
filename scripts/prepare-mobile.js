const fs = require('node:fs/promises');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const webDir = path.join(root, 'mobile', 'www');
const files = ['index.html', 'styles.css', 'app.js', 'music-editor.js', 'music-editor-encoder.js'];

async function prepareMobileWebAssets() {
  await fs.mkdir(webDir, { recursive: true });

  for (const file of files) {
    const source = path.join(root, file);
    const destination = path.join(webDir, file);
    let contents = await fs.readFile(source, 'utf8');

    if (file === 'index.html') {
      const marker = '<script>window.arwaveMobileApp = true;</script>';
      contents = contents.replace('</head>', `  ${marker}\n</head>`);
      contents = contents.replace(/^\s*<script src="https:\/\/w\.soundcloud\.com\/player\/api\.js"><\/script>\r?\n/m, '');
    }

    await fs.writeFile(destination, contents);
  }

  await fs.cp(path.join(root, 'assets'), path.join(webDir, 'assets'), {
    recursive: true
  });

  await fs.cp(
    path.join(root, 'node_modules', '@breezystack', 'lamejs'),
    path.join(webDir, 'node_modules', '@breezystack', 'lamejs'),
    { recursive: true }
  );
}

prepareMobileWebAssets().catch(error => {
  console.error('Failed to prepare ARWAVE mobile assets:', error);
  process.exitCode = 1;
});
