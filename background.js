chrome.runtime.onMessage.addListener(async (message) => {
    if (message.type === 'START' || message.type === 'STOP') {
        await chrome.storage.local.set({ starfieldEnabled: message.type === 'START' });
    } else if (message.type === 'SET_SETTINGS') {
        const settings = {};
        if (message.starfieldColor  != null) settings.starfieldColor  = message.starfieldColor;
        if (message.starfieldZIndex != null) settings.starfieldZIndex = message.starfieldZIndex;
        await chrome.storage.local.set(settings);
    } else {
        return;
    }

    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
        chrome.tabs.sendMessage(tab.id, message).catch(() => {});
    }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
    if (changeInfo.status !== 'complete') return;

    const { starfieldEnabled } = await chrome.storage.local.get('starfieldEnabled');
    if (starfieldEnabled) {
        chrome.tabs.sendMessage(tabId, { type: 'START' }).catch(() => {});
    }
});
