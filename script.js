document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const calendarEl = document.getElementById('calendar');
    const currentMonthEl = document.getElementById('current-month');
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');
    const selectedDateDisplay = document.getElementById('selected-date-display');
    const dayTrackDisplay = document.getElementById('day-track-display');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const searchResults = document.getElementById('search-results');
    const recentTracksList = document.getElementById('recent-tracks-list');
    const notification = document.getElementById('notification');
    const previewModal = document.getElementById('preview-modal');
    const closeModal = document.querySelector('.close-modal');
    const confirmSaveBtn = document.getElementById('confirm-save');
    const previewContent = document.getElementById('preview-content');
    const spotifySearchBtn = document.getElementById('spotify-search');
    const youtubeSearchBtn = document.getElementById('youtube-search');
    const manualEntryBtn = document.getElementById('manual-entry');
    const manualForm = document.getElementById('manual-form');
    const saveManualBtn = document.getElementById('save-manual-btn');
    
    // Текущие переменные
    let currentDate = new Date();
    let selectedDate = null;
    let currentTrack = null;
    let currentSearchPlatform = 'spotify';
    
    // Инициализация
    initApp();
    
    function initApp() {
        // Установка текущего месяца
        updateCalendar();
        
        // Выбор сегодняшней даты
        selectDate(new Date());
        
        // Загрузка сохранённых данных
        loadRecentTracks();
        
        // Добавление обработчиков событий
        prevMonthBtn.addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() - 1);
            updateCalendar();
        });
        
        nextMonthBtn.addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() + 1);
            updateCalendar();
        });
        
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
        
        closeModal.addEventListener('click', () => {
            previewModal.style.display = 'none';
        });
        
        confirmSaveBtn.addEventListener('click', saveTrackForSelectedDate);
        
        spotifySearchBtn.addEventListener('click', () => setSearchPlatform('spotify'));
        youtubeSearchBtn.addEventListener('click', () => setSearchPlatform('youtube'));
        manualEntryBtn.addEventListener('click', () => setSearchPlatform('manual'));
        
        saveManualBtn.addEventListener('click', saveManualTrack);
        
        // Закрытие модального окна при клике вне его
        window.addEventListener('click', (e) => {
            if (e.target === previewModal) {
                previewModal.style.display = 'none';
            }
        });
    }
    
    function updateCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        // Обновление заголовка месяца
        const monthNames = [
            'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
            'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
        ];
        currentMonthEl.textContent = `${monthNames[month]} ${year}`;
        
        // Очистка календаря
        calendarEl.innerHTML = '';
        
        // Добавление дней недели
        const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        dayNames.forEach(day => {
            const dayEl = document.createElement('div');
            dayEl.className = 'day-name';
            dayEl.textContent = day;
            calendarEl.appendChild(dayEl);
        });
        
        // Первый день месяца
        const firstDay = new Date(year, month, 1);
        // Последний день месяца
        const lastDay = new Date(year, month + 1, 0);
        // День недели первого дня месяца (0 - воскресенье, 1 - понедельник и т.д.)
        let firstDayWeekday = firstDay.getDay();
        // Преобразование воскресенья (0) в 7
        if (firstDayWeekday === 0) firstDayWeekday = 7;
        
        // Пустые ячейки перед первым днем месяца
        for (let i = 1; i < firstDayWeekday; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day empty';
            calendarEl.appendChild(emptyDay);
        }
        
        // Ячейки с днями месяца
        const today = new Date();
        const todayString = formatDate(today);
        
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const dayDate = new Date(year, month, day);
            const dayString = formatDate(dayDate);
            
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day';
            dayEl.textContent = day;
            dayEl.dataset.date = dayString;
            
            // Проверка, сегодня ли это
            if (dayString === todayString) {
                dayEl.classList.add('today');
            }
            
            // Проверка, есть ли сохранённый трек для этого дня
            const savedTrack = getSavedTrack(dayString);
            if (savedTrack) {
                dayEl.classList.add('has-track');
                dayEl.title = `${savedTrack.name} - ${savedTrack.artist}`;
            }
            
            // Проверка, выбран ли этот день
            if (selectedDate && formatDate(selectedDate) === dayString) {
                dayEl.classList.add('selected');
            }
            
            // Обработчик клика
            dayEl.addEventListener('click', () => {
                selectDate(dayDate);
                updateCalendar();
            });
            
            calendarEl.appendChild(dayEl);
        }
    }
    
    function selectDate(date) {
        selectedDate = date;
        const dateString = formatDate(date);
        
        // Обновление отображения выбранной даты
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        selectedDateDisplay.textContent = date.toLocaleDateString('ru-RU', options);
        
        // Загрузка трека для выбранной даты
        loadTrackForDate(dateString);
    }
    
    function loadTrackForDate(dateString) {
        const track = getSavedTrack(dateString);
        
        if (track) {
            dayTrackDisplay.innerHTML = `
                <div class="track-display-item">
                    ${track.image ? `<img src="${track.image}" alt="Обложка" class="track-image">` : ''}
                    <div class="track-info">
                        <h4>${track.name}</h4>
                        <p>${track.artist}</p>
                        ${track.album ? `<p>Альбом: ${track.album}</p>` : ''}
                        <p><small>Добавлено: ${new Date(track.addedAt).toLocaleDateString('ru-RU')}</small></p>
                    </div>
                </div>
            `;
        } else {
            dayTrackDisplay.innerHTML = '<p>Для этого дня песня ещё не выбрана</p>';
        }
    }
    
    function performSearch() {
        const query = searchInput.value.trim();
        
        if (!query) {
            showNotification('Введите поисковый запрос', 'warning');
            return;
        }
        
        if (currentSearchPlatform === 'manual') {
            return;
        }
        
        // Показ загрузки
        searchResults.innerHTML = '<p class="placeholder-text">Идёт поиск...</p>';
        
        // В реальном приложении здесь был бы запрос к API Spotify/YouTube
        // Для демонстрации используем mock-данные
        setTimeout(() => {
            showMockSearchResults(query);
        }, 500);
    }
    
    function showMockSearchResults(query) {
        // Mock-данные для демонстрации
        const mockTracks = [
            {
                id: 1,
                name: 'Bohemian Rhapsody',
                artist: 'Queen',
                album: 'A Night at the Opera',
                image: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9f/Bohemian_Rhapsody.png/220px-Bohemian_Rhapsody.png',
                previewUrl: null,
                platform: currentSearchPlatform
            },
            {
                id: 2,
                name: 'Stairway to Heaven',
                artist: 'Led Zeppelin',
                album: 'Led Zeppelin IV',
                image: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/26/Led_Zeppelin_-_Led_Zeppelin_IV.jpg/220px-Led_Zeppelin_-_Led_Zeppelin_IV.jpg',
                previewUrl: null,
                platform: currentSearchPlatform
            },
            {
                id: 3,
                name: 'Smells Like Teen Spirit',
                artist: 'Nirvana',
                album: 'Nevermind',
                image: 'https://upload.wikimedia.org/wikipedia/en/thumb/b/b7/NirvanaNevermindalbumcover.jpg/220px-NirvanaNevermindalbumcover.jpg',
                previewUrl: null,
                platform: currentSearchPlatform
            },
            {
                id: 4,
                name: 'Billie Jean',
                artist: 'Michael Jackson',
                album: 'Thriller',
                image: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/55/Michael_Jackson_-_Thriller.png/220px-Michael_Jackson_-_Thriller.png',
                previewUrl: null,
                platform: currentSearchPlatform
            },
            {
                id: 5,
                name: 'Like a Rolling Stone',
                artist: 'Bob Dylan',
                album: 'Highway 61 Revisited',
                image: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/95/Bob_Dylan_-_Highway_61_Revisited.jpg/220px-Bob_Dylan_-_Highway_61_Revisited.jpg',
                previewUrl: null,
                platform: currentSearchPlatform
            }
        ];
        
        if (searchResults) {
            searchResults.innerHTML = '';
            
            mockTracks.forEach(track => {
                const trackEl = document.createElement('div');
                trackEl.className = 'track-item';
                trackEl.innerHTML = `
                    ${track.image ? `<img src="${track.image}" alt="Обложка" class="track-item-image">` : ''}
                    <div class="track-item-info">
                        <h4>${track.name}</h4>
                        <p>${track.artist} • ${track.album}</p>
                        <small>Источник: ${track.platform === 'spotify' ? 'Spotify' : 'YouTube'}</small>
                    </div>
                    <button class="select-track-btn" data-track='${JSON.stringify(track)}'>
                        Выбрать
                    </button>
                `;
                
                trackEl.querySelector('.select-track-btn').addEventListener('click', (e) => {
                    e.stopPropagation();
                    const trackData = JSON.parse(e.target.dataset.track);
                    selectTrack(trackData);
                });
                
                searchResults.appendChild(trackEl);
            });
        }
    }
    
    function selectTrack(track) {
        currentTrack = track;
        
        // Показ предпросмотра в модальном окне
        previewContent.innerHTML = `
            <h3>Выбранная песня</h3>
            <div class="track-display-item" style="margin: 20px 0;">
                ${track.image ? `<img src="${track.image}" alt="Обложка" class="track-image" style="width: 100px; height: 100px;">` : ''}
                <div class="track-info">
                    <h4>${track.name}</h4>
                    <p>Исполнитель: ${track.artist}</p>
                    ${track.album ? `<p>Альбом: ${track.album}</p>` : ''}
                    <p>Источник: ${track.platform === 'spotify' ? 'Spotify' : 'YouTube'}</p>
                </div>
            </div>
            <p>Сохранить эту песню для выбранной даты?</p>
        `;
        
        previewModal.style.display = 'flex';
    }
    
    function saveTrackForSelectedDate() {
        if (!selectedDate || !currentTrack) {
            showNotification('Выберите дату и песню', 'warning');
            return;
        }
        
        const dateString = formatDate(selectedDate);
        const trackToSave = {
            ...currentTrack,
            addedAt: new Date().toISOString()
        };
        
        // Сохранение в localStorage
        saveTrack(dateString, trackToSave);
        
        // Обновление интерфейса
        loadTrackForDate(dateString);
        updateCalendar();
        loadRecentTracks();
        
        // Закрытие модального окна
        previewModal.style.display = 'none';
        
        // Показать уведомление
        showNotification(`Песня "${currentTrack.name}" сохранена для ${dateString}`, 'success');
        
        // Очистка текущего трека
        currentTrack = null;
    }
    
    function saveManualTrack() {
        const trackName = document.getElementById('track-name').value.trim();
        const artistName = document.getElementById('artist-name').value.trim();
        const albumName = document.getElementById('album-name').value.trim();
        const trackImage = document.getElementById('track-image').value.trim();
        
        if (!trackName || !artistName) {
            showNotification('Заполните обязательные поля: название песни и исполнитель', 'warning');
            return;
        }
        
        if (!selectedDate) {
            showNotification('Сначала выберите дату в календаре', 'warning');
            return;
        }
        
        const manualTrack = {
            id: Date.now(),
            name: trackName,
            artist: artistName,
            album: albumName || null,
            image: trackImage || null,
            platform: 'manual',
            addedAt: new Date().toISOString()
        };
        
        const dateString = formatDate(selectedDate);
        saveTrack(dateString, manualTrack);
        
        // Обновление интерфейса
        loadTrackForDate(dateString);
        updateCalendar();
        loadRecentTracks();
        
        // Очистка формы
        document.getElementById('track-name').value = '';
        document.getElementById('artist-name').value = '';
        document.getElementById('album-name').value = '';
        document.getElementById('track-image').value = '';
        
        // Показать уведомление
        showNotification(`Песня "${trackName}" сохранена для ${dateString}`, 'success');
    }
    
    function setSearchPlatform(platform) {
        currentSearchPlatform = platform;
        
        // Обновление активной кнопки
        [spotifySearchBtn, youtubeSearchBtn, manualEntryBtn].forEach(btn => {
            btn.classList.remove('active');
        });
        
        if (platform === 'spotify') {
            spotifySearchBtn.classList.add('active');
            manualForm.style.display = 'none';
            searchResults.style.display = 'block';
        } else if (platform === 'youtube') {
            youtubeSearchBtn.classList.add('active');
            manualForm.style.display = 'none';
            searchResults.style.display = 'block';
        } else if (platform === 'manual') {
            manualEntryBtn.classList.add('active');
            manualForm.style.display = 'block';
            searchResults.style.display = 'none';
        }
    }
    
    // Работа с localStorage
    function saveTrack(date, track) {
        let tracks = JSON.parse(localStorage.getItem('dayTracks')) || {};
        tracks[date] = track;
        localStorage.setItem('dayTracks', JSON.stringify(tracks));
    }
    
    function getSavedTrack(date) {
        const tracks = JSON.parse(localStorage.getItem('dayTracks')) || {};
        return tracks[date] || null;
    }
    
    function getAllTracks() {
        return JSON.parse(localStorage.getItem('dayTracks')) || {};
    }
    
    function loadRecentTracks() {
        const tracks = getAllTracks();
        const sortedDates = Object.keys(tracks).sort((a, b) => new Date(b) - new Date(a));
        
        recentTracksList.innerHTML = '';
        
        // Показать последние 6 треков
        sortedDates.slice(0, 6).forEach(date => {
            const track = tracks[date];
            const trackEl = document.createElement('div');
            trackEl.className = 'recent-track-item';
            trackEl.innerHTML = `
                ${track.image ? `<img src="${track.image}" alt="Обложка" style="width: 50px; height: 50px; border-radius: 5px;">` : ''}
                <div>
                    <div class="recent-track-date">${formatDisplayDate(date)}</div>
                    <div><strong>${track.name}</strong></div>
                    <div>${track.artist}</div>
                </div>
            `;
            
            trackEl.addEventListener('click', () => {
                const dateObj = parseDate(date);
                selectDate(dateObj);
                updateCalendar();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            
            recentTracksList.appendChild(trackEl);
        });
    }
    
    // Вспомогательные функции
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    function formatDisplayDate(dateString) {
        const [year, month, day] = dateString.split('-');
        return `${day}.${month}.${year}`;
    }
    
    function parseDate(dateString) {
        const [year, month, day] = dateString.split('-').map(Number);
        return new Date(year, month - 1, day);
    }
    
    function showNotification(message, type = 'info') {
        notification.textContent = message;
        notification.className = 'notification show';
        
        // Цвет в зависимости от типа
        if (type === 'success') {
            notification.style.background = '#4CAF50';
        } else if (type === 'warning') {
            notification.style.background = '#ff9800';
        } else if (type === 'error') {
            notification.style.background = '#f44336';
        } else {
            notification.style.background = '#4361ee';
        }
        
        // Автоматическое скрытие
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // Инициализация с моковыми данными для демонстрации
    function initializeDemoData() {
        // Проверяем, есть ли уже данные
        if (!localStorage.getItem('dayTracks')) {
            const demoData = {
                [formatDate(new Date())]: {
                    id: 1,
                    name: 'Bohemian Rhapsody',
                    artist: 'Queen',
                    album: 'A Night at the Opera',
                    image: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9f/Bohemian_Rhapsody.png/220px-Bohemian_Rhapsody.png',
                    platform: 'spotify',
                    addedAt: new Date().toISOString()
                },
                [formatDate(new Date(Date.now() - 86400000))]: {
                    id: 2,
                    name: 'Yesterday',
                    artist: 'The Beatles',
                    album: 'Help!',
                    image: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/da/The_Beatles_-_Help%21.jpg/220px-The_Beatles_-_Help%21.jpg',
                    platform: 'youtube',
                    addedAt: new Date(Date.now() - 86400000).toISOString()
                }
            };
            localStorage.setItem('dayTracks', JSON.stringify(demoData));
        }
    }
    
    // Инициализация демо-данных
    initializeDemoData();
});