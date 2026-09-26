import { deepFreeze, fail, ok } from './result.js';
import { UNITS, isUnitId } from './units.js';
export const MARKING_TECHNIQUES = Object.freeze([
    'Engraved',
    'Laser-Etched',
    'Screen-Printed',
    'Etched-Filled',
    'Digital',
    'Embossed',
]);
export function createScaleUnit(input) {
    return deepFreeze({
        unit: input.unit,
        markings: input.markings,
        incrementMm: input.incrementMm,
        range: Object.freeze({ from: input.range.from, to: input.range.to }),
        ...(input.note === undefined ? {} : { note: input.note }),
    });
}
export function scaleSystem(unit) {
    return UNITS[unit.unit].system;
}
export function scaleSymbol(unit) {
    return UNITS[unit.unit].symbol;
}
/** How many graduations fit across the longest edge of the artifact. */
export function graduations(lengthMm, unit) {
    if (unit.incrementMm <= 0)
        return 0;
    return Math.floor(lengthMm / unit.incrementMm);
}
export function validateScaleUnit(input) {
    const violations = [];
    if (!isUnitId(input.unit)) {
        violations.push({ rule: 'SCALE_UNIT_KNOWN', field: 'unit', message: `Unknown unit "${String(input.unit)}".` });
        return violations;
    }
    if (!(input.incrementMm > 0)) {
        violations.push({ rule: 'SCALE_UNIT_INCREMENT_POSITIVE', field: 'incrementMm', message: 'Graduation must be finer than zero.' });
    }
    if (!(input.range.to > input.range.from)) {
        violations.push({ rule: 'SCALE_UNIT_RANGE_ORDERED', field: 'range', message: 'Scale upper bound must exceed its lower bound.' });
    }
    if (!MARKING_TECHNIQUES.includes(input.markings)) {
        violations.push({ rule: 'SCALE_UNIT_MARKINGS_KNOWN', field: 'markings', message: `Unknown marking technique "${String(input.markings)}".` });
    }
    return Object.freeze(violations);
}
export function buildScaleUnit(input) {
    const violations = validateScaleUnit(input);
    return violations.length > 0 ? fail(violations) : ok(createScaleUnit(input));
}
//# sourceMappingURL=scale-unit.js.map