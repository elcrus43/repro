# 2026-12-02 - Запрос отзыва и кнопка мессенджера MAX в профиле клиента

## Задача
1. Добавить в профиль клиента кнопку «Запросить отзыв» с генерацией приветствия, выбором услуги или сделки и текстом со ссылками на площадки отзывов (Авито, Яндекс Карты, Google Карты, 2ГИС, ЦИАН, Домклик).
2. Добавить кнопку мессенджера MAX в карточку клиента.

## Что сделано
- [reviewRequestGenerator.js](file:///d:/CODING/realtor-match/src/utils/reviewRequestGenerator.js) и [reviewRequestGenerator.test.js](file:///d:/CODING/realtor-match/src/utils/reviewRequestGenerator.test.js): генерация сообщения с приветствием по имени или имени-отчеству, выбором услуги/сделки и списком площадок.
- [ReviewRequestModal.jsx](file:///d:/CODING/realtor-match/src/components/ReviewRequestModal.jsx): модальное окно для настройки, редактирования и отправки запроса отзыва (Копировать, WhatsApp, Telegram, MAX, SMS).
- [DetailsPage.jsx](file:///d:/CODING/realtor-match/src/pages/Clients/DetailsPage.jsx): кнопка мессенджера MAX рядом с WhatsApp/Telegram и кнопка «Запросить отзыв» в панели быстрых действий.
