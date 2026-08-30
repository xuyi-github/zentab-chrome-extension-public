// --- 共享加密工具函数 (script.js 和 background.js 共用) ---

// PBKDF2 迭代数:OWASP 2025 推荐 SHA-256 至少 600k
const PBKDF2_ITERATIONS_CURRENT = 600000;
const BACKUP_VERSION_CURRENT = '1.1';
// 旧版本迭代映射,用于解密历史备份
const PBKDF2_ITERATIONS_BY_VERSION = {
    '1.0': 100000,
    '1.1': 600000,
};

function base64ToUint8Array(base64) {
    const bin = atob(base64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
}

// 大 Uint8Array 转 base64(避免 String.fromCharCode(...arr) 栈溢出)
function uint8ArrayToBase64(arr) {
    let bin = '';
    const chunk = 0x8000; // 32KB 一片,远低于参数栈上限
    for (let i = 0; i < arr.length; i += chunk) {
        bin += String.fromCharCode.apply(null, arr.subarray(i, i + chunk));
    }
    return btoa(bin);
}

function utf8ToBase64(value) {
    return uint8ArrayToBase64(new TextEncoder().encode(value));
}

async function deriveKey(password, salt, iterations = PBKDF2_ITERATIONS_CURRENT) {
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);

    const keyMaterial = await crypto.subtle.importKey(
        'raw',
        passwordBuffer,
        { name: 'PBKDF2' },
        false,
        ['deriveKey']
    );

    return await crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt: salt,
            iterations: iterations,
            hash: 'SHA-256'
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );
}

async function encryptConfig(data, password) {
    try {
        const encoder = new TextEncoder();
        const dataString = JSON.stringify(data);
        const dataBuffer = encoder.encode(dataString);

        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));

        const key = await deriveKey(password, salt, PBKDF2_ITERATIONS_CURRENT);

        const encryptedBuffer = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv: iv },
            key,
            dataBuffer
        );

        return {
            encrypted: uint8ArrayToBase64(new Uint8Array(encryptedBuffer)),
            salt: uint8ArrayToBase64(salt),
            iv: uint8ArrayToBase64(iv),
            version: BACKUP_VERSION_CURRENT
        };
    } catch (err) {
        console.error('加密失败:', err);
        throw new Error('加密失败: ' + err.message);
    }
}

async function decryptConfig(encryptedData, password) {
    try {
        const encryptedArray = base64ToUint8Array(encryptedData.encrypted);
        const salt = base64ToUint8Array(encryptedData.salt);
        const iv = base64ToUint8Array(encryptedData.iv);

        const version = encryptedData.version || '1.0';
        const iterations = PBKDF2_ITERATIONS_BY_VERSION[version] || PBKDF2_ITERATIONS_CURRENT;
        const key = await deriveKey(password, salt, iterations);

        const decryptedBuffer = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: iv },
            key,
            encryptedArray
        );

        const decoder = new TextDecoder();
        const decryptedString = decoder.decode(decryptedBuffer);
        return JSON.parse(decryptedString);
    } catch (err) {
        console.error('解密失败:', err);
        if (err.name === 'OperationError' || err.message.includes('decrypt')) {
            throw new Error('密码错误或数据已损坏');
        }
        throw new Error('解密失败: ' + err.message);
    }
}

function prepareCloudBackupData(config) {
    const backupConfig = JSON.parse(JSON.stringify(config));
    if (backupConfig.bgImage) {
        console.log('云备份：排除背景图片以减小数据大小');
        backupConfig.bgImage = null;
    }
    return backupConfig;
}
