// --- ZenTab 自动备份 Service Worker ---

importScripts('crypto.js');

const ALARM_NAME = 'zentab-auto-backup';
const LEGACY_TIMER_ALARM = 'pomodoro-tick';

async function findZenTabGist(token) {
    let pageUrl = 'https://api.github.com/gists?per_page=100';
    while (pageUrl) {
        const response = await fetch(pageUrl, {
            method: 'GET',
            headers: {
                'Authorization': 'token ' + token,
                'Accept': 'application/vnd.github.v3+json'
            }
        });

        if (!response.ok) {
            throw new Error('获取Gist列表失败: ' + response.status);
        }

        const gists = await response.json();
        for (const gist of gists) {
            if (gist.files['zentab-config-encrypted.json']) return gist.id;
        }
        const nextMatch = /<([^>]+)>;\s*rel="next"/.exec(response.headers.get('Link') || '');
        pageUrl = nextMatch ? nextMatch[1] : null;
    }
    return null;
}

// --- 备份执行函数（改编，无 DOM/全局依赖） ---

async function executeWebDAVBackupBg(encryptedData, webdavConfig) {
    const { url, username, password } = webdavConfig;
    if (!url) {
        throw new Error('WebDAV 配置不完整');
    }

    let webdavUrl = url;
    if (!webdavUrl.endsWith('/')) {
        webdavUrl += '/';
    }

    const auth = utf8ToBase64(username + ':' + password);

    // 创建 ZenTab 文件夹
    const folderUrl = url.endsWith('/') ? url + 'ZenTab' : url + '/ZenTab';
    try {
        await fetch(folderUrl, {
            method: 'MKCOL',
            headers: { 'Authorization': 'Basic ' + auth }
        });
    } catch (e) {
        console.log('[ZenTab] 创建文件夹失败（可能已存在）:', e.message);
    }

    // 上传文件
    const fileUrl = webdavUrl + 'ZenTab/zentab-config-encrypted.json';
    const response = await fetch(fileUrl, {
        method: 'PUT',
        headers: {
            'Authorization': 'Basic ' + auth,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(encryptedData, null, 2)
    });

    if (!response.ok) {
        throw new Error('WebDAV 上传失败: ' + response.status + ' ' + response.statusText);
    }
}

async function executeGitHubBackupBg(encryptedData, githubToken) {
    if (!githubToken) {
        throw new Error('GitHub Token 未配置');
    }

    if (!encryptedData.encrypted || !encryptedData.salt || !encryptedData.iv) {
        throw new Error('加密数据不完整');
    }

    const existingGistId = await findZenTabGist(githubToken);

    const gistData = {
        description: 'ZenTab Configuration Backup (Encrypted)',
        public: false,
        files: {
            'zentab-config-encrypted.json': {
                content: JSON.stringify(encryptedData, null, 2)
            }
        }
    };

    let response;
    if (existingGistId) {
        response = await fetch(`https://api.github.com/gists/${existingGistId}`, {
            method: 'PATCH',
            headers: {
                'Authorization': 'token ' + githubToken,
                'Accept': 'application/vnd.github.v3+json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(gistData)
        });
    } else {
        response = await fetch('https://api.github.com/gists', {
            method: 'POST',
            headers: {
                'Authorization': 'token ' + githubToken,
                'Accept': 'application/vnd.github.v3+json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(gistData)
        });
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error('GitHub 备份失败: ' + (errorData.message || response.status));
    }

    const result = await response.json();
    console.log('[ZenTab] GitHub 备份成功，Gist ID:', result.id);
}

// --- 调度逻辑 ---

async function scheduleAutoBackup() {
    const result = await chrome.storage.local.get('userConfig');
    const config = result.userConfig;
    if (!config || !config.autoBackup || !config.autoBackup.enabled) {
        await chrome.alarms.clear(ALARM_NAME);
        console.log('[ZenTab] 自动备份已禁用，闹钟已清除');
        return;
    }

    const timeStr = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(config.autoBackup.time)
        ? config.autoBackup.time
        : '03:00';
    const [hours, minutes] = timeStr.split(':').map(Number);

    const now = new Date();
    const target = new Date();
    target.setHours(hours, minutes, 0, 0);

    // 如果今天的目标时间已过，设为明天
    if (target <= now) {
        target.setDate(target.getDate() + 1);
    }

    const delayMinutes = (target.getTime() - now.getTime()) / 60000;

    // 使用单次 alarm，每次执行后按本地时间重排，避免夏令时或系统时钟变化造成漂移。
    await chrome.alarms.create(ALARM_NAME, { when: target.getTime() });

    console.log(`[ZenTab] 自动备份已调度，下次执行: ${target.toLocaleString()}（${Math.round(delayMinutes)} 分钟后）`);
}

// --- 备份执行主逻辑 ---

async function executeAutoBackup(force = false) {
    console.log('[ZenTab] 开始执行自动备份...');

    const result = await chrome.storage.local.get('userConfig');
    const config = result.userConfig;

    if (!config || !config.autoBackup || (!config.autoBackup.enabled && !force)) {
        console.log('[ZenTab] 自动备份未启用，跳过');
        return;
    }

    const password = config.autoBackup.encryptionPassword;
    if (!password) {
        await updateBackupStatus('failed', '未设置加密密码');
        return;
    }

    const hasWebDAV = config.webdavConfig && config.webdavConfig.url;
    const hasGitHub = config.githubToken;

    if (!hasWebDAV && !hasGitHub) {
        await updateBackupStatus('failed', '未配置任何备份目标');
        return;
    }

    // 准备加密数据
    let encryptedData;
    try {
        const backupData = prepareCloudBackupData(config);
        encryptedData = await encryptConfig(backupData, password);
    } catch (err) {
        console.error('[ZenTab] 加密失败:', err);
        await updateBackupStatus('failed', '加密失败: ' + err.message);
        return;
    }

    let webdavOk = false;
    let githubOk = false;
    let webdavError = '';
    let githubError = '';

    // 执行 WebDAV 备份
    if (hasWebDAV) {
        try {
            await executeWebDAVBackupBg(encryptedData, config.webdavConfig);
            webdavOk = true;
            console.log('[ZenTab] WebDAV 备份成功');
        } catch (err) {
            webdavError = err.message;
            console.error('[ZenTab] WebDAV 备份失败:', err);
        }
    }

    // 执行 GitHub 备份
    if (hasGitHub) {
        try {
            await executeGitHubBackupBg(encryptedData, config.githubToken);
            githubOk = true;
            console.log('[ZenTab] GitHub 备份成功');
        } catch (err) {
            githubError = err.message;
            console.error('[ZenTab] GitHub 备份失败:', err);
        }
    }

    // 判断状态
    const attempted = (hasWebDAV ? 1 : 0) + (hasGitHub ? 1 : 0);
    const succeeded = (webdavOk ? 1 : 0) + (githubOk ? 1 : 0);

    let status, errorMsg;
    if (succeeded === attempted) {
        status = 'success';
        errorMsg = '';
    } else if (succeeded > 0) {
        status = 'partial';
        const failures = [];
        if (hasWebDAV && !webdavOk) failures.push('WebDAV: ' + webdavError);
        if (hasGitHub && !githubOk) failures.push('GitHub: ' + githubError);
        errorMsg = failures.join('; ');
    } else {
        status = 'failed';
        const failures = [];
        if (hasWebDAV && !webdavOk) failures.push('WebDAV: ' + webdavError);
        if (hasGitHub && !githubOk) failures.push('GitHub: ' + githubError);
        errorMsg = failures.join('; ');
    }

    await updateBackupStatus(status, errorMsg);
    console.log(`[ZenTab] 自动备份完成，状态: ${status}`);
}

async function updateBackupStatus(status, errorMsg) {
    // 备份期间页面可能继续修改配置，必须基于最新值只合并状态字段。
    const result = await chrome.storage.local.get('userConfig');
    const latestConfig = result.userConfig;
    if (!latestConfig) return;
    latestConfig.autoBackup = {
        ...(latestConfig.autoBackup || {}),
        lastBackupTime: new Date().toISOString(),
        lastBackupStatus: status,
        lastBackupError: errorMsg || ''
    };
    await chrome.storage.local.set({ userConfig: latestConfig });
}

// --- 事件监听 ---

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) {
        executeAutoBackup()
            .catch(err => console.error('[ZenTab] 自动备份执行异常:', err))
            .finally(() => scheduleAutoBackup().catch(err => console.error('[ZenTab] 自动备份重排失败:', err)));
    }
});

chrome.runtime.onInstalled.addListener(() => {
    console.log('[ZenTab] 扩展已安装/更新，调度自动备份');
    chrome.alarms.clear(LEGACY_TIMER_ALARM);
    scheduleAutoBackup();
});

chrome.runtime.onStartup.addListener(() => {
    console.log('[ZenTab] 浏览器启动，调度自动备份');
    scheduleAutoBackup();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'reschedule-auto-backup') {
        scheduleAutoBackup()
            .then(() => sendResponse({ ok: true }))
            .catch(err => sendResponse({ ok: false, error: err.message }));
        return true; // 保持消息通道
    }
    if (message.type === 'trigger-auto-backup-now') {
        executeAutoBackup(true)
            .then(() => sendResponse({ ok: true }))
            .catch(err => sendResponse({ ok: false, error: err.message }));
        return true;
    }
});
