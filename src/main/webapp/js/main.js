const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const PADDING = 20;
const R_VALUES = [1, 1.5, 2, 2.5, 3];
const R_MAX = Math.max(...R_VALUES);

// цвета для областей
const R_COLORS = [
    { value: 1, color: 'rgba(52, 152, 219, 0.45)' },
    { value: 1.5, color: 'rgba(46, 204, 113, 0.45)' },
    { value: 2, color: 'rgba(241, 196, 15, 0.45)' },
    { value: 2.5, color: 'rgba(231, 76, 60, 0.45)' },
    { value: 3, color: 'rgba(155, 89, 182, 0.45)' }
];

//чёткость
const dpr = window.devicePixelRatio || 1;
const cssW = canvas.clientWidth;
const cssH = canvas.clientHeight;
canvas.width = Math.round(cssW * dpr);
canvas.height = Math.round(cssH * dpr);
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

// параметры графика
let W, H, ox, oy, unit;
let toPx = (x, y) => [0, 0];
let fromPx = (px, py) => [0, 0]; // Обратная функция для canvas click

function recalcScale() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    ox = W / 2;
    oy = H / 2;
    const available = Math.min(W, H) - PADDING * 2;
    unit = available > 0 ? available / (2 * (R_MAX + 1)) : 0;
    toPx = (x, y) => [ox + x * unit, oy - y * unit];
    fromPx = (px, py) => [(px - ox) / unit, (oy - py) / unit];
}

// элементы формы
const form = document.getElementById('form');
const formError = document.getElementById('formError');
const yInput = document.getElementById('y');
const selectedXInput = document.getElementById('selectedX');
const rSelect = document.getElementById('selectedR');
const xButtons = document.querySelectorAll('.x-btn');

// X - обработка кнопок
let selectedX = null;

xButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        // снять выделение со всех
        xButtons.forEach(b => b.classList.remove('selected'));
        // выделить текущую
        btn.classList.add('selected');
        // сохранить значение
        selectedX = btn.dataset.value;
        selectedXInput.value = selectedX;
        // очистить ошибку
        if (formError.dataset.source === 'x') {
            formError.textContent = '';
            delete formError.dataset.source;
        }
    });
});

// R - обработка select
rSelect.addEventListener('change', () => {
    const r = parseFloat(rSelect.value);
    if (r > 0) {
        drawScene([r]);
        renderHistoryPoints();
    } else {
        drawScene([]);
    }
});

// Y валидация
function checkY() {
    const raw = yInput.value.trim();
    if (!raw) {
        yInput.setCustomValidity("Введите значение Y.");
        return false;
    }
    const normalized = raw.replace(",", ".");
    const n = Number(normalized);
    if (!Number.isFinite(n)) {
        yInput.setCustomValidity("Y должен быть числом.");
        return false;
    }
    // диапазон [-3, 5]
    if (n < -3 || n > 5) {
        yInput.setCustomValidity("Y должен быть в диапазоне [-3; 5].");
        return false;
    }
    yInput.setCustomValidity("");
    return true;
}

yInput.addEventListener("blur", () => {
    if (!yInput.value.trim()) {
        yInput.setCustomValidity("");
        if (formError.dataset.source === 'y') {
            formError.textContent = '';
            delete formError.dataset.source;
        }
        return;
    }
    const valid = checkY();
    if (!valid) {
        formError.textContent = yInput.validationMessage;
        formError.dataset.source = 'y';
    } else if (formError.dataset.source === 'y') {
        formError.textContent = '';
        delete formError.dataset.source;
    }
    yInput.reportValidity();
});

yInput.addEventListener('input', () => {
    if (formError.dataset.source === 'y') {
        formError.textContent = '';
        delete formError.dataset.source;
    }
    yInput.setCustomValidity("");
});

// canvas click
canvas.addEventListener('click', (e) => {
    const r = parseFloat(rSelect.value);
    if (!r || r <= 0) {
        formError.textContent = 'Сначала выберите значение R для определения координат.';
        formError.dataset.source = 'canvas';
        return;
    }

    // получаем координаты клика относительно canvas
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.clientWidth / rect.width;
    const scaleY = canvas.clientHeight / rect.height;
    const clickPx = (e.clientX - rect.left) * scaleX;
    const clickPy = (e.clientY - rect.top) * scaleY;

    // переводим в координаты графика
    const [graphX, graphY] = fromPx(clickPx, clickPy);

    // заполняем форму точными координатами
    selectedXInput.value = graphX.toFixed(4);
    yInput.value = graphY.toFixed(4);

    // очищаем выделение кнопок X (т.к. используем точные координаты)
    xButtons.forEach(b => b.classList.remove('selected'));

    // отправляем форму
    form.submit();
});

// валидация формы перед отправкой
form.addEventListener('submit', (e) => {
    // проверяем X
    if (!selectedXInput.value.trim()) {
        e.preventDefault();
        formError.textContent = 'Пожалуйста, выберите значение X или кликните на график.';
        formError.dataset.source = 'x';
        return;
    }

    // проверяем Y
    if (!checkY()) {
        e.preventDefault();
        formError.textContent = yInput.validationMessage;
        formError.dataset.source = 'y';
        yInput.reportValidity();
        return;
    }

    // проверяем R
    if (!rSelect.value) {
        e.preventDefault();
        formError.textContent = 'Пожалуйста, выберите значение R.';
        formError.dataset.source = 'r';
        return;
    }

    // Y (запятая -> точка)
    yInput.value = yInput.value.trim().replace(',', '.');

    // форма отправится в GET
});

// отрисовка графика

function formatTick(value) {
    return parseFloat(value.toFixed(4)).toString();
}

function getRegionColor(r) {
    const match = R_COLORS.find(entry => Math.abs(entry.value - r) < 1e-9);
    if (match) return match.color;
    return 'rgba(52, 152, 219, 0.45)';
}

function drawAxes() {
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#333';
    ctx.fillStyle = '#333';
    ctx.font = '12px system-ui';

    const left = PADDING;
    const right = W - PADDING;
    const top = PADDING;
    const bottom = H - PADDING;

    // оси
    ctx.beginPath();
    ctx.moveTo(left, oy); ctx.lineTo(right, oy);
    ctx.moveTo(ox, top); ctx.lineTo(ox, bottom);
    ctx.stroke();

    // стрелки
    ctx.beginPath();
    ctx.moveTo(right - 12, oy - 5);
    ctx.lineTo(right, oy);
    ctx.lineTo(right - 12, oy + 5);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(ox - 5, top + 12);
    ctx.lineTo(ox, top);
    ctx.lineTo(ox + 5, top + 12);
    ctx.stroke();

    // подписи осей
    ctx.fillText('x', right - 16, oy - 8);
    ctx.fillText('y', ox + 8, top + 12);

    // деления
    const ticks = [-R_MAX, -R_MAX / 2, R_MAX / 2, R_MAX];
    ticks.forEach(t => {
        let [tx, ty] = toPx(t, 0);
        ctx.beginPath();
        ctx.moveTo(tx, oy - 5); ctx.lineTo(tx, oy + 5); ctx.stroke();
        ctx.fillText(formatTick(t), tx - 12, oy + 16);

        [tx, ty] = toPx(0, t);
        ctx.beginPath();
        ctx.moveTo(ox - 5, ty); ctx.lineTo(ox + 5, ty); ctx.stroke();
        ctx.fillText(formatTick(t), ox + 8, ty + 4);
    });

    ctx.restore();
}

/**
 * 1 четверть: четверть круга радиуса R/2
 * 2 четверть: прямоуг [-R, 0] на [0, R/2]
 * 3 четверть: треуг (0,0), (-R,0), (0,-R)
 */
function drawRegion(R, fillColor) {
    ctx.save();
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = fillColor;
    ctx.lineWidth = 1.5;

    // 1 четверть: четверть круга радиуса R/2 (от 0 до 90, т.е. от оси X+ до оси Y+)
    {
        const [cx, cy] = toPx(0, 0);
        const rad = (R / 2) * unit;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        // от -PI/2 (вверх) до 0 (вправо), против часовой стрелки = false
        // Но нам нужно от 0 (вправо) до -PI/2 (вверх), т.е. против часовой
        ctx.arc(cx, cy, rad, -Math.PI / 2, 0, false);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    // 2 четверть: прямоугольник [-R, 0] по х, [0, R/2] по у
    {
        const [x0, y0] = toPx(-R, R / 2); // верхний левый угол
        const w = R * unit; // ширина (от -R до 0)
        const h = (R / 2) * unit; // высота (от R/2 до 0)
        ctx.fillRect(x0, y0, w, h);
        ctx.strokeRect(x0, y0, w, h);
    }

    // 3 четверть: треугольник (0,0), (-R,0), (0,-R)
    {
        const p1 = toPx(0, 0);
        const p2 = toPx(-R, 0);
        const p3 = toPx(0, -R);
        ctx.beginPath();
        ctx.moveTo(...p1);
        ctx.lineTo(...p2);
        ctx.lineTo(...p3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    ctx.restore();
}

function drawOrigin() {
    const [x0, y0] = toPx(0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x0, y0, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#111';
    ctx.fill();
    ctx.font = '12px system-ui';
    ctx.fillStyle = '#111';
    ctx.fillText('0', x0 + 6, y0 - 6);
    ctx.restore();
}

function drawAllRegions(selectedRs) {
    if (!Array.isArray(selectedRs) || !selectedRs.length) return;
    // Рисуем от большего к меньшему
    const sorted = [...selectedRs].sort((a, b) => b - a);
    sorted.forEach((r, idx) => {
        if (Number.isFinite(r) && r > 0) {
            drawRegion(r, getRegionColor(r));
        }
    });
}

function drawScene(selectedRs = null) {
    recalcScale();
    ctx.clearRect(0, 0, W, H);

    let rsToDraw = [];
    if (Array.isArray(selectedRs)) {
        rsToDraw = selectedRs;
    } else {
        const r = parseFloat(rSelect.value);
        if (r > 0) rsToDraw = [r];
    }

    drawAllRegions(rsToDraw);
    drawAxes();
    drawOrigin();
}

// отрисовка точек

function drawPoint(x, y, hit) {
    const [px, py] = toPx(x, y);
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fillStyle = hit ? '#2ecc71' : '#e74c3c';
    ctx.fill();
}

function renderHistoryPoints() {
    // historyFromServer определена в жсп
    if (typeof historyFromServer !== 'undefined' && Array.isArray(historyFromServer)) {
        historyFromServer.forEach(point => {
            if (Number.isFinite(point.x) && Number.isFinite(point.y)) {
                drawPoint(point.x, point.y, point.hit);
            }
        });
    }
}

// первый рендер
drawScene();
renderHistoryPoints();

// при изменении размера окна
window.addEventListener('resize', () => {
    drawScene();
    renderHistoryPoints();
});
