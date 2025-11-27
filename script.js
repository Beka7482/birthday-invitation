// Установка даты события (9 декабря текущего года)
function getEventDate() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const eventDate = new Date(currentYear, 11, 9); // Декабрь = 11 (0-indexed)
    
    // Если 9 декабря уже прошло в этом году, берем следующий год
    if (eventDate < now) {
        return new Date(currentYear + 1, 11, 9);
    }
    
    return eventDate;
}

function updateCountdown() {
    const eventDate = getEventDate();
    const now = new Date();
    const timeLeft = eventDate - now;

    if (timeLeft <= 0) {
        document.getElementById('days').textContent = '0';
        document.getElementById('hours').textContent = '0';
        document.getElementById('minutes').textContent = '0';
        return;
    }

    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));

    // Анимация при изменении значений
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');

    if (daysEl.textContent !== String(days)) {
        daysEl.textContent = days;
        animateNumber(daysEl);
    }
    
    if (hoursEl.textContent !== String(hours)) {
        hoursEl.textContent = hours;
        animateNumber(hoursEl);
    }
    
    if (minutesEl.textContent !== String(minutes)) {
        minutesEl.textContent = minutes;
        animateNumber(minutesEl);
    }
}

function animateNumber(element) {
    element.classList.add('updating');
    setTimeout(() => {
        element.classList.remove('updating');
    }, 500);
}

// Обновляем счетчик каждую секунду
updateCountdown();
setInterval(updateCountdown, 1000);

// Добавляем интерактивные анимации при загрузке
document.addEventListener('DOMContentLoaded', function() {
    // Анимация для деталей при клике
    const detailItems = document.querySelectorAll('.detail-item');
    detailItems.forEach(item => {
        item.addEventListener('click', function() {
            this.style.animation = 'none';
            setTimeout(() => {
                this.style.animation = 'bounce 0.6s ease';
            }, 10);
        });
    });

    // Анимация для элементов программы
    const programItems = document.querySelectorAll('.program-item');
    programItems.forEach((item, index) => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.05) rotate(2deg)';
        });
        item.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });

    // Периодическая анимация для фото
    setInterval(() => {
        const photoContainer = document.querySelector('.photo-container');
        if (photoContainer) {
            photoContainer.style.animation = 'none';
            setTimeout(() => {
                photoContainer.style.animation = 'float 3s ease-in-out infinite';
            }, 10);
        }
    }, 5000);

    // Анимация при скролле (если есть скролл)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
            }
        });
    }, observerOptions);

    // Наблюдаем за всеми анимированными элементами
    document.querySelectorAll('.detail-item, .program-item, .countdown-item').forEach(el => {
        observer.observe(el);
    });

    // Добавляем эффект "волны" при клике на кнопки
    const buttons = document.querySelectorAll('.contact-btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // Функциональность списка гостей
    const STORAGE_KEY = 'birthday_guests';
    
    // Загружаем список гостей из localStorage
    function loadGuests() {
        const guests = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        return guests;
    }
    
    // Сохраняем список гостей в localStorage
    function saveGuests(guests) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(guests));
    }
    
    // Отображаем список гостей
    function displayGuests() {
        const guests = loadGuests();
        const guestsList = document.getElementById('guestsList');
        const noGuests = document.getElementById('noGuests');
        
        if (guests.length === 0) {
            noGuests.style.display = 'block';
            guestsList.innerHTML = '<p class="no-guests" id="noGuests">Пока никто не добавился. Будьте первым! 🎉</p>';
        } else {
            noGuests.style.display = 'none';
            guestsList.innerHTML = guests.map((guest, index) => `
                <div class="guest-item" data-index="${index}">
                    <span class="guest-item-name">${escapeHtml(guest.name)}</span>
                    <button class="guest-item-remove" onclick="removeGuest(${index})" title="Удалить">×</button>
                </div>
            `).join('');
        }
    }
    
    // Добавляем нового гостя
    function addGuest(name) {
        const trimmedName = name.trim();
        if (!trimmedName) return false;
        
        const guests = loadGuests();
        
        // Проверяем, нет ли уже такого имени
        if (guests.some(g => g.name.toLowerCase() === trimmedName.toLowerCase())) {
            alert('Это имя уже есть в списке!');
            return false;
        }
        
        guests.push({
            name: trimmedName,
            date: new Date().toISOString()
        });
        
        saveGuests(guests);
        displayGuests();
        return true;
    }
    
    // Удаляем гостя
    window.removeGuest = function(index) {
        const guests = loadGuests();
        guests.splice(index, 1);
        saveGuests(guests);
        displayGuests();
    };
    
    // Экранирование HTML для безопасности
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Обработка формы
    const guestForm = document.getElementById('guestForm');
    const guestNameInput = document.getElementById('guestName');
    
    if (guestForm) {
        guestForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = guestNameInput.value;
            
            if (addGuest(name)) {
                guestNameInput.value = '';
                guestNameInput.focus();
                
                // Анимация успешного добавления
                const submitBtn = guestForm.querySelector('.guest-submit-btn');
                submitBtn.style.animation = 'bounce 0.6s ease';
                setTimeout(() => {
                    submitBtn.style.animation = '';
                }, 600);
            }
        });
    }
    
    // Загружаем список гостей при загрузке страницы
    displayGuests();

    // Инициализация Yandex карты
    if (typeof ymaps !== 'undefined') {
        ymaps.ready(function() {
            const map = new ymaps.Map('map', {
                center: [51.1694, 71.4491], // Координаты Астаны (БЦ Москва)
                zoom: 16,
                controls: ['zoomControl', 'typeSelector', 'fullscreenControl']
            });

            // Добавляем метку
            const placemark = new ymaps.Placemark([51.1694, 71.4491], {
                balloonContent: 'БЦ Москва, 24 этаж<br>Заведение TAU',
                iconCaption: 'День Рождения Birganym'
            }, {
                preset: 'islands#redDotIcon'
            });

            map.geoObjects.add(placemark);
            placemark.balloon.open();
        });
    } else {
        // Если Yandex Maps не загрузился, показываем статическую карту или альтернативу
        const mapContainer = document.getElementById('map');
        if (mapContainer) {
            mapContainer.innerHTML = `
                <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #f0f0f0; color: #666;">
                    <div style="text-align: center; padding: 20px;">
                        <p style="margin-bottom: 10px;">📍 БЦ Москва, 24 этаж</p>
                        <p style="font-size: 12px;">Заведение TAU</p>
                        <a href="https://yandex.ru/maps/?text=БЦ+Москва+Астана" target="_blank" style="display: inline-block; margin-top: 15px; padding: 8px 16px; background: #1a1a1a; color: white; text-decoration: none; border-radius: 4px; font-size: 12px;">
                            Открыть в Яндекс.Картах
                        </a>
                    </div>
                </div>
            `;
        }
    }

    // Функция добавления в календарь
    function addToCalendar() {
        const eventDate = getEventDate();
        const year = eventDate.getFullYear();
        const month = String(eventDate.getMonth() + 1).padStart(2, '0');
        const day = String(eventDate.getDate()).padStart(2, '0');
        
        // Форматируем дату для разных календарей
        const startDate = `${year}${month}${day}T200000`; // 20:00
        const endDate = `${year}${month}${day}T230000`; // 23:00 (предполагаем 3 часа)
        
        // Google Calendar
        const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=День+Рождения+Birganym&dates=${startDate}/${endDate}&details=Приглашение+на+день+рождения+Birganym%0A%0AДата:+9+декабря%0AВремя:+20:00%0AМесто:+БЦ+Москва,+24+этаж,+Заведение+TAU,+г.+Астана&location=БЦ+Москва,+24+этаж,+Заведение+TAU,+Астана`;
        
        // Создаем .ics файл для других календарей
        const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Birthday Invitation//EN',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            `DTSTART:${startDate}`,
            `DTEND:${endDate}`,
            `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
            'SUMMARY:День Рождения Birganym',
            `DESCRIPTION:Приглашение на день рождения Birganym\\n\\nДата: 9 декабря\\nВремя: 20:00\\nМесто: БЦ Москва, 24 этаж, Заведение TAU, г. Астана`,
            `LOCATION:БЦ Москва, 24 этаж, Заведение TAU, Астана`,
            'STATUS:CONFIRMED',
            'SEQUENCE:0',
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');

        // Показываем меню выбора календаря
        const userAgent = navigator.userAgent.toLowerCase();
        const isIOS = /iphone|ipad|ipod/.test(userAgent);
        const isAndroid = /android/.test(userAgent);
        
        if (isIOS || isAndroid) {
            // Для мобильных устройств создаем .ics файл
            downloadICS(icsContent);
        } else {
            // Для десктопа предлагаем выбор
            const choice = confirm('Выберите календарь:\n\nOK - Google Calendar\nОтмена - Скачать .ics файл');
            if (choice) {
                window.open(googleCalendarUrl, '_blank');
            } else {
                downloadICS(icsContent);
            }
        }
    }

    // Функция скачивания .ics файла
    function downloadICS(content) {
        const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'День_Рождения_Birganym.ics';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // Обработчик кнопки календаря
    const calendarBtn = document.getElementById('addToCalendar');
    if (calendarBtn) {
        calendarBtn.addEventListener('click', addToCalendar);
    }

    // Функциональность копирования ссылки
    const invitationLinkInput = document.getElementById('invitationLink');
    const copyLinkBtn = document.getElementById('copyLinkBtn');
    const copySuccess = document.getElementById('copySuccess');

    // Устанавливаем текущий URL в поле ввода
    if (invitationLinkInput) {
        invitationLinkInput.value = window.location.href;
    }

    // Обработчик кнопки копирования
    if (copyLinkBtn) {
        copyLinkBtn.addEventListener('click', function() {
            const url = window.location.href;
            
            // Используем современный API для копирования
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(url).then(function() {
                    showCopySuccess();
                }).catch(function() {
                    fallbackCopyText(url);
                });
            } else {
                fallbackCopyText(url);
            }
        });
    }

    function showCopySuccess() {
        if (copySuccess) {
            copySuccess.style.display = 'block';
            setTimeout(function() {
                copySuccess.style.display = 'none';
            }, 3000);
        }
    }

    function fallbackCopyText(text) {
        if (invitationLinkInput) {
            invitationLinkInput.select();
            invitationLinkInput.setSelectionRange(0, 99999); // Для мобильных устройств
            try {
                document.execCommand('copy');
                showCopySuccess();
            } catch (err) {
                alert('Не удалось скопировать. Скопируйте ссылку вручную:\n' + text);
            }
        }
    }
});
