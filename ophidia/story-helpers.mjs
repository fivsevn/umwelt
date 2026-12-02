export const localize = (zh, en, ja) => ({zh, en, ja});
export const line = (speaker, pose, zh, en, ja) => ({speaker, pose, text: localize(zh, en, ja)});
export const choice = (speaker, pose, zh, en, ja, options) => ({...line(speaker, pose, zh, en, ja), options});
export const option = (value, zh, en, ja) => ({value, text: localize(zh, en, ja)});
