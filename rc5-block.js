/**
 * Реализация блочного алгоритма RC5 на JavaScript
 * Аналог RC5.go (блочная версия с паддингом)
 */

class RC5Block {
    constructor() {
        // Параметры RC5 (RC5-w/r/b): w=32, r=12, b=16
        this.r = 12;           // количество раундов
        this.w = 32;           // размер слова в битах
        this.b = 16;           // длина ключа в байтах
        this.u = this.w / 8;   // размер слова в байтах
        this.t = 2 * (this.r + 1); // размер таблицы расширения ключа
        this.blockSize = 8;    // размер блока в байтах (2 слова)
        
        // Константы для w=32
        this.P32 = 0xB7E15163;
        this.Q32 = 0x9E3779B9;
    }

    // Расширение ключа (такой же как в потоковой версии)
    expandKey(key) {
        let keyBytes;
        
        // Если ключ пустой, генерируем случайный
        if (!key || key.length === 0) {
            keyBytes = new Uint8Array(this.b);
            crypto.getRandomValues(keyBytes);
        } else {
            // Преобразуем ключ в Uint8Array
            if (typeof key === 'string') {
                keyBytes = new TextEncoder().encode(key);
            } else {
                keyBytes = new Uint8Array(key);
            }
            
            // Обрезаем или дополняем до нужной длины
            if (keyBytes.length > this.b) {
                keyBytes = keyBytes.slice(0, this.b);
            } else if (keyBytes.length < this.b) {
                const padded = new Uint8Array(this.b);
                padded.set(keyBytes);
                keyBytes = padded;
            }
        }
        
        // Конвертируем ключ в слова (uint32)
        const c = Math.ceil(this.b / this.u);
        const L = new Array(c).fill(0);
        
        for (let i = 0; i < this.b; i++) {
            const wordIndex = Math.floor(i / this.u);
            const shift = 8 * (i % this.u);
            L[wordIndex] |= (keyBytes[i] << shift) >>> 0;
        }
        
        // Инициализация таблицы S
        const S = new Array(this.t);
        S[0] = this.P32;
        
        for (let i = 1; i < this.t; i++) {
            S[i] = (S[i-1] + this.Q32) >>> 0;
        }
        
        // Расширение ключа
        let i = 0, j = 0;
        let A = 0, B = 0;
        const itt = 3 * Math.max(this.t, c);
        
        for (let k = 0; k < itt; k++) {
            A = this.rotateLeft((S[i] + A + B) >>> 0, 3);
            S[i] = A;
            
            B = this.rotateLeft((L[j] + A + B) >>> 0, (A + B) & 31);
            L[j] = B;
            
            i = (i + 1) % this.t;
            j = (j + 1) % c;
        }
        
        return S;
    }
    
    // Циклический сдвиг влево
    rotateLeft(value, shift) {
        shift &= 31;
        return ((value << shift) | (value >>> (32 - shift))) >>> 0;
    }
    
    // Циклический сдвиг вправо
    rotateRight(value, shift) {
        shift &= 31;
        return ((value >>> shift) | (value << (32 - shift))) >>> 0;
    }
    
    // Шифрование блока (2 слова)
    encodeBlock(A, B, S) {
        A = (A + S[0]) >>> 0;
        B = (B + S[1]) >>> 0;
        
        for (let i = 1; i <= this.r; i++) {
            A = (this.rotateLeft(A ^ B, B & 31) + S[2 * i]) >>> 0;
            B = (this.rotateLeft(B ^ A, A & 31) + S[2 * i + 1]) >>> 0;
        }
        
        return [A, B];
    }
    
    // Дешифрование блока (2 слова)
    decodeBlock(A, B, S) {
        for (let i = this.r; i >= 1; i--) {
            B = this.rotateRight((B - S[2 * i + 1]) >>> 0, A & 31) ^ A;
            A = this.rotateRight((A - S[2 * i]) >>> 0, B & 31) ^ B;
        }
        
        B = (B - S[1]) >>> 0;
        A = (A - S[0]) >>> 0;
        
        return [A, B];
    }
    
    // PKCS7 паддинг
    pad(data) {
        const blockSize = this.blockSize;
        const padLength = blockSize - (data.length % blockSize);
        const paddedLength = data.length + padLength;
        const padded = new Uint8Array(paddedLength);
        
        // Копируем оригинальные данные
        padded.set(data);
        
        // Добавляем паддинг
        for (let i = data.length; i < paddedLength; i++) {
            padded[i] = padLength;
        }
        
        return padded;
    }
    
    // Удаление PKCS7 паддинга
    unpad(data) {
        if (data.length === 0) {
            throw new Error('Пустые данные');
        }
        
        const padLength = data[data.length - 1];
        
        // Проверяем корректность паддинга
        if (padLength < 1 || padLength > this.blockSize || padLength > data.length) {
            throw new Error('Некорректный паддинг');
        }
        
        // Проверяем, что все байты паддинга правильные
        for (let i = data.length - padLength; i < data.length; i++) {
            if (data[i] !== padLength) {
                throw new Error('Некорректный паддинг');
            }
        }
        
        // Возвращаем данные без паддинга
        return data.slice(0, data.length - padLength);
    }
    
    // Чтение 32-битного числа Little Endian
    readUint32LE(data, offset) {
        return (data[offset] |
               (data[offset + 1] << 8) |
               (data[offset + 2] << 16) |
               (data[offset + 3] << 24)) >>> 0;
    }
    
    // Запись 32-битного числа Little Endian
    writeUint32LE(data, offset, value) {
        data[offset] = value & 0xFF;
        data[offset + 1] = (value >> 8) & 0xFF;
        data[offset + 2] = (value >> 16) & 0xFF;
        data[offset + 3] = (value >> 24) & 0xFF;
    }
    
    // Генерация случайного ключа в Base64
    generateRandomKey() {
        const keyBytes = new Uint8Array(this.b);
        crypto.getRandomValues(keyBytes);
        return this.arrayToBase64(keyBytes);
    }
    
    // Подготовка ключа (из Base64 или строки)
    prepareKey(keyString) {
        // Пробуем декодировать как Base64
        let keyBytes;
        try {
            const decoded = atob(keyString);
            keyBytes = new Uint8Array(decoded.length);
            for (let i = 0; i < decoded.length; i++) {
                keyBytes[i] = decoded.charCodeAt(i);
            }
        } catch {
            // Если не Base64, используем как строку
            keyBytes = new TextEncoder().encode(keyString);
        }
        
        // Дополняем или обрезаем до нужной длины
        if (keyBytes.length < this.b) {
            const padded = new Uint8Array(this.b);
            padded.set(keyBytes);
            keyBytes = padded;
        } else if (keyBytes.length > this.b) {
            keyBytes = keyBytes.slice(0, this.b);
        }
        
        return keyBytes;
    }
    
    // Шифрование текста (блочный режим)
    encrypt(text, key) {
        if (!text || text.trim() === '') {
            throw new Error('Пустой текст для шифрования');
        }
        
        const keyBytes = this.prepareKey(key);
        const S = this.expandKey(keyBytes);
        const plaintext = new TextEncoder().encode(text);
        
        // Добавляем паддинг
        const padded = this.pad(plaintext);
        const ciphertext = new Uint8Array(padded.length);
        
        // Шифруем по блокам
        for (let i = 0; i < padded.length; i += this.blockSize) {
            // Читаем два 32-битных слова
            const A = this.readUint32LE(padded, i);
            const B = this.readUint32LE(padded, i + 4);
            
            // Шифруем блок
            const [encA, encB] = this.encodeBlock(A, B, S);
            
            // Записываем зашифрованный блок
            this.writeUint32LE(ciphertext, i, encA);
            this.writeUint32LE(ciphertext, i + 4, encB);
        }
        
        // Возвращаем в Base64
        return this.arrayToBase64(ciphertext);
    }
    
    // Дешифрование текста (блочный режим)
    decrypt(ciphertextBase64, key) {
        if (!ciphertextBase64 || ciphertextBase64.trim() === '') {
            throw new Error('Пустой шифр для дешифрования');
        }
        
        // Декодируем Base64
        let ciphertext;
        try {
            const decoded = atob(ciphertextBase64);
            ciphertext = new Uint8Array(decoded.length);
            for (let i = 0; i < decoded.length; i++) {
                ciphertext[i] = decoded.charCodeAt(i);
            }
        } catch {
            throw new Error('Некорректный Base64 шифра');
        }
        
        // Проверяем длину (должна быть кратна 8)
        if (ciphertext.length % this.blockSize !== 0) {
            throw new Error('Некорректная длина шифра (должна быть кратна 8)');
        }
        
        const keyBytes = this.prepareKey(key);
        const S = this.expandKey(keyBytes);
        const plaintext = new Uint8Array(ciphertext.length);
        
        // Дешифруем по блокам
        for (let i = 0; i < ciphertext.length; i += this.blockSize) {
            // Читаем два 32-битных слова
            const A = this.readUint32LE(ciphertext, i);
            const B = this.readUint32LE(ciphertext, i + 4);
            
            // Дешифруем блок
            const [decA, decB] = this.decodeBlock(A, B, S);
            
            // Записываем расшифрованный блок
            this.writeUint32LE(plaintext, i, decA);
            this.writeUint32LE(plaintext, i + 4, decB);
        }
        
        // Удаляем паддинг и конвертируем в строку
        const unpadded = this.unpad(plaintext);
        return new TextDecoder().decode(unpadded);
    }
    
    // Конвертация массива в Base64
    arrayToBase64(array) {
        let binary = '';
        for (let i = 0; i < array.length; i++) {
            binary += String.fromCharCode(array[i]);
        }
        return btoa(binary);
    }
    
    // Конвертация Base64 в массив
    base64ToArray(base64) {
        const binary = atob(base64);
        const array = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            array[i] = binary.charCodeAt(i);
        }
        return array;
    }
}

// Экспорт для браузера
if (typeof window !== 'undefined') {
    window.RC5Block = RC5Block;
}

// Экспорт для Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RC5Block;
}