// Генерація короткого коду.
const crypto = require('crypto');

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const CODE_LENGTH = 7; // 62^7 ≈ 3,5 трлн варіантів

// crypto.randomInt дає криптографічно стійкі випадкові числа
// без перекосу розподілу (на відміну від Math.random() * n)
function generateCode(length = CODE_LENGTH) {
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[crypto.randomInt(ALPHABET.length)];
  }
  return code;
}

module.exports = { generateCode, CODE_LENGTH };
