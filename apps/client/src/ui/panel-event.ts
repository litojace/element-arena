/**
 * Fired on document when a hub screen opens or closes, and once more when one
 * the player dismissed has left (the PWA updater waits for none). Apart from
 * hub-panel.ts, so that whoever only names it doesn't load the panels (and
 * their stylesheets: tests/unit/css-order.test.ts).
 */
export const PANEL_EVENT = "ui-panel-change";
