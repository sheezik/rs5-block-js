/**
 * Логика веб-интерфейса для блочного RC5
 */

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация блочного RC5
    const rc5 = new RC5Block();
    
    // Элементы интерфейса
    const elements = {
        // Поля ввода
        keyInput: document.getElementById('key-input'),
        inputText: document.getElementById('input-text'),
        outputText: document.getElementById('output-text'),
        
        // Кнопки
        generateKeyBtn: document.getElementById('generate-key-btn'),
        encryptBtn: document.getElementById('encrypt-btn'),
        decryptBtn: document.getElementById('decrypt-btn'),
        clearBtn: document.getElementById('clear-btn'),
        swapBtn: document.getElementById('swap-btn'),
        copyOutputBtn: document.getElementById('copy-output-btn'),
        copyKeyBtn: document.getElementById('copy-key-btn'),
        testBtn: document.getElementById('test-btn'),
        
        // Счетчики и статус
        charCount: document.getElementById('char-count'),
        blockCount: document.getElementById('block-count'),
        status: document.getElementById('status'),
        
        // Уведомления
        notification: document.getElementById('notification')
    };
    
    // Инициализация
    function init() {
        // Генерируем начальный ключ
        generateRandomKey();
        
        // Установка обработчиков событий
        setupEventListeners();
        
        // Обновление счетчиков
        updateCounters();
        
        // Показать статус
        showStatus('Готов к работе', 'success');
        
        // Показать уведомление о загрузке
        showNotification('RC5 Block Cipher система инициализирована!', 'info');
    }
    
    // Настройка обработчиков событий
    function setupEventListeners() {
        // Генерация случайного ключа
        elements.generateKeyBtn.addEventListener('click', generateRandomKey);
        
        // Шифрование
        elements.encryptBtn.addEventListener('click', function() {
            try {
                const plaintext = elements.inputText.value.trim();
                const key = elements.keyInput.value.trim();
                
                if (!plaintext) {
                    throw new Error('Введите текст для шифрования');
                }
                
                if (!key) {
                    throw new Error('Введите ключ');
                }
                
                elements.status.textContent = 'Шифрование...';
                elements.status.style.color = '#f39c12';
                
                // Небольшая задержка для визуальной обратной связи
                setTimeout(() => {
                    const ciphertext = rc5.encrypt(plaintext, key);
                    elements.outputText.value = ciphertext;
                    
                    showStatus('Зашифровано успешно', 'success');
                    showNotification('Текст успешно зашифрован!', 'success');
                    updateCounters();
                }, 100);
                
            } catch (error) {
                showStatus('Ошибка шифрования', 'error');
                showNotification(`Ошибка: ${error.message}`, 'error');
            }
        });
        
        // Дешифрование
        elements.decryptBtn.addEventListener('click', function() {
            try {
                const ciphertext = elements.inputText.value.trim();
                const key = elements.keyInput.value.trim();
                
                if (!ciphertext) {
                    throw new Error('Введите Base64 шифр для дешифрования');
                }
                
                if (!key) {
                    throw new Error('Введите ключ');
                }
                
                elements.status.textContent = 'Дешифрование...';
                elements.status.style.color = '#f39c12';
                
                // Небольшая задержка для визуальной обратной связи
                setTimeout(() => {
                    const plaintext = rc5.decrypt(ciphertext, key);
                    elements.outputText.value = plaintext;
                    
                    showStatus('Расшифровано успешно', 'success');
                    showNotification('Текст успешно расшифрован!', 'success');
                    updateCounters();
                }, 100);
                
            } catch (error) {
                showStatus('Ошибка дешифрования', 'error');
                showNotification(`Ошибка: ${error.message}`, 'error');
            }
        });
        
        // Очистка
        elements.clearBtn.addEventListener('click', function() {
            elements.inputText.value = '';
            elements.outputText.value = '';
            updateCounters();
            showStatus('Поля очищены', 'info');
            showNotification('Все поля очищены', 'info');
        });
        
        // Поменять местами
        elements.swapBtn.addEventListener('click', function() {
            const input = elements.inputText.value;
            const output = elements.outputText.value;
            
            elements.inputText.value = output;
            elements.outputText.value = input;
            
            updateCounters();
            showStatus('Тексты поменяны местами', 'info');
            showNotification('Тексты успешно поменяны местами', 'info');
        });
        
        // Копирование результата
        elements.copyOutputBtn.addEventListener('click', function() {
            if (elements.outputText.value.trim()) {
                copyToClipboard(elements.outputText.value);
                showNotification('Результат скопирован в буфер обмена', 'success');
            } else {
                showNotification('Нет результата для копирования', 'warning');
            }
        });
        
        // Копирование ключа
        elements.copyKeyBtn.addEventListener('click', function() {
            if (elements.keyInput.value.trim()) {
                copyToClipboard(elements.keyInput.value);
                showNotification('Ключ скопирован в буфер обмена', 'success');
            } else {
                showNotification('Нет ключа для копирования', 'warning');
            }
        });
        
        // Тестирование
        elements.testBtn.addEventListener('click', runTest);
        
        // Обновление счетчиков при вводе
        elements.inputText.addEventListener('input', updateCounters);
        
        // Автоматическая генерация ключа при фокусе, если пусто
        elements.keyInput.addEventListener('focus', function() {
            if (!this.value.trim()) {
                generateRandomKey();
            }
        });
    }
    
    // Генерация случайного ключа
    function generateRandomKey() {
        const randomKey = rc5.generateRandomKey();
        elements.keyInput.value = randomKey;
        showNotification('Сгенерирован новый случайный ключ', 'info');
    }
    
    // Обновление счетчиков символов и блоков
    function updateCounters() {
        const text = elements.inputText.value;
        const count = text.length;
        elements.charCount.textContent = count;
        
        // Расчет количества блоков (8 байт на блок)
        const blockCount = Math.ceil(count / 8);
        elements.blockCount.textContent = blockCount;
        
        // Изменение цвета при большом количестве символов
        if (count > 1000) {
            elements.charCount.style.color = '#e74c3c';
        } else if (count > 500) {
            elements.charCount.style.color = '#f39c12';
        } else {
            elements.charCount.style.color = '#5dade2';
        }
        
        // Цвет для счетчика блоков
        if (blockCount > 100) {
            elements.blockCount.style.color = '#e74c3c';
        } else if (blockCount > 50) {
            elements.blockCount.style.color = '#f39c12';
        } else {
            elements.blockCount.style.color = '#5dade2';
        }
    }
    
    // Запуск теста
    function runTest() {
        try {
            showStatus('Тестирование...', 'warning');
            
            // Сохраняем текущие значения
            const originalKey = elements.keyInput.value;
            const originalText = "Тестовое сообщение для RC5! Hello, World! 123";
            
            // Устанавливаем тестовые значения
            if (!originalKey.trim()) {
                generateRandomKey();
            }
            
            elements.inputText.value = originalText;
            updateCounters();
            
            // Шифрование
            setTimeout(() => {
                try {
                    const ciphertext = rc5.encrypt(originalText, elements.keyInput.value);
                    elements.outputText.value = ciphertext;
                    
                    showNotification('Шифрование успешно', 'success');
                    
                    // Дешифрование
                    setTimeout(() => {
                        try {
                            const decrypted = rc5.decrypt(ciphertext, elements.keyInput.value);
                            
                            if (decrypted === originalText) {
                                showStatus('Тест пройден успешно!', 'success');
                                showNotification('Тест пройден: шифрование и дешифрование работают корректно!', 'success');
                            } else {
                                showStatus('Тест не пройден', 'error');
                                showNotification('Ошибка: расшифрованный текст не совпадает с оригиналом', 'error');
                            }
                            
                        } catch (decryptError) {
                            showStatus('Ошибка дешифрования', 'error');
                            showNotification(`Ошибка дешифрования: ${decryptError.message}`, 'error');
                        }
                    }, 500);
                    
                } catch (encryptError) {
                    showStatus('Ошибка шифрования', 'error');
                    showNotification(`Ошибка шифрования: ${encryptError.message}`, 'error');
                }
            }, 500);
            
        } catch (error) {
            showStatus('Ошибка теста', 'error');
            showNotification(`Ошибка тестирования: ${error.message}`, 'error');
        }
    }
    
    // Показать статус
    function showStatus(message, type = 'info') {
        elements.status.textContent = message;
        
        switch(type) {
            case 'success':
                elements.status.style.color = '#2ecc71';
                break;
            case 'error':
                elements.status.style.color = '#e74c3c';
                break;
            case 'warning':
                elements.status.style.color = '#f39c12';
                break;
            default:
                elements.status.style.color = '#5dade2';
        }
    }
    
    // Копирование в буфер обмена
    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).catch(err => {
            // Резервный метод
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        });
    }
    
    // Показать уведомление
    function showNotification(message, type = 'info') {
        const notification = elements.notification;
        
        // Установка цвета и иконки
        let borderColor = '#5dade2';
        let icon = 'ℹ️';
        
        switch(type) {
            case 'success':
                borderColor = '#2ecc71';
                icon = '✅';
                break;
            case 'error':
                borderColor = '#e74c3c';
                icon = '❌';
                break;
            case 'warning':
                borderColor = '#f39c12';
                icon = '⚠️';
                break;
            default:
                borderColor = '#5dade2';
                icon = 'ℹ️';
        }
        
        notification.innerHTML = `${icon} ${message}`;
        notification.style.borderLeftColor = borderColor;
        notification.classList.add('show');
        
        // Автоматическое скрытие через 3 секунды
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // Запуск инициализации
    init();
});