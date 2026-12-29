/**
 * The one place a contact detail is written down (29 Dec 2026). Every link on
 * the site is built from it, so a number can never be half-updated: the footer,
 * the contact panel, the FAQ and the form's confirmation all read this object.
 *
 * `tel` keeps the national format the business publishes, `whatsapp` needs the
 * international digits with no plus.
 */
export const contact = {
  email: "agamediaservices@gmail.com",
  phone: "07026045078",
  whatsappNumber: "2347026045078",
  /** Prefilled so the first line of the reply is already a project. */
  emailSubject: "Project enquiry for AGA Media",
  whatsappMessage: "Hello AGA Media, I'd like to discuss a project with your team.",
} as const;

export function mailtoHref(subject: string = contact.emailSubject): string {
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}`;
}

export function telHref(): string {
  return `tel:${contact.phone}`;
}

export function whatsappHref(message: string = contact.whatsappMessage): string {
  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
