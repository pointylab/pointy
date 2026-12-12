// Turns a failure from DSH into one readable line. A failed turn ends with
// `reason.error` as an LlmFailure ({ message, code, status? }) on every DSH
// since 0.1.0. agent/error carries the thrown value, usually an LlmError,
// which keeps the HTTP status on `failure.status`. Strings and anything else
// are handled so nothing reads "[object Object]".
export function failureText(error, fallback = 'turn ended with an error') {
    if (typeof error === 'string')
        return error.trim() || fallback;
    if (error === null || error === undefined)
        return fallback;
    if (typeof error !== 'object')
        return String(error);
    const e = error;
    const message = typeof e.message === 'string' ? e.message.trim() : '';
    const code = typeof e.code === 'string' ? e.code.trim() : '';
    let text = message || code;
    if (!text) {
        try {
            text = JSON.stringify(error);
        }
        catch {
            text = '';
        }
        if (!text || text === '{}')
            return fallback;
    }
    const status = e.status ?? e.failure?.status;
    if (typeof status === 'number' && Number.isInteger(status) && status >= 100 && status <= 599 && !text.includes(String(status)))
        text += ` (HTTP ${status})`;
    return text;
}
