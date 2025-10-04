document.addEventListener('DOMContentLoaded', () => {
  // API adresi (gerekiyorsa prod ortamda değiştirilebilir)
  const API_URL = 'http://localhost:3000/api';

  // Gerekli HTML öğelerinin seçimi
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  const classicalAlgorithmsList = document.getElementById('classicalAlgorithms');
  const modernAlgorithmsList = document.getElementById('modernAlgorithms');
  const selectedAlgorithmName = document.getElementById('selectedAlgorithmName');
  const algorithmDescription = document.getElementById('algorithmDescription');
  const keyInput = document.getElementById('key');
  const keyHelp = document.getElementById('keyHelp');
  const inputText = document.getElementById('inputText');
  const outputText = document.getElementById('outputText');
  const encryptBtn = document.getElementById('encryptBtn');
  const decryptBtn = document.getElementById('decryptBtn');
  const clearBtn = document.getElementById('clearBtn');

  // Seçilen algoritmayı ve algoritma listesini tutan değişken
  let selectedAlgorithm = null;
  let algorithms = {
    classical: [],
    modern: []
  };

  // Sekmelerin (tab) aktifliğini kontrol eden olay dinleyicileri
  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));

      button.classList.add('active');
      const tabId = button.dataset.tab;
      document.getElementById(tabId).classList.add('active');
    });
  });

  // API'den algoritma listesini çeken fonksiyon
  async function fetchAlgorithms() {
    try {
      const response = await fetch(`${API_URL}/algorithms`);
      if (!response.ok) {
        throw new Error('Failed to fetch algorithms');
      }

      const data = await response.json();
      algorithms = data;

      // Algoritma listesini ekrana yazdır
      renderAlgorithms(data.classical, classicalAlgorithmsList);
      renderAlgorithms(data.modern, modernAlgorithmsList);
    } catch (error) {
      console.error('Error fetching algorithms:', error);
      showError('Algoritma listesi yüklenirken bir hata oluştu. Lütfen sayfayı yenileyin.');
    }
  }

  // Algoritmaları ekranda listeleyen fonksiyon
  function renderAlgorithms(algorithmList, container) {
    algorithmList.forEach(algo => {
      const algoItem = document.createElement('div');
      algoItem.classList.add('algorithm-item');
      algoItem.dataset.id = algo.id;
      algoItem.textContent = algo.name;

      // Algoritma tıklanınca seçim yapılır
      algoItem.addEventListener('click', () => selectAlgorithm(algo, algoItem));

      container.appendChild(algoItem);
    });
  }

  // Algoritma seçildiğinde çalışır
  function selectAlgorithm(algorithm, element) {
    // Önceki seçimleri kaldır
    document.querySelectorAll('.algorithm-item').forEach(item => {
      item.classList.remove('selected');
    });

    // Yeni seçimi işaretle
    element.classList.add('selected');

    // Uygulama durumunu güncelle
    selectedAlgorithm = algorithm;
    selectedAlgorithmName.textContent = algorithm.name;
    algorithmDescription.textContent = algorithm.description;

    // Yardım metnini algoritmaya göre göster
    updateKeyHelp(algorithm.id);
  }

  // Seçilen algoritmaya göre kullanıcıya uygun anahtar bilgisi ver
  function updateKeyHelp(algorithmId) {
    switch (algorithmId) {
      case 'caesar':
        keyHelp.textContent = 'Anahtar olarak bir sayı giriniz (örn: 3, 7, 13)';
        break;
      case 'vigenere':
        keyHelp.textContent = 'Anahtar olarak bir kelime giriniz (örn: ANAHTAR)';
        break;
      case 'aes':
      case 'des':
      case 'rc4':
      case 'rabbit':
        keyHelp.textContent = 'Güçlü bir anahtar giriniz (örn: en az 8 karakter)';
        break;
      default:
        keyHelp.textContent = '';
    }
  }

  // Şifreleme işlemini yapan fonksiyon
  async function encrypt() {
    if (!validateInput()) return;

    try {
      const response = await fetch(`${API_URL}/encrypt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: inputText.value,
          algorithm: selectedAlgorithm.id,
          key: keyInput.value
        })
      });

      if (!response.ok) {
        throw new Error('Encryption failed');
      }

      const data = await response.json();
      outputText.value = data.encryptedText;
    } catch (error) {
      console.error('Error during encryption:', error);
      showError('Şifreleme işlemi sırasında bir hata oluştu.');
    }
  }

  // Şifre çözme işlemini yapan fonksiyon
  async function decrypt() {
    if (!validateInput()) return;

    try {
      const response = await fetch(`${API_URL}/decrypt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: inputText.value,
          algorithm: selectedAlgorithm.id,
          key: keyInput.value
        })
      });

      if (!response.ok) {
        throw new Error('Decryption failed');
      }

      const data = await response.json();
      outputText.value = data.decryptedText;
    } catch (error) {
      console.error('Error during decryption:', error);
      showError('Şifre çözme işlemi sırasında bir hata oluştu.');
    }
  }

  // Formu temizleyen fonksiyon
  function clearForm() {
    inputText.value = '';
    outputText.value = '';
    keyInput.value = '';
  }

  // Kullanıcı girişlerini kontrol eden doğrulama fonksiyonu
  function validateInput() {
    if (!selectedAlgorithm) {
      showError('Lütfen bir şifreleme algoritması seçin.');
      return false;
    }

    if (!keyInput.value) {
      showError('Lütfen bir anahtar girin.');
      return false;
    }

    if (!inputText.value) {
      showError('Lütfen şifrelenecek veya çözülecek bir metin girin.');
      return false;
    }

    return true;
  }

  // Hata mesajı gösteren yardımcı fonksiyon
  function showError(message) {
    alert(message);
  }

  // Butonlara olay dinleyicileri ekle
  encryptBtn.addEventListener('click', encrypt);
  decryptBtn.addEventListener('click', decrypt);
  clearBtn.addEventListener('click', clearForm);

  // Sayfa yüklendiğinde algoritma listesini getir
  fetchAlgorithms();
});
