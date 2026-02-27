// ==============================================
// ЧАСТЬ 1: НАХОДИМ ВСЕ ЭЛЕМЕНТЫ НА СТРАНИЦЕ
// ==============================================
// getElementById - ищет элемент по его ID
const userNameInput = document.getElementById('user-name');     // поле ввода имени
const addUserBtn = document.getElementById('add-user');         // кнопка "Добавить"
const userList = document.getElementById('user-list');          // список <ul>
const filterAllBtn = document.getElementById('filter-all');     // кнопка "Все пользователи"
const filterSelectedBtn = document.getElementById('filter-selected'); // кнопка "Выделенные"

// ==============================================
// ЧАСТЬ 2: ВСПОМОГАТЕЛЬНЫЕ ПЕРЕМЕННЫЕ
// ==============================================
let emptyHint = null;      // сюда будем сохранять подсказку "Список пуст"
let idCounter = 0;          // счетчик для уникальных номеров

// ==============================================
// ЧАСТЬ 3: ФУНКЦИЯ ДЛЯ ГЕНЕРАЦИИ УНИКАЛЬНОГО ID
// ==============================================
// Нужна, чтобы у каждого пользователя был свой номер
function generateId() {
    // Date.now() - текущее время в миллисекундах (например, 1612345678901)
    // idCounter++ - увеличиваем счетчик на 1
    // Складываем - получаем уникальное число (например, 1612345678902)
    return Date.now() + idCounter++;
}

// ==============================================
// ЧАСТЬ 4: ФУНКЦИЯ ДЛЯ ПОДСКАЗКИ "СПИСОК ПУСТ"
// ==============================================
// Эта функция проверяет, есть ли в списке элементы
// Если нет - показывает подсказку
// Если есть - прячет подсказку
function updateEmptyHint() {
    // userList.children - все элементы внутри списка
    // .length - сколько их (0, 1, 2, ...)
    const hasChildren = userList.children.length > 0;
    
    if (!hasChildren) {  // если детей НЕТ (список пуст)
        // если подсказки еще нет
        if (!emptyHint) {
            // создаем новый элемент <p> (параграф)
            emptyHint = document.createElement('p');
            // даем ему класс empty-hint (для стилей)
            emptyHint.className = 'empty-hint';
            // пишем текст подсказки
            emptyHint.textContent = '😕 Список пуст. Добавьте первого пользователя!';
            // вставляем ПОСЛЕ списка (afterend - после элемента)
            userList.insertAdjacentElement('afterend', emptyHint);
            console.log('Показали подсказку "Список пуст"');
        }
    } else {  // если дети ЕСТЬ (список не пуст)
        // если подсказка существует
        if (emptyHint) {
            // удаляем ее
            emptyHint.remove();
            // говорим, что подсказки больше нет
            emptyHint = null;
            console.log('Убрали подсказку');
        }
    }
}

// ==============================================
// ЧАСТЬ 5: ФУНКЦИЯ ДЛЯ ВЫДЕЛЕНИЯ ПОЛЬЗОВАТЕЛЯ
// ==============================================
// toggle - переключатель (вкл/выкл)
function toggleSelect(id) {
    // Ищем элемент с таким data-id
    // `.user-item[data-id="${id}"]` - ищем по селектору
    const li = document.querySelector(`.user-item[data-id="${id}"]`);
    if (li) {
        // classList.toggle - если класса нет - добавит, если есть - уберет
        li.classList.toggle('selected');
        console.log('Переключили выделение для пользователя с id:', id);
    }
}

// ==============================================
// ЧАСТЬ 6: ФУНКЦИЯ ДЛЯ УДАЛЕНИЯ ПОЛЬЗОВАТЕЛЯ
// ==============================================
function removeUser(id) {
    // Ищем элемент по data-id
    const li = document.querySelector(`.user-item[data-id="${id}"]`);
    if (li) {
        // remove() - удаляет элемент из DOM (со страницы)
        li.remove();
        console.log('Удалили пользователя с id:', id);
        // обновляем подсказку (может быть, это был последний пользователь)
        updateEmptyHint();
    }
}

// ==============================================
// ЧАСТЬ 7: ФУНКЦИЯ ДЛЯ ИЗМЕНЕНИЯ ИМЕНИ
// ==============================================
function editUser(id, newName) {
    // trim() - обрезает пробелы в начале и конце
    const trimmed = newName.trim();
    // если после обрезания ничего не осталось - выходим
    if (!trimmed) {
        console.log('Имя пустое, не меняем');
        return;
    }
    
    // ищем элемент
    const li = document.querySelector(`.user-item[data-id="${id}"]`);
    if (li) {
        // внутри элемента ищем span с классом user-name
        const nameSpan = li.querySelector('.user-name');
        if (nameSpan) {
            // меняем текст
            nameSpan.textContent = trimmed;
            console.log('Изменили имя пользователю', id, 'на', trimmed);
        }
    }
}

// ==============================================
// ЧАСТЬ 8: ВКЛЮЧЕНИЕ РЕЖИМА РЕДАКТИРОВАНИЯ
// ==============================================
// Это самая сложная часть - здесь мы делаем имя редактируемым
function enableEdit(li) {
    // ищем span с именем
    const nameSpan = li.querySelector('.user-name');
    // если span не найден или уже редактируется - выходим
    if (!nameSpan || nameSpan.isContentEditable) return;
    
    // запоминаем старое имя (на случай отмены)
    const oldName = nameSpan.textContent;
    console.log('Начинаем редактирование, старое имя:', oldName);
    
    // contentEditable = 'true' - делает элемент редактируемым
    nameSpan.contentEditable = 'true';
    // ставим фокус (курсор) на него
    nameSpan.focus();
    
    // выделяем весь текст (чтобы сразу печатать новое имя)
    // execCommand - старая команда, но работает
    document.execCommand('selectAll', false, null);
    
    // ===== ФУНКЦИЯ ДЛЯ ОБРАБОТКИ НАЖАТИЙ КЛАВИШ =====
    const onKeyDown = (e) => {
        if (e.key === 'Enter') {      // нажали Enter
            e.preventDefault();        // не даем вставить новую строку
            console.log('Нажали Enter - сохраняем');
            finishEdit(true);          // сохраняем изменения
        } else if (e.key === 'Escape') { // нажали Escape
            e.preventDefault();
            console.log('Нажали Escape - отменяем');
            finishEdit(false);         // отменяем изменения
        }
    };
    
    // ===== ФУНКЦИЯ ПРИ ПОТЕРЕ ФОКУСА =====
    // (когда кликнули в другое место)
    const onBlur = () => {
        console.log('Потеря фокуса - сохраняем');
        finishEdit(true);              // сохраняем изменения
    };
    
    // ===== ФУНКЦИЯ ЗАВЕРШЕНИЯ РЕДАКТИРОВАНИЯ =====
    const finishEdit = (save) => {
        // убираем обработчики (чтобы не висели в памяти)
        nameSpan.removeEventListener('keydown', onKeyDown);
        nameSpan.removeEventListener('blur', onBlur);
        
        // новое имя (обрезаем пробелы)
        const newName = nameSpan.textContent.trim();
        
        if (save && newName && newName !== oldName) {
            // если нужно сохранить, имя не пустое и имя изменилось
            editUser(li.dataset.id, newName);
        } else if (!save || !newName) {
            // если отмена или пустое имя - возвращаем старое
            nameSpan.textContent = oldName;
            console.log('Возвращаем старое имя:', oldName);
        }
        
        // выключаем режим редактирования
        nameSpan.contentEditable = 'false';
    };
    
    // вешаем обработчики событий
    nameSpan.addEventListener('keydown', onKeyDown);
    nameSpan.addEventListener('blur', onBlur);
}

// ==============================================
// ЧАСТЬ 9: ФИЛЬТРАЦИЯ СПИСКА
// ==============================================
function filterUsers(mode) {
    console.log('Фильтруем список, режим:', mode);
    
    // querySelectorAll - находим ВСЕ элементы с классом user-item
    const items = userList.querySelectorAll('.user-item');
    
    // перебираем каждый (forEach - для каждого)
    items.forEach((li) => {
        if (mode === 'all') {
            // показываем все (убираем display: none)
            li.style.display = '';
        } else if (mode === 'selected') {
            // если есть класс selected - показываем, иначе прячем
            // тернарный оператор: условие ? если_да : если_нет
            li.style.display = li.classList.contains('selected') ? '' : 'none';
        }
    });
}

// ==============================================
// ЧАСТЬ 10: ГЛАВНАЯ ФУНКЦИЯ - ДОБАВЛЕНИЕ ПОЛЬЗОВАТЕЛЯ
// ==============================================
function addUser(name) {
    console.log('Пытаемся добавить пользователя с именем:', name);
    
    // обрезаем пробелы
    const trimmedName = name.trim();
    // если после обрезания ничего нет - выходим
    if (!trimmedName) {
        console.log('Имя пустое - не добавляем');
        return;
    }
    
    // генерируем уникальный ID
    const id = generateId();
    console.log('Создаем пользователя с id:', id);
    
    // ===== СОЗДАЕМ ЭЛЕМЕНТЫ (как конструктор) =====
    // 1. СОЗДАЕМ <li> - главный контейнер
    const li = document.createElement('li');
    li.className = 'user-item';           // даем класс
    li.dataset.id = id;                    // записываем ID в data-id
    
    // 2. СОЗДАЕМ ЛЕВУЮ ЧАСТЬ С ИМЕНЕМ
    const leftDiv = document.createElement('div');
    leftDiv.className = 'user-left';
    
    const nameSpan = document.createElement('span');
    nameSpan.className = 'user-name';
    nameSpan.textContent = trimmedName;
    
    leftDiv.appendChild(nameSpan);          // кладем span в div
    
    // 3. СОЗДАЕМ ПРАВУЮ ЧАСТЬ С КНОПКАМИ
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'user-actions';
    
    // кнопка "Редактировать"
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-edit';
    editBtn.textContent = '✏️ Редактировать';  // добавил иконку для красоты
    
    // кнопка "Удалить"
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = '🗑️ Удалить';      // добавил иконку
    
    // кладем кнопки в div
    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);
    
    // 4. СОБИРАЕМ ВСЁ ВМЕСТЕ
    li.appendChild(leftDiv);    // кладем левую часть
    li.appendChild(actionsDiv); // кладем правую часть
    
    // 5. ДОБАВЛЯЕМ В СПИСОК НА СТРАНИЦЕ
    userList.appendChild(li);
    console.log('Пользователь добавлен в список');
    
    // ===== ВЕШАЕМ ОБРАБОТЧИКИ СОБЫТИЙ =====
    
    // КЛИК ПО САМОМУ ЭЛЕМЕНТУ (выделение)
    li.addEventListener('click', (e) => {
        // closest('button') - ищет ближайшую кнопку
        // если кликнули по кнопке - игнорируем
        if (e.target.closest('button')) {
            console.log('Клик по кнопке - выделение не сработало');
            return;
        }
        console.log('Клик по элементу - выделяем');
        toggleSelect(id);
    });
    
    // КЛИК ПО КНОПКЕ "УДАЛИТЬ"
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // не даем событию дойти до li
        console.log('Нажали кнопку Удалить');
        removeUser(id);
    });
    
    // КЛИК ПО КНОПКЕ "РЕДАКТИРОВАТЬ"
    editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        console.log('Нажали кнопку Редактировать');
        enableEdit(li);
    });
    
    // обновляем подсказку (прячем её, т.к. появился пользователь)
    updateEmptyHint();
}

// ==============================================
// ЧАСТЬ 11: ОБРАБОТЧИКИ ДЛЯ КНОПОК УПРАВЛЕНИЯ
// ==============================================

// КНОПКА "ДОБАВИТЬ"
addUserBtn.addEventListener('click', () => {
    console.log('Нажали кнопку Добавить');
    const name = userNameInput.value;  // берем текст из поля
    if (name.trim()) {                  // если там что-то есть
        addUser(name);                   // добавляем пользователя
        userNameInput.value = '';        // очищаем поле
        userNameInput.focus();            // ставим фокус обратно в поле
    } else {
        console.log('Поле ввода пустое');
        alert('Введите имя пользователя!'); // подсказка
    }
});

// ПОЛЕ ВВОДА - НАЖАТИЕ ENTER
userNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {            // если нажали Enter
        e.preventDefault();               // не даем форме отправиться
        console.log('Нажали Enter в поле ввода');
        const name = userNameInput.value;
        if (name.trim()) {
            addUser(name);
            userNameInput.value = '';
            userNameInput.focus();
        }
    }
});

// КНОПКА "ВСЕ ПОЛЬЗОВАТЕЛИ"
filterAllBtn.addEventListener('click', () => {
    console.log('Нажали кнопку "Все пользователи"');
    filterUsers('all');
});

// КНОПКА "ВЫДЕЛЕННЫЕ"
filterSelectedBtn.addEventListener('click', () => {
    console.log('Нажали кнопку "Выделенные"');
    filterUsers('selected');
});

// ==============================================
// ЧАСТЬ 12: ЗАПУСК ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
// ==============================================
console.log('Страница загружена!');
updateEmptyHint(); // показываем подсказку при пустом списке