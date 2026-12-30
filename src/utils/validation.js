/**
 * Centralized frontend input limits, sanitizers & validators for Elsa Closet.
 * Mirrors Server/Utils/validation.js so UI restrictions match server enforcement.
 */
export const LIMITS = Object.freeze({
  // Customer & Auth
  FULL_NAME_MIN: 2,
  FULL_NAME_MAX: 60,
  EMAIL_MIN: 5,
  EMAIL_MAX: 254,
  PHONE_MIN_DIGITS: 7,
  PHONE_MAX_DIGITS: 15,
  PHONE_RAW_MAX: 20,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 128,
  OTP_LENGTH: 6,
  BIO_MAX: 150,
  LOCATION_MAX: 80,
  WEBSITE_MAX: 250,

  // Checkout & Orders
  ADDRESS_MIN: 5,
  ADDRESS_MAX: 250,
  CITY_MIN: 2,
  CITY_MAX: 60,
  POSTAL_CODE_MIN: 3,
  POSTAL_CODE_MAX: 12,
  ORDER_NOTES_MAX: 500,
  TRACKING_ID_MIN: 3,
  TRACKING_ID_MAX: 64,
  COURIER_NAME_MAX: 60,
  ESTIMATED_DELIVERY_MAX: 60,

  // Contact, Support & Reviews
  CONTACT_SUBJECT_MAX: 120,
  CONTACT_MESSAGE_MIN: 5,
  CONTACT_MESSAGE_MAX: 1000,
  REPLY_SUBJECT_MAX: 140,
  REPLY_MESSAGE_MIN: 2,
  REPLY_MESSAGE_MAX: 3000,
  REVIEW_NAME_MIN: 2,
  REVIEW_NAME_MAX: 60,
  REVIEW_COMMENT_MIN: 3,
  REVIEW_COMMENT_MAX: 1000,

  // Search & Coupons
  SEARCH_MAX: 100,
  COUPON_CODE_MIN: 2,
  COUPON_CODE_MAX: 30,
  COUPON_DESC_MAX: 200,
  COUPON_MAX_FIXED_DISCOUNT: 1000000,
  COUPON_MAX_MIN_ORDER: 10000000,
  COUPON_MAX_USAGE_LIMIT: 1000000,

  // Products
  PRODUCT_TITLE_MIN: 2,
  PRODUCT_TITLE_MAX: 120,
  PRODUCT_CATEGORY_MAX: 50,
  PRODUCT_FABRIC_MAX: 80,
  PRODUCT_DESC_MAX: 2000,
  PRODUCT_DETAIL_TITLE_MAX: 80,
  PRODUCT_DETAIL_DESC_MAX: 400,
  PRODUCT_PRICE_MIN: 1,
  PRODUCT_PRICE_MAX: 10000000,
  PRODUCT_QTY_MIN: 0,
  PRODUCT_QTY_MAX: 100000,
  PRODUCT_SIZE_LABEL_MAX: 25,
  PRODUCT_COLOR_NAME_MAX: 40,
  PRODUCT_SIZE_GUIDE_CELL_MAX: 40,

  // Shop Pages & Sale Banner
  SHOP_PAGE_NAME_MIN: 2,
  SHOP_PAGE_NAME_MAX: 50,
  SHOP_PAGE_SUBTITLE_MAX: 160,
  SALE_TOP_TEXT_MAX: 40,
  SALE_HIGHLIGHT_TEXT_MAX: 60,
  SALE_SUBTITLE_MAX: 120,
  SALE_BUTTON_TEXT_MAX: 40,
  SALE_DISCOUNT_MIN: 0,
  SALE_DISCOUNT_MAX: 90,

  // Home Content Editor
  HOME_BADGE_MAX: 40,
  HOME_TITLE_LINE_MAX: 60,
  HOME_SUBTITLE_MAX: 240,
  HOME_BTN_TEXT_MAX: 40,
  HOME_METRIC_VALUE_MAX: 20,
  HOME_METRIC_LABEL_MAX: 40,
  HOME_COLLECTION_CATEGORY_MAX: 50,
  HOME_COLLECTION_TITLE_MAX: 80,
  HOME_COLLECTION_TAG_MAX: 35,
  HOME_COLLECTION_TEXT_MAX: 220,
  HOME_TESTIMONIAL_HANDLE_MAX: 40,
  HOME_TESTIMONIAL_PRODUCT_MAX: 60,
  HOME_TESTIMONIAL_REVIEW_MAX: 500,
  HOME_INSTA_HANDLE_MAX: 40,
  HOME_INSTA_URL_MAX: 300,
  HOME_INSTA_CAPTION_MAX: 120
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const clampText = (val, max) => String(val ?? '').slice(0, max);

/**
 * Sanitizes phone input while typing/pasting:
 * - Preserves optional leading '+' for international country codes
 * - Allows digits, spaces, hyphens, parentheses
 * - Strictly caps total digits at 15 (E.164 max) and raw length at 20
 */
export const sanitizePhoneInput = (raw = '') => {
  const str = String(raw ?? '');
  let out = '';
  let digits = 0;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    if (ch === '+' && out.length === 0) {
      out += '+';
    } else if (/\d/.test(ch)) {
      if (digits < LIMITS.PHONE_MAX_DIGITS) {
        out += ch;
        digits += 1;
      }
    } else if (/[\s\-()]/.test(ch) && out.length > 0 && out.length < LIMITS.PHONE_RAW_MAX) {
      out += ch;
    }
    if (out.length >= LIMITS.PHONE_RAW_MAX) break;
  }
  return out;
};

export const sanitizePostalCodeInput = (raw = '') =>
  String(raw ?? '')
    .replace(/[^A-Za-z0-9\s-]/g, '')
    .slice(0, LIMITS.POSTAL_CODE_MAX);

export const sanitizeCouponInput = (raw = '') =>
  String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, LIMITS.COUPON_CODE_MAX);

export const sanitizeOtpInput = (raw = '') =>
  String(raw ?? '')
    .replace(/\D/g, '')
    .slice(0, LIMITS.OTP_LENGTH);

export const clampNumericString = (raw, { min = 0, max = Number.MAX_SAFE_INTEGER, allowDecimal = false } = {}) => {
  const str = String(raw ?? '').trim();
  if (str === '') return '';
  const cleaned = allowDecimal
    ? str.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1')
    : str.replace(/\D/g, '');
  if (cleaned === '' || cleaned === '.') return '';
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return '';
  if (num > max) return String(max);
  if (num < min) return String(min);
  return cleaned;
};

export const validateRequiredText = (val, label, { min = 1, max = 250 } = {}) => {
  const trimmed = String(val ?? '').trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length < min) return `${label} must be at least ${min} characters.`;
  if (trimmed.length > max) return `${label} cannot exceed ${max} characters.`;
  return '';
};

export const validateEmail = (val, { required = true, label = 'Email address' } = {}) => {
  const trimmed = String(val ?? '').trim();
  if (!trimmed) return required ? `${label} is required.` : '';
  if (trimmed.length > LIMITS.EMAIL_MAX) return `${label} cannot exceed ${LIMITS.EMAIL_MAX} characters.`;
  if (!EMAIL_REGEX.test(trimmed)) return `Please enter a valid ${label.toLowerCase()}.`;
  return '';
};

export const validatePhone = (val, { required = true, label = 'Phone number' } = {}) => {
  const trimmed = String(val ?? '').trim();
  if (!trimmed) return required ? `${label} is required.` : '';
  if (!/^\+?[\d\s\-()]+$/.test(trimmed)) {
    return `${label} can only contain digits, spaces, hyphens, and an optional leading +.`;
  }
  const digits = trimmed.replace(/\D/g, '').length;
  if (digits < LIMITS.PHONE_MIN_DIGITS || digits > LIMITS.PHONE_MAX_DIGITS) {
    return `${label} must be between ${LIMITS.PHONE_MIN_DIGITS} and ${LIMITS.PHONE_MAX_DIGITS} digits.`;
  }
  return '';
};

export const validatePassword = (val, { required = true, min = LIMITS.PASSWORD_MIN, label = 'Password' } = {}) => {
  const str = String(val ?? '');
  if (!str) return required ? `${label} is required.` : '';
  if (!str.trim()) return `${label} cannot be whitespace only.`;
  if (min > 0 && str.length < min) return `${label} must be at least ${min} characters long.`;
  if (str.length > LIMITS.PASSWORD_MAX) return `${label} cannot exceed ${LIMITS.PASSWORD_MAX} characters.`;
  return '';
};

export const validatePostalCode = (val) => {
  const trimmed = String(val ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.length < LIMITS.POSTAL_CODE_MIN || trimmed.length > LIMITS.POSTAL_CODE_MAX) {
    return `Postal code must be between ${LIMITS.POSTAL_CODE_MIN} and ${LIMITS.POSTAL_CODE_MAX} characters.`;
  }
  if (!/^[A-Za-z0-9\s-]+$/.test(trimmed)) {
    return 'Postal code can only contain letters, numbers, spaces, and hyphens.';
  }
  return '';
};
