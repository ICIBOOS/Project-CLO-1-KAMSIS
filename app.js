function showStatus(message, type = 'success') {
    const status = document.getElementById('status');
    status.textContent = message;
    status.className = `status-message ${type}`;
}

function clearStatus() {
    const status = document.getElementById('status');
    status.textContent = '';
    status.className = 'status-message';
}

function validateKey(key) {
    return key.length >= 8 && key.length <= 16;
}

function encodeBase64Unicode(str) {
    return btoa(unescape(encodeURIComponent(str)));
}

function decodeBase64Unicode(str) {
    return decodeURIComponent(escape(atob(str)));
}

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'text/plain') {
        showStatus('Hanya file .txt yang didukung.', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        document.getElementById('input-text').value = reader.result;
        clearStatus();
    };
    reader.onerror = () => {
        showStatus('Gagal membaca file. Coba lagi.', 'error');
    };
    reader.readAsText(file, 'UTF-8');
}

function handleProcess() {
    const mode = document.getElementById('mode').value;
    const operation = document.getElementById('operation').value;
    const key = document.getElementById('key').value.trim();
    const iv = document.getElementById('iv').value.trim();
    const input = document.getElementById('input-text').value;
    const output = document.getElementById('output-text');

    if (!validateKey(key)) {
        showStatus('Kunci harus 8-16 karakter.', 'error');
        return;
    }

    if (!input) {
        showStatus('Masukkan teks atau upload file .txt terlebih dahulu.', 'error');
        return;
    }

    try {
        let result = '';

        if (mode === 'ecb') {
            const crypto = new CryptoECB(key);
            if (operation === 'encrypt') {
                const ciphertext = crypto.encrypt(input);
                result = encodeBase64Unicode(ciphertext);
                showStatus('Enkripsi ECB berhasil. Hasil disajikan dalam Base64.', 'success');
            } else {
                try {
                    const decoded = decodeBase64Unicode(input);
                    result = crypto.decrypt(decoded);
                    showStatus('Dekripsi ECB berhasil.', 'success');
                } catch (e) {
                    showStatus('Hasil dekode Base64 tidak valid. Pastikan input merupakan output enkripsi ECB.', 'error');
                    return;
                }
            }
        } else {
            if (operation === 'encrypt') {
                if (!iv || iv.length !== 8) {
                    showStatus('IV harus 8 karakter untuk CBC.', 'error');
                    return;
                }
            }

            const crypto = operation === 'encrypt' ? new CryptoCBC(key, iv) : new CryptoCBC(key);
            if (operation === 'encrypt') {
                result = crypto.encrypt(input);
                showStatus('Enkripsi CBC berhasil. Hasil disajikan dalam format hex.', 'success');
            } else {
                result = crypto.decrypt(input);
                showStatus('Dekripsi CBC berhasil. Pastikan input adalah output hex CBC.','success');
            }
        }

        output.value = result;
    } catch (error) {
        console.error(error);
        showStatus('Terjadi kesalahan saat memproses data. Periksa kembali input dan kunci.', 'error');
    }
}

function handleClear() {
    document.getElementById('key').value = '';
    document.getElementById('input-text').value = '';
    document.getElementById('output-text').value = '';
    document.getElementById('iv').value = '';
    document.getElementById('file-upload').value = '';
    clearStatus();
}

function handleCopy() {
    const output = document.getElementById('output-text').value;
    if (!output) {
        showStatus('Tidak ada hasil untuk disalin.', 'error');
        return;
    }

    navigator.clipboard.writeText(output)
        .then(() => showStatus('Hasil berhasil disalin ke clipboard.', 'success'))
        .catch(() => showStatus('Gagal menyalin hasil.', 'error'));
}

function handleDownload() {
    const output = document.getElementById('output-text').value;
    if (!output) {
        showStatus('Tidak ada hasil untuk diunduh.', 'error');
        return;
    }

    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hasil-crypto.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function updateIvPlaceholder() {
    const mode = document.getElementById('mode').value;
    const operation = document.getElementById('operation').value;
    const ivInput = document.getElementById('iv');

    ivInput.disabled = mode === 'ecb';
    if (mode === 'ecb') {
        ivInput.placeholder = 'IV hanya untuk CBC. Tidak digunakan di ECB.';
    } else if (operation === 'encrypt') {
        ivInput.placeholder = 'Masukkan IV 8 karakter untuk CBC';
    } else {
        ivInput.placeholder = 'Tidak perlu IV untuk dekripsi CBC; iv sudah ada di ciphertext.';
    }
}

window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('encrypt-btn').addEventListener('click', handleProcess);
    document.getElementById('clear-btn').addEventListener('click', handleClear);
    document.getElementById('copy-btn').addEventListener('click', handleCopy);
    document.getElementById('download-btn').addEventListener('click', handleDownload);
    document.getElementById('file-upload').addEventListener('change', handleFileUpload);
    document.getElementById('mode').addEventListener('change', updateIvPlaceholder);
    document.getElementById('operation').addEventListener('change', updateIvPlaceholder);

    updateIvPlaceholder();
});