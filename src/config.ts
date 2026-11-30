// Site configuration. Change the values here, then rebuild.

export type LaunchMode = 'request-access' | 'sign-up' | 'explore';

/** Keep 'request-access' until the offer is confirmed. */
export const LAUNCH_MODE: LaunchMode = 'request-access';

/** TODO(owner): staffed enquiry mailbox. While empty, the enquiry page shows a placeholder. */
export const ENQUIRY_EMAIL = '';

/** TODO(owner): replace with the real sign-in address of the product. */
export const SIGN_IN_URL = '/sign-in/';

/** TODO(owner): public address, such as https://example.com. Links between languages need it. */
export const SITE_URL = '';
