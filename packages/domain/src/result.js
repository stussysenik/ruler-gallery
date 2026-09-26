export function ok(value) {
    return { ok: true, value };
}
/** Failure always carries a collection of violations — never a bare string. */
export function fail(errors) {
    return { ok: false, errors };
}
export function isOk(result) {
    return result.ok;
}
export function unwrapOr(result, fallback) {
    return result.ok ? result.value : fallback;
}
export function assertNever(value, context) {
    throw new Error(`Unhandled ${context}: ${String(value)}`);
}
export function deepFreeze(value) {
    if (value === null || typeof value !== 'object' || Object.isFrozen(value))
        return value;
    for (const key of Object.keys(value)) {
        deepFreeze(value[key]);
    }
    return Object.freeze(value);
}
//# sourceMappingURL=result.js.map