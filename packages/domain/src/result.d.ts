export type Ok<T> = {
    readonly ok: true;
    readonly value: T;
};
export type Err<E> = {
    readonly ok: false;
    readonly errors: E;
};
export type Result<T, E> = Ok<T> | Err<E>;
export declare function ok<T>(value: T): Ok<T>;
/** Failure always carries a collection of violations — never a bare string. */
export declare function fail<E>(errors: E): Err<E>;
export declare function isOk<T, E>(result: Result<T, E>): result is Ok<T>;
export declare function unwrapOr<T, E>(result: Result<T, E>, fallback: T): T;
export declare function assertNever(value: never, context: string): never;
export declare function deepFreeze<T>(value: T): T;
//# sourceMappingURL=result.d.ts.map