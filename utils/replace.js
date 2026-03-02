import locators from "../OR/locators.json" with { type: "json" };;

/**
 * Replace NAMING_PARAM inside locator value with actual value
 * @param {string} key - the key inside locators.json
 * @param {string} value - the value to replace NAMING_PARAM with
 * @returns {string} - final resolved XPath/string
 */
export function resolver(key, value) {
  const raw = locators[key];
if (!raw) throw new Error(`Locator key "${key}" not found in locators.json`);

  if (value === undefined) {
    return raw; // key is actually the value in this case
  }

  

  return raw.replace("NAMING_PARAM", value);
}
