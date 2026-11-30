/**
 * Platform-aware locator builders, so page objects describe an element once and
 * specs never branch on platform.
 *
 * Android: the app is Jetpack Compose with testTagsAsResourceId enabled, so test tags
 * appear as bare resource-ids (e.g. "btn_log_in", no "package:id/" prefix). UiSelector
 * matches them exactly.
 * iOS: assumed to use the same test tags as accessibility identifiers. UNVERIFIED until
 * the iOS app is inspected; override per element with the `ios` argument.
 */

const isAndroid = () => driver.isAndroid;

const quote = (s) => JSON.stringify(s);

/** Element by test tag / resource-id (Android) or accessibility id (iOS). */
function byId(id, { ios } = {}) {
  return isAndroid() ? `android=new UiSelector().resourceId(${quote(id)})` : ios || `~${id}`;
}

/** Element by exact visible text. */
function byText(text, { ios } = {}) {
  return isAndroid()
    ? `android=new UiSelector().text(${quote(text)})`
    : ios || `-ios predicate string:label == ${quote(text)} OR value == ${quote(text)}`;
}

/** Element by content-desc (Android) / accessibility label (iOS). */
function byDesc(desc, { ios } = {}) {
  return isAndroid() ? `android=new UiSelector().description(${quote(desc)})` : ios || `~${desc}`;
}

/** Element whose text contains a substring. */
function byTextContains(text, { ios } = {}) {
  return isAndroid()
    ? `android=new UiSelector().textContains(${quote(text)})`
    : ios || `-ios predicate string:label CONTAINS ${quote(text)}`;
}

/** Element whose text matches a Java regex (Android) / NSPredicate MATCHES (iOS). */
function byTextMatches(regex, { ios } = {}) {
  return isAndroid()
    ? `android=new UiSelector().textMatches(${quote(regex)})`
    : ios || `-ios predicate string:label MATCHES ${quote(regex)}`;
}

module.exports = { byId, byText, byDesc, byTextContains, byTextMatches };
