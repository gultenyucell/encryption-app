const express = require('express');
const cors = require('cors');
const CryptoJS = require('crypto-js');

const app = express();
app.use(cors()); // Diğer domain'lerden gelen isteklere izin verir (CORS).
app.use(express.json()); // JSON formatında gelen istek verilerini otomatik olarak ayrıştırır.

const PORT = process.env.PORT || 3000; // Sunucunun dinleyeceği port.

// Şifreleme algoritmalarının tanımlandığı nesne
const algorithms = {
  // Klasik algoritmalar
  caesar: {
    encrypt: (text, key) => {
      // Caesar şifrelemesi: her harfi alfabede key kadar kaydırır.
      key = parseInt(key) % 26;
      return text.split('').map(char => {
        if (char.match(/[a-z]/i)) { // Harf kontrolü
          const code = char.charCodeAt(0);
          // Büyük harf
          if (code >= 65 && code <= 90) {
            return String.fromCharCode(((code - 65 + key) % 26) + 65);
          }
          // Küçük harf
          else if (code >= 97 && code <= 122) {
            return String.fromCharCode(((code - 97 + key) % 26) + 97);
          }
        }
        return char; 
      }).join('');
    },
    decrypt: (text, key) => {
      // Decrypt etmek için 26 - key kadar kaydırılır.
      key = parseInt(key) % 26;
      return algorithms.caesar.encrypt(text, 26 - key);
    }
  },

  vigenere: {
    encrypt: (text, key) => {
      // Vigenère şifrelemesi: anahtar kelimeye göre çoklu alfabe kaydırması yapar.
      if (!key) return text;
      let result = '';
      let keyIndex = 0;

      for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char.match(/[a-z]/i)) {
          const isUpperCase = char === char.toUpperCase();
          const charCode = char.toLowerCase().charCodeAt(0) - 97;
          const keyChar = key[keyIndex % key.length].toLowerCase();
          const keyCode = keyChar.charCodeAt(0) - 97;
          const encryptedCode = (charCode + keyCode) % 26;
          const encryptedChar = String.fromCharCode(encryptedCode + 97);

          result += isUpperCase ? encryptedChar.toUpperCase() : encryptedChar;
          keyIndex++; // Sadece harfler için key ilerletilir.
        } else {
          result += char;
        }
      }
      return result;
    },
    decrypt: (text, key) => {
      // Vigenère şifresini çözmek için ters yönde kaydırma yapılır.
      if (!key) return text;
      let result = '';
      let keyIndex = 0;

      for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char.match(/[a-z]/i)) {
          const isUpperCase = char === char.toUpperCase();
          const charCode = char.toLowerCase().charCodeAt(0) - 97;
          const keyChar = key[keyIndex % key.length].toLowerCase();
          const keyCode = keyChar.charCodeAt(0) - 97;
          let decryptedCode = (charCode - keyCode) % 26;
          if (decryptedCode < 0) decryptedCode += 26;
          const decryptedChar = String.fromCharCode(decryptedCode + 97);

          result += isUpperCase ? decryptedChar.toUpperCase() : decryptedChar;
          keyIndex++;
        } else {
          result += char;
        }
      }
      return result;
    }
  },

  // Modern algoritmalar 
  aes: {
    encrypt: (text, key) => {
      // AES ile şifreleme
      if (!text || !key) return '';
      return CryptoJS.AES.encrypt(text, key).toString();
    },
    decrypt: (text, key) => {
      // AES ile şifre çözme
      if (!text || !key) return '';
      try {
        const bytes = CryptoJS.AES.decrypt(text, key);
        return bytes.toString(CryptoJS.enc.Utf8);
      } catch (error) {
        return 'Error: Invalid encrypted text or key';
      }
    }
  },
  des: {
    encrypt: (text, key) => {
      // DES ile şifreleme
      if (!text || !key) return '';
      return CryptoJS.DES.encrypt(text, key).toString();
    },
    decrypt: (text, key) => {
      // DES ile şifre çözme
      if (!text || !key) return '';
      try {
        const bytes = CryptoJS.DES.decrypt(text, key);
        return bytes.toString(CryptoJS.enc.Utf8);
      } catch (error) {
        return 'Error: Invalid encrypted text or key';
      }
    }
  },
  rc4: {
    encrypt: (text, key) => {
      // RC4 ile şifreleme
      if (!text || !key) return '';
      return CryptoJS.RC4.encrypt(text, key).toString();
    },
    decrypt: (text, key) => {
      // RC4 ile şifre çözme
      if (!text || !key) return '';
      try {
        const bytes = CryptoJS.RC4.decrypt(text, key);
        return bytes.toString(CryptoJS.enc.Utf8);
      } catch (error) {
        return 'Error: Invalid encrypted text or key';
      }
    }
  },
  rabbit: {
    encrypt: (text, key) => {
      // Rabbit algoritması ile şifreleme
      if (!text || !key) return '';
      return CryptoJS.Rabbit.encrypt(text, key).toString();
    },
    decrypt: (text, key) => {
      // Rabbit algoritması ile şifre çözme
      if (!text || !key) return '';
      try {
        const bytes = CryptoJS.Rabbit.decrypt(text, key);
        return bytes.toString(CryptoJS.enc.Utf8);
      } catch (error) {
        return 'Error: Invalid encrypted text or key';
      }
    }
  }
};

// Kullanılabilir algoritmaları dönen endpoint
app.get('/api/algorithms', (req, res) => {
  res.json({
    classical: [
      {
        id: 'caesar',
        name: 'Caesar Cipher',
        description: 'Her harfi sabit bir miktar kaydıran basit bir şifreleme yöntemidir.'
      },
      {
        id: 'vigenere',
        name: 'Vigenère Cipher',
        description: 'Anahtar kelimeye dayalı çoklu alfabe kaydırmaları yapan polialfabetik bir şifreleme yöntemidir.'
      }
    ],
    modern: [
      {
        id: 'aes',
        name: 'AES',
        description: 'Güvenli veri iletimi için yaygın olarak kullanılan simetrik bir şifreleme algoritmasıdır.'
      },
      {
        id: 'des',
        name: 'DES',
        description: 'Eski bir simetrik şifreleme algoritmasıdır; günümüzde daha az kullanılır.'
      },
      {
        id: 'rc4',
        name: 'RC4',
        description: 'Akış şifrelemesi algoritmasıdır; bazı eski protokollerde kullanılmıştır.'
      },
      {
        id: 'rabbit',
        name: 'Rabbit',
        description: 'eSTREAM finalistlerinden olan hızlı bir akış şifrelemesi algoritmasıdır.'
      }
    ]
  });
});

// Metni şifreleyen endpoint
app.post('/api/encrypt', (req, res) => {
  const { text, algorithm, key } = req.body;

  // Gerekli parametreler kontrol edilir
  if (!text || !algorithm || !key) {
    return res.status(400).json({ error: 'Metin, algoritma ve anahtar gereklidir' });
  }

  if (!algorithms[algorithm]) {
    return res.status(400).json({ error: 'Geçersiz algoritma' });
  }

  try {
    const encryptedText = algorithms[algorithm].encrypt(text, key);
    res.json({ encryptedText }); // Şifrelenmiş metin döndürülür
  } catch (error) {
    res.status(500).json({ error: 'Şifreleme başarısız', details: error.message });
  }
});

// Metni çözen endpoint
app.post('/api/decrypt', (req, res) => {
  const { text, algorithm, key } = req.body;

  // Gerekli parametreler kontrol edilir
  if (!text || !algorithm || !key) {
    return res.status(400).json({ error: 'Metin, algoritma ve anahtar gereklidir' });
  }

  if (!algorithms[algorithm]) {
    return res.status(400).json({ error: 'Geçersiz algoritma' });
  }

  try {
    const decryptedText = algorithms[algorithm].decrypt(text, key);
    res.json({ decryptedText }); // Çözülmüş metin döndürülür
  } catch (error) {
    res.status(500).json({ error: 'Şifre çözme başarısız', details: error.message });
  }
});

// Sunucuyu başlatır
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
