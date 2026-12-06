import type {
  ContactFormErrors,
  ContactFormValues,
  Language,
  ProductOrderFormErrors,
  ProductOrderFormValues,
} from '../types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(
  values: ContactFormValues,
  lang: Language
): {isValid: boolean; errors: ContactFormErrors} {
  const errors: ContactFormErrors = {};
  const trimmedName = values.fullName.trim();
  const trimmedEmail = values.email.trim();
  const trimmedSubject = values.subject.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.fullName =
      lang === 'id'
        ? 'Nama lengkap minimal 2 karakter.'
        : 'Full name must be at least 2 characters.';
  } else if (trimmedName.length > 120) {
    errors.fullName =
      lang === 'id'
        ? 'Nama lengkap maksimal 120 karakter.'
        : 'Full name must be at most 120 characters.';
  }

  if (!EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length < 5 || trimmedEmail.length > 200) {
    errors.email =
      lang === 'id'
        ? 'Masukkan alamat email yang valid (maksimal 200 karakter).'
        : 'Please enter a valid email address (max 200 characters).';
  }

  if (trimmedSubject.length < 3) {
    errors.subject =
      lang === 'id'
        ? 'Subjek pesan minimal 3 karakter.'
        : 'Subject must be at least 3 characters.';
  } else if (trimmedSubject.length > 200) {
    errors.subject =
      lang === 'id'
        ? 'Subjek pesan maksimal 200 karakter.'
        : 'Subject must be at most 200 characters.';
  }

  if (trimmedMessage.length < 10) {
    errors.message =
      lang === 'id'
        ? 'Pesan minimal 10 karakter agar konteksnya jelas.'
        : 'Message must be at least 10 characters for clear context.';
  } else if (trimmedMessage.length > 4000) {
    errors.message =
      lang === 'id'
        ? 'Pesan maksimal 4000 karakter.'
        : 'Message must be at most 4000 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildWhatsAppInquiryUrl(
  values: ContactFormValues,
  lang: Language,
  whatsappNumberOrUrl = '6285900423380'
): string {
  const greeting =
    lang === 'id'
      ? 'Halo DILUX GROUP, saya ingin berdiskusi mengenai:'
      : 'Hello DILUX GROUP, I would like to discuss:';

  const lines = [
    greeting,
    '',
    `${lang === 'id' ? 'Nama' : 'Name'}: ${values.fullName.trim()}`,
    `Email: ${values.email.trim()}`,
    `${lang === 'id' ? 'Subjek' : 'Subject'}: ${values.subject.trim()}`,
    `${lang === 'id' ? 'Pesan' : 'Message'}: ${values.message.trim()}`,
  ];

  const encoded = encodeURIComponent(lines.join('\n'));
  const raw = whatsappNumberOrUrl.trim() || '6285900423380';

  if (raw.startsWith('https://wa.me/message/')) {
    const separator = raw.includes('?') ? '&' : '?';
    return `${raw}${separator}text=${encoded}`;
  }

  const stripped = raw
    .replace(/^https?:\/\/(?:api\.whatsapp\.com\/send\?phone=|wa\.me\/)/i, '')
    .split(/[?&]/)[0]
    .replace(/\D+/g, '');
  const intlNumber = stripped.startsWith('0')
    ? `62${stripped.slice(1)}`
    : stripped || '6285900423380';

  return `https://wa.me/${intlNumber}?text=${encoded}`;
}

export function validateProductOrderForm(
  values: ProductOrderFormValues,
  lang: Language
): {isValid: boolean; errors: ProductOrderFormErrors} {
  const errors: ProductOrderFormErrors = {};
  const trimmedName = values.customerName.trim();
  const trimmedEmail = values.customerEmail.trim();
  const trimmedWa = values.customerWhatsapp.trim();
  const waDigits = trimmedWa.replace(/\D+/g, '');
  const qty = Number(values.quantity);
  const trimmedNotes = values.notes.trim();

  if (trimmedName.length < 2) {
    errors.customerName =
      lang === 'id'
        ? 'Nama pemesan minimal 2 karakter.'
        : 'Customer name must be at least 2 characters.';
  } else if (trimmedName.length > 120) {
    errors.customerName =
      lang === 'id'
        ? 'Nama pemesan maksimal 120 karakter.'
        : 'Customer name must be at most 120 characters.';
  }

  if (!EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length < 5 || trimmedEmail.length > 200) {
    errors.customerEmail =
      lang === 'id'
        ? 'Masukkan alamat email yang valid (maksimal 200 karakter).'
        : 'Please enter a valid email address (max 200 characters).';
  }

  if (
    trimmedWa.length < 8 ||
    trimmedWa.length > 40 ||
    waDigits.length < 8 ||
    waDigits.length > 20
  ) {
    errors.customerWhatsapp =
      lang === 'id'
        ? 'Masukkan nomor WhatsApp / HP yang valid (8–20 digit).'
        : 'Please enter a valid WhatsApp / phone number (8–20 digits).';
  }

  if (!Number.isFinite(qty) || !Number.isInteger(qty) || qty < 1 || qty > 1000) {
    errors.quantity =
      lang === 'id'
        ? 'Jumlah pesanan harus bilangan bulat antara 1 hingga 1000.'
        : 'Order quantity must be a whole number between 1 and 1000.';
  }

  if (trimmedNotes.length < 5) {
    errors.notes =
      lang === 'id'
        ? 'Catatan kebutuhan minimal 5 karakter.'
        : 'Order notes must be at least 5 characters.';
  } else if (trimmedNotes.length > 2000) {
    errors.notes =
      lang === 'id'
        ? 'Catatan kebutuhan maksimal 2000 karakter.'
        : 'Order notes must be at most 2000 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildDirectWhatsAppChatUrl(phoneOrWhatsapp: string): string {
  const digits = phoneOrWhatsapp.trim().replace(/\D+/g, '');
  if (!digits) {
    return 'https://wa.me/6285900423380';
  }
  const intl = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}`;
}

export function buildProductOrderWhatsAppUrl(
  productName: string,
  values: ProductOrderFormValues,
  lang: Language,
  whatsappNumberOrUrl = '6285900423380',
  orderId?: string
): string {
  const greeting =
    lang === 'id'
      ? `Halo DILUX GROUP, saya baru saja mengirim pesanan produk:`
      : `Hello DILUX GROUP, I have just submitted a product order:`;

  const lines = [
    greeting,
    '',
    `${lang === 'id' ? 'Produk' : 'Product'}: ${productName.trim()}`,
    ...(orderId ? [`${lang === 'id' ? 'ID Pesanan' : 'Order ID'}: ${orderId}`] : []),
    `${lang === 'id' ? 'Nama' : 'Name'}: ${values.customerName.trim()}`,
    `Email: ${values.customerEmail.trim()}`,
    `WhatsApp: ${values.customerWhatsapp.trim()}`,
    `${lang === 'id' ? 'Jumlah / Unit' : 'Quantity'}: ${values.quantity}`,
    `${lang === 'id' ? 'Catatan' : 'Notes'}: ${values.notes.trim()}`,
  ];

  const encoded = encodeURIComponent(lines.join('\n'));
  const raw = whatsappNumberOrUrl.trim() || '6285900423380';

  if (raw.startsWith('https://wa.me/message/')) {
    const separator = raw.includes('?') ? '&' : '?';
    return `${raw}${separator}text=${encoded}`;
  }

  const stripped = raw
    .replace(/^https?:\/\/(?:api\.whatsapp\.com\/send\?phone=|wa\.me\/)/i, '')
    .split(/[?&]/)[0]
    .replace(/\D+/g, '');
  const intlNumber = stripped.startsWith('0')
    ? `62${stripped.slice(1)}`
    : stripped || '6285900423380';

  return `https://wa.me/${intlNumber}?text=${encoded}`;
}
