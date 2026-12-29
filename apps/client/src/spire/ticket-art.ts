/**
 * The second try's ticket: a paper ticket with a violet stub, torn from the
 * Spire's own roll. Whole while the try waits; punched and stamped once it
 * is spent. Drawn at 300 × 92; the HUD's mark is the same ticket, plain.
 */

/** The ticket's outline: a strip with a bite out of each end. */
const EDGE = "M6 4H294V34A12 12 0 0 0 294 58V88H6V58A12 12 0 0 0 6 34Z";

/** The Spire on the stub: three stepped storeys, a lit window, a flag. */
const TOWER =
  '<g stroke="var(--ink)" stroke-width="2" stroke-linejoin="round">' +
  '<path d="M22 76V58H50V76Z" fill="var(--paper)"/>' +
  '<path d="M25 58V42H47V58Z" fill="var(--paper)"/>' +
  '<path d="M29 42V29H43V42Z" fill="var(--paper)"/>' +
  '<path d="M27 29L36 17L45 29Z" fill="var(--gold)"/>' +
  '<path d="M36 17V9L45 12L36 15" fill="var(--gold)"/></g>' +
  // The side away from the light, and the windows.
  '<path d="M43 59H49V75H43ZM41 43H46V57H41ZM39 30H42V41H39Z" fill="var(--mode-spire-deep)" opacity=".35"/>' +
  '<path d="M33 76V68A3 3 0 0 1 39 68V76ZM33 53V49A3 3 0 0 1 39 49V53ZM34 38V35A2 2 0 0 1 38 35V38Z" fill="var(--ink)"/>';

export function secondTryTicket(name: string, floor: string, stamp: string) {
  return (
    '<span class="spire-ticket"><svg viewBox="0 0 300 92" aria-hidden="true">' +
    '<defs><clipPath id="spire-ticket-edge"><path d="' +
    EDGE +
    '"/></clipPath></defs>' +
    '<g clip-path="url(#spire-ticket-edge)">' +
    '<path d="M0 0H300V92H0Z" fill="var(--paper)"/>' +
    '<path d="M0 0H64V92H0Z" fill="var(--mode-spire)"/>' +
    // Light along the top edge, shade along the bottom and the fold.
    '<path d="M0 0H300V9H0Z" fill="#fff" opacity=".45"/>' +
    '<path d="M0 80H300V92H0Z" fill="var(--ink)" opacity=".14"/>' +
    '<path d="M64 0H72V92H64Z" fill="var(--ink)" opacity=".1"/>' +
    // The printed frame.
    '<path d="M76 14H280V78H76Z" fill="none" stroke="var(--mode-spire-deep)" stroke-width="1.5" opacity=".55"/></g>' +
    TOWER +
    '<path d="M64 8V86" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="1 6" stroke-linecap="round"/>' +
    `<path d="${EDGE}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/></svg>` +
    `<b class="spire-ticket-name${name.length > 15 ? " is-long" : ""}">${name}</b><small class="spire-ticket-floor">${floor}</small>` +
    `<i class="spire-ticket-stamp">${stamp}</i></span>`
  );
}

/** The HUD's mark: the ticket alone, its punch hole shown once it is spent. */
export const ticketMark = () =>
  '<svg viewBox="0 0 32 22" aria-hidden="true">' +
  '<path d="M2 2H30V7.5A3.5 3.5 0 0 0 30 14.5V20H2V14.5A3.5 3.5 0 0 0 2 7.5Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>' +
  '<path d="M3 3H11V19H3V15.2A4.5 4.5 0 0 0 3 6.8Z" fill="var(--mode-spire)"/>' +
  '<path d="M11 4V18" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="1.6 1.8"/>' +
  '<g class="spire-try-spent"><circle cx="20.5" cy="11" r="4.6" fill="var(--ink)"/></g></svg>';
