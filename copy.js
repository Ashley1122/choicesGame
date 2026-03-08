const fs = require('fs');
const path = require('path');
const JavaScriptObfuscator = require('javascript-obfuscator');

function copyFolderSync(source, target) {
    // Make sure the target directory exists
    if (!fs.existsSync(target)) {
        fs.mkdirSync(target);
    }

    // Copy all files and subdirectories in the source directory
    const files = fs.readdirSync(source);
    for (const file of files) {
        const sourcePath = path.join(source, file);
        const targetPath = path.join(target, file);

        if (fs.statSync(sourcePath).isDirectory()) {
            // Ignore certain directories
            if (['node_modules', '.git', '.firebase'].includes(file) || file.startsWith('.')) {
                continue;
            }

            // Recursively copy subdirectories
            copyFolderSync(sourcePath, targetPath);
        } else {
            // Ignore certain files
            if (['.firebaserc', '.gitignore', 'firebase.json', 'package-lock.json', 'package.json'].includes(file)) {
                continue;
            }

            // Obfuscate JavaScript files
            if (path.extname(sourcePath) === '.js') {
                const code = fs.readFileSync(sourcePath, 'utf-8');
                const obfuscatedCode = JavaScriptObfuscator.obfuscate(code).getObfuscatedCode();
                fs.writeFileSync(targetPath, obfuscatedCode);
            } else {
                // Copy other files
                fs.copyFileSync(sourcePath, targetPath);
            }
        }
    }
}

// Example usage: copy the folder "source" to "public"
const sourceFolder = './source';
const targetFolder = './public';

copyFolderSync(sourceFolder, targetFolder);
