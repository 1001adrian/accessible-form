class BrazilianPhoneNumberFormatter {
  static format(value) {
    const digits = BrazilianPhoneNumberFormatter.#nationalDigits(value);
    if (digits.length === 0) return "";
    if (digits.length <= 2) return "(" + digits;
    const areaCode = digits.slice(0, 2);
    const subscriberNumber = digits.slice(2);
    const formattedSubscriber = BrazilianPhoneNumberFormatter.#formatSubscriber(subscriberNumber);
    return "(" + areaCode + ") " + formattedSubscriber;
  }

  static countDigitsBefore(text, position) {
    const textBeforePosition = text.slice(0, position);
    const digits = textBeforePosition.replace(/\D/g, "");
    return digits.length;
  }

  static caretPositionAfterDigits(formattedText, digitCount) {
    if (digitCount === 0) return BrazilianPhoneNumberFormatter.#firstDigitPosition(formattedText);
    let digitsSeen = 0;
    for (let index = 0; index < formattedText.length; index = index + 1) {
      if (/\d/.test(formattedText.charAt(index))) digitsSeen = digitsSeen + 1;
      if (digitsSeen === digitCount) return index + 1;
    }
    return formattedText.length;
  }

  static #nationalDigits(value) {
    const digits = value.replace(/\D/g, "");
    if (digits.length > 11 && digits.startsWith("55")) return digits.slice(2, 13);
    return digits.slice(0, 11);
  }

  static #formatSubscriber(subscriberNumber) {
    if (subscriberNumber.length <= 4) return subscriberNumber;
    if (subscriberNumber.length <= 8) return BrazilianPhoneNumberFormatter.#hyphenate(subscriberNumber, 4);
    return BrazilianPhoneNumberFormatter.#hyphenate(subscriberNumber, 5);
  }

  static #hyphenate(subscriberNumber, digitsBeforeHyphen) {
    const firstPart = subscriberNumber.slice(0, digitsBeforeHyphen);
    const secondPart = subscriberNumber.slice(digitsBeforeHyphen);
    return firstPart + "-" + secondPart;
  }

  static #firstDigitPosition(formattedText) {
    if (formattedText.startsWith("(")) return 1;
    return 0;
  }
}

if (typeof module !== "undefined") module.exports = { BrazilianPhoneNumberFormatter };
