function isValidSmallInt(val) {
  return Number.isInteger(val) && val >= 1 && val <= 32767;
}

module.exports = { isValidSmallInt };