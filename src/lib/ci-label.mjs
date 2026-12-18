/**
 * The words a reader sees for a check conclusion. The raw GitHub conclusion
 * stays on the element as data-ci; only the visible text is translated, and an
 * unrecognised value reads as unknown rather than as a raw token.
 */
const labels = {
  success: 'Passing',
  failure: 'Failing',
  'in progress': 'Running',
  'no checks': 'No checks',
  cancelled: 'Cancelled',
  timed_out: 'Timed out',
  action_required: 'Needs action',
  startup_failure: 'Failed to start',
  unknown: 'Unknown'
};

/**
 * @param {unknown} conclusion
 * @returns {string}
 */
export function ciLabel(conclusion) {
  return Object.hasOwn(labels, String(conclusion)) ? labels[String(conclusion)] : 'Unknown';
}
