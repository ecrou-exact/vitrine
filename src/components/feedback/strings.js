// @ts-check
/**
 * Interface strings of the feedback components (`<vt-empty-state>`, `<vt-alert>`,
 * `<vt-banner>`, `<vt-toast>`), registered with `defineStrings()` by their shared base.
 *
 * @module components/feedback/strings
 */

export const en = Object.freeze({
  feedbackDismiss: 'Dismiss',
  feedbackNotifications: 'Notifications',
  feedbackEmpty: 'Nothing here yet',
  feedbackType_info: 'Information',
  feedbackType_success: 'Success',
  feedbackType_warning: 'Warning',
  feedbackType_error: 'Error',
});

/** @type {Readonly<Record<keyof typeof en, string>>} */
export const fr = Object.freeze({
  feedbackDismiss: 'Fermer',
  feedbackNotifications: 'Notifications',
  feedbackEmpty: 'Rien pour l’instant',
  feedbackType_info: 'Information',
  feedbackType_success: 'Succès',
  feedbackType_warning: 'Avertissement',
  feedbackType_error: 'Erreur',
});
