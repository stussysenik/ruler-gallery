import { deepFreeze, fail, ok } from './result.js';
export function createDimensions(input) {
    return deepFreeze({
        lengthMm: input.lengthMm,
        widthMm: input.widthMm,
        thicknessMm: input.thicknessMm ?? null,
        weightGrams: input.weightGrams ?? null,
        toleranceMm: input.toleranceMm ?? null,
    });
}
export function validateDimensions(input) {
    const violations = [];
    if (!(input.lengthMm > 0) || !(input.widthMm > 0)) {
        violations.push({ rule: 'DIM_POSITIVE', field: 'lengthMm', message: 'Planar dimensions must be strictly positive.' });
    }
    else if (input.lengthMm < input.widthMm) {
        violations.push({ rule: 'DIM_NORMALISED', field: 'lengthMm', message: 'lengthMm must be the longest edge.' });
    }
    if (input.thicknessMm != null && !(input.thicknessMm > 0)) {
        violations.push({ rule: 'DIM_THICKNESS_POSITIVE', field: 'thicknessMm', message: 'Thickness must be strictly positive when present.' });
    }
    if (input.weightGrams != null && input.weightGrams < 0) {
        violations.push({ rule: 'DIM_WEIGHT_NON_NEGATIVE', field: 'weightGrams', message: 'Weight cannot be negative.' });
    }
    if (input.toleranceMm != null) {
        if (input.toleranceMm < 0) {
            violations.push({ rule: 'DIM_TOLERANCE_NON_NEGATIVE', field: 'toleranceMm', message: 'Tolerance cannot be negative.' });
        }
        else if (input.toleranceMm > 0 && input.lengthMm > 0 && input.toleranceMm > input.lengthMm) {
            violations.push({ rule: 'DIM_TOLERANCE_WITHIN_SPAN', field: 'toleranceMm', message: 'Tolerance wider than the artifact itself is meaningless.' });
        }
    }
    return Object.freeze(violations);
}
export function buildDimensions(input) {
    const violations = validateDimensions(input);
    return violations.length > 0 ? fail(violations) : ok(createDimensions(input));
}
export function spanMm(dimensions) {
    return dimensions.lengthMm;
}
export function diagonalMm(dimensions) {
    return Math.hypot(dimensions.lengthMm, dimensions.widthMm);
}
export function aspectRatio(dimensions) {
    return dimensions.lengthMm / dimensions.widthMm;
}
export function areIdentical(a, b) {
    return (a.lengthMm === b.lengthMm &&
        a.widthMm === b.widthMm &&
        a.thicknessMm === b.thicknessMm &&
        a.weightGrams === b.weightGrams &&
        a.toleranceMm === b.toleranceMm);
}
//# sourceMappingURL=dimensions.js.map