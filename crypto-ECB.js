/**
 * MODE ECB (Electronic Code Book)
 * Kombinasi: Substitusi → Permutasi → Rotasi
 */

class CryptoECB {
    constructor(key) {
        this.key = key;
        this.blockSize = 8;
        this.keySchedule = this.generateKeySchedule();
    }

    generateKeySchedule() {
        const schedule = [];
        for (let i = 0; i < this.key.length; i++) {
            schedule.push(this.key.charCodeAt(i));
        }
        return schedule;
    }

    // STEP 1: Substitusi (Caesar Cipher dengan key)
    substitusi(text, shift) {
        return text
            .split('')
            .map(char => {
                const code = char.charCodeAt(0);
                const shiftAmount = (shift % 256 + 256) % 256;
                const newCode = (code + shiftAmount) % 256;
                return String.fromCharCode(newCode);
            })
            .join('');
    }

    // STEP 2: Permutasi (Fisher-Yates shuffle dengan key)
    permutasi(text) {
        const arr = text.split('');
        let keyIndex = 0;

        for (let i = arr.length - 1; i > 0; i--) {
            const keyVal = this.keySchedule[keyIndex % this.keySchedule.length];
            const j = keyVal % (i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
            keyIndex++;
        }

        return arr.join('');
    }

    // STEP 3: Rotasi (ROT dengan key-based rotation)
    rotasi(text, shift) {
        const amount = shift % text.length;
        return text.slice(-amount) + text.slice(0, -amount);
    }

    // STEP 3 Invers: Rotasi balik
    rotasiInvers(text, shift) {
        const amount = shift % text.length;
        return text.slice(amount) + text.slice(0, amount);
    }

    // Permutasi Invers
    permutasiInvers(text) {
        const arr = text.split('');
        const operations = [];
        let keyIndex = 0;

        // Record operasi permutasi
        for (let i = arr.length - 1; i > 0; i--) {
            const keyVal = this.keySchedule[keyIndex % this.keySchedule.length];
            const j = keyVal % (i + 1);
            operations.push({ i, j });
            keyIndex++;
        }

        // Reverse operasi
        for (let k = operations.length - 1; k >= 0; k--) {
            const { i, j } = operations[k];
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }

        return arr.join('');
    }

    // Substitusi Invers
    substitusiInvers(text, shift) {
        return this.substitusi(text, -shift);
    }

    encrypt(plaintext) {
        const blocks = [];
        let keyShift = 0;

        // Split ke blocks
        for (let i = 0; i < plaintext.length; i += this.blockSize) {
            let block = plaintext.slice(i, i + this.blockSize);

            // Padding jika perlu
            if (block.length < this.blockSize) {
                block = block.padEnd(this.blockSize, '\0');
            }

            // Apply transformasi: Substitusi → Permutasi → Rotasi
            keyShift = this.key.charCodeAt(i % this.key.length);
            
            let encrypted = this.substitusi(block, keyShift);
            encrypted = this.permutasi(encrypted);
            encrypted = this.rotasi(encrypted, keyShift);

            blocks.push(encrypted);
        }

        return blocks.join('');
    }

    decrypt(ciphertext) {
        const blocks = [];
        let keyShift = 0;

        // Split ke blocks
        for (let i = 0; i < ciphertext.length; i += this.blockSize) {
            let block = ciphertext.slice(i, i + this.blockSize);

            // Apply invers transformasi: Rotasi⁻¹ → Permutasi⁻¹ → Substitusi⁻¹
            keyShift = this.key.charCodeAt(i % this.key.length);
            
            let decrypted = this.rotasiInvers(block, keyShift);
            decrypted = this.permutasiInvers(decrypted);
            decrypted = this.substitusiInvers(decrypted, keyShift);

            blocks.push(decrypted);
        }

        return blocks.join('').replace(/\0+$/, '');
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = CryptoECB;
}