document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('drive-url');
    const generateBtn = document.getElementById('generate-btn');
    const resultGroup = document.getElementById('result-group');
    const iframeCode = document.getElementById('iframe-code');
    const copyBtn = document.getElementById('copy-btn');
    const previewContainer = document.getElementById('preview-container');

    // Get current domain for the iframe src (handle local file:// and http://)
    let currentDomain = window.location.href.replace(/index\.html.*/, '').replace(/\/$/, '');
    
    // If it's a file protocol, we still want it to look somewhat correct, 
    // but iframe might not work perfectly without a web server.
    // So we'll just use the current href directory.

    generateBtn.addEventListener('click', () => {
        const url = urlInput.value.trim();
        if (!url) {
            alert('Masukkan link Google Drive terlebih dahulu!');
            return;
        }

        const videoId = extractDriveId(url);
        
        if (videoId) {
            // Obfuscate ID agar tidak terlihat jelas di URL (Base64 + Reverse String)
            const obfuscatedId = btoa(videoId.split('').reverse().join(''));
            const embedUrl = `${currentDomain}/embed.html?v=${obfuscatedId}`;
            const iframeString = `<iframe src="${embedUrl}" width="100%" height="400" frameborder="0" allowfullscreen></iframe>`;
            
            iframeCode.value = iframeString;
            resultGroup.style.display = 'block';
            
            previewContainer.innerHTML = iframeString;
        } else {
            alert('Link Google Drive tidak valid. Pastikan format link benar (berisi file ID).');
        }
    });

    copyBtn.addEventListener('click', () => {
        iframeCode.select();
        document.execCommand('copy');
        alert('Kode Iframe berhasil dicopy!');
    });

    function extractDriveId(url) {
        // Match standard format: https://drive.google.com/file/d/ID/view...
        const matchFile = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (matchFile && matchFile[1]) return matchFile[1];

        // Match open format: https://drive.google.com/open?id=ID
        const matchOpen = url.match(/id=([a-zA-Z0-9_-]+)/);
        if (matchOpen && matchOpen[1]) return matchOpen[1];

        return null;
    }
});
