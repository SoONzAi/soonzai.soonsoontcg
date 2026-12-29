export const SEALED_PRODUCT_TYPES = Object.freeze(["Booster Box","Booster Pack","Elite Trainer Box","Special Collection","Tin","Bundle","Other"]);
export function isSealedFormat(format){ return String(format ?? "").trim().toLowerCase() === "sealed"; }
