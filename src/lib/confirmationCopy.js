/**
 * @param {{ emailSent?: boolean, email?: string, reference?: string }} result
 * @returns {string}
 */
export function confirmationFollowUp(result = {}) {
  const reference = result.reference ? ` Reference: ${result.reference}.` : "";
  if (result.emailSent && result.email) {
    return ` A confirmation copy was sent to ${result.email}.${reference}`;
  }
  return ` Keep this on-screen confirmation as your proof.${reference}`;
}
