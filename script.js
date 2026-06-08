//скролл между блоками
function scrollToBlock(blockId) {
    const element = document.getElementById(blockId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}
const reviewsJSON = `[
  {
    "name": "Алексей",
    "service": "Ремонт телефона",
    "text": "Отличный сервис! Заменили дисплей на Xiaomi за 40 минут. Всё работает идеально. Рекомендую!",
    "rating": 5,
    "date": "12 мая 2024"
  },
  {
    "name": "Мария",
    "service": "Замена АКБ",
    "text": "Быстро поменяли аккумулятор на iPhone, теперь заряд держит как новый. Спасибо мастеру!",
    "rating": 5,
    "date": "20 мая 2024"
  },
  {
    "name": "Иван",
    "service": "Чистка динамиков",
    "text": "Звук стал намного громче, процедура заняла всего 15 минут. Очень доволен.",
    "rating": 4,
    "date": "02 июня 2024"
  },
  {
    "name": "Елена",
    "service": "Замена кнопок",
    "text": "Кнопки громкости снова нажимаются мягко. Сделали аккуратно, цена порадовала.",
    "rating": 5,
    "date": "15 июня 2024"
  },
  {
    "name": "Дмитрий",
    "service": "Ремонт разъема",
    "text": "Телефон перестал заряжаться, починили разъем за час. Все супер!",
    "rating": 4,
    "date": "28 июня 2024"
  }
]`;
const reviews = JSON.parse(reviewsJSON);
let currentIdx = 0;
let isThrottled = false; // Защита от слишком быстрой прокрутки

function renderReview(index) {
    const nameEl = document.getElementById('js-user-name');
    const serviceEl = document.getElementById('js-user-service');
    const textEl = document.getElementById('js-review-text');
    const dateEl = document.getElementById('js-review-date');
    const starsEl = document.getElementById('js-review-stars');

    const data = reviews[index];

    if (nameEl) nameEl.textContent = data.name;
    if (serviceEl) serviceEl.textContent = data.service;
    if (textEl) textEl.textContent = data.text;
    if (dateEl) dateEl.textContent = data.date;
    if (starsEl) starsEl.textContent = '★'.repeat(data.rating) + '☆'.repeat(5 - data.rating);

    // Обновляем точки
    const dots = document.querySelectorAll('#js-slider-dots .dot');
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderReview(currentIdx);

    // Переключение по клику на точки
    const dots = document.querySelectorAll('#js-slider-dots .dot');
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentIdx = index;
            renderReview(currentIdx);
        });
    });

    // Логика переключения колесиком мыши (скроллом)
    const reviewCard = document.querySelector('.reviews-card');

    if (reviewCard) {
        reviewCard.addEventListener('wheel', (event) => {
            if (isThrottled) return;

            // Если крутим вниз и есть следующий отзыв
            if (event.deltaY > 0 && currentIdx < reviews.length - 1) {
                event.preventDefault(); // Останавливаем скролл всей страницы
                currentIdx++;
                renderReview(currentIdx);
                triggerThrottle();
            }
            // Если крутим вверх и есть предыдущий отзыв
            else if (event.deltaY < 0 && currentIdx > 0) {
                event.preventDefault(); // Останавливаем скролл всей страницы
                currentIdx--;
                renderReview(currentIdx);
                triggerThrottle();
            }
            // Если отзывов больше нет в этом направлении, event.preventDefault() не срабатывает,
            // и страница сайта прокручивается дальше вниз/вверх.
        }, { passive: false });
    }
    // Логика переключения свайпами на смартфонах
    if (reviewCard) {
        let touchStartX = 0;
        let touchStartY = 0;

        // Фиксируем координаты начала касания
        reviewCard.addEventListener('touchstart', (event) => {
            touchStartX = event.changedTouches[0].screenX;
            touchStartY = event.changedTouches[0].screenY;
        }, { passive: true });

        // Отслеживаем движение пальца для блокировки вертикального скролла страницы
        reviewCard.addEventListener('touchmove', (event) => {
            if (isThrottled) return;

            const currentX = event.changedTouches[0].screenX;
            const currentY = event.changedTouches[0].screenY;

            const diffX = Math.abs(currentX - touchStartX);
            const diffY = Math.abs(currentY - touchStartY);

            // Если движение больше горизонтальное, чем вертикальное — 
            // запрещаем скролл всей страницы, чтобы карточка не улетала
            if (diffX > diffY && diffX > 10) {
                event.preventDefault();
            }
        }, { passive: false });

        // Фиксируем координаты конца касания и определяем жест
        reviewCard.addEventListener('touchend', (event) => {
            if (isThrottled) return;

            const touchEndX = event.changedTouches[0].screenX;
            const touchEndY = event.changedTouches[0].screenY;

            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;

            // Минимальное расстояние в пикселях для срабатывания свайпа
            const swipeThreshold = 50;

            // Проверяем, что это был именно горизонтальный жест, а не случайный скролл вверх/вниз
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > swipeThreshold) {

                // Свайп влево -> следующий отзыв
                if (diffX < 0 && currentIdx < reviews.length - 1) {
                    currentIdx++;
                    renderReview(currentIdx);
                    triggerThrottle();
                }
                // Свайп вправо -> предыдущий отзыв
                else if (diffX > 0 && currentIdx > 0) {
                    currentIdx--;
                    renderReview(currentIdx);
                    triggerThrottle();
                }
            }
        }, { passive: true });
    }

});


// Задержка, чтобы отзывы не пролетали со скоростью света от одного рывка мыши
function triggerThrottle() {
    isThrottled = true;
    setTimeout(() => {
        isThrottled = false;
    }, 500); // 500 мс — задержка между переключениями
}