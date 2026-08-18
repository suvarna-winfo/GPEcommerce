// Client-side validation patterns mirroring backend Business Rules (FRD 3.2.3.2).
// Server-side validation remains the authoritative source of truth.

export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
export const PINCODE_REGEX = /^[1-9][0-9]{5}$/;
export const PHONE_REGEX = /^[0-9]{10}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Orders above this amount require a PAN (FRD FR: pan-mandatory-threshold = 200000). */
export const PAN_MANDATORY_THRESHOLD = 200000;

export const isValidPan = (v: string): boolean => PAN_REGEX.test(v);
export const isValidPincode = (v: string): boolean => PINCODE_REGEX.test(v);
export const isValidPhone = (v: string): boolean => PHONE_REGEX.test(v);
export const isValidEmail = (v: string): boolean => EMAIL_REGEX.test(v);
