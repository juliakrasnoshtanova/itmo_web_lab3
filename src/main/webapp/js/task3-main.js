/* global submitCanvasPoint */

window.Task3UI = (function () {
    const FORM_PREFIX = "mainForm:";
    const IDS = {
        form: "mainForm",
        xInput: FORM_PREFIX + "xInput",
        yInput: FORM_PREFIX + "yInput",
        yDisplay: FORM_PREFIX + "yDisplay",
        ySlider: FORM_PREFIX + "ySlider",
        rInput: FORM_PREFIX + "rInput",
        canvasX: FORM_PREFIX + "canvasX",
        canvasY: FORM_PREFIX + "canvasY",
        canvasSubmit: FORM_PREFIX + "canvasSubmit",
        graphPointsJson: FORM_PREFIX + "graphPointsJson",
        resultsBlock: FORM_PREFIX + "resultsBlock",
        messages: FORM_PREFIX + "messages",
        formError: "formError",
        canvas: "plotCanvas"
    };

    const cfg = window.task3Config || {
        xMin: -5,
        xMax: 5,
        yMin: -5,
        yMax: 5,
        rMin: 1,
        rMax: 3
    };

    const graphRange = Math.max(
        Math.abs(cfg.xMin), Math.abs(cfg.xMax),
        Math.abs(cfg.yMin), Math.abs(cfg.yMax),
        Math.abs(cfg.rMax)
    );

    let canvas;
    let ctx;
    let width;
    let height;
    let ox;
    let oy;
    let unit;
    const padding = 20;

    function getById(id) {
        return document.getElementById(id);
    }

    function bindOnce(el, eventName, handler, token) {
        if (!el) {
            return;
        }
        const key = `${token}:${eventName}`;
        const store = el.__task3BoundEvents || (el.__task3BoundEvents = new Set());
        if (store.has(key)) {
            return;
        }
        el.addEventListener(eventName, handler);
        store.add(key);
    }

    function getSelectedR() {
        const checked = document.querySelector(`input[name="${IDS.rInput}"]:checked`);
        if (!checked || !checked.value) {
            return null;
        }
        const n = Number(checked.value.replace(",", "."));
        return Number.isFinite(n) ? n : null;
    }

    function normalizeDecimalString(raw) {
        return String(raw).trim().replace(",", ".");
    }

    function normalizeNumberOutput(num) {
        if (!Number.isFinite(num)) {
            return "";
        }
        return num.toString();
    }

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function syncYDisplayValue(yRaw) {
        const displayEl = getById(IDS.yDisplay);
        if (!displayEl) {
            return;
        }
        const yNum = Number(yRaw);
        if (!Number.isFinite(yNum)) {
            displayEl.textContent = "";
            return;
        }
        displayEl.textContent = normalizeNumberOutput(yNum);
    }

    function syncYDisplayFromInput() {
        const yEl = getById(IDS.yInput);
        if (!yEl) {
            return;
        }
        syncYDisplayValue(yEl.value);
    }

    function bindYSliderLiveSync() {
        const sliderEl = getById(IDS.ySlider) || getById(`${IDS.yInput}_slider`);
        if (!sliderEl) {
            return;
        }

        const safeSyncFromInput = function () {
            try {
                syncYDisplayFromInput();
            } catch (e) {
            }
        };

        if (typeof window.jQuery === "function") {
            try {
                const $slider = window.jQuery(sliderEl);
                if ($slider && typeof $slider.on === "function") {
                    const key = "task3YSyncBound";
                    if (!$slider.data(key)) {
                        const syncFromUi = function (_event, ui) {
                            if (ui && Number.isFinite(Number(ui.value))) {
                                syncYDisplayValue(ui.value);
                                return;
                            }
                            safeSyncFromInput();
                        };
                        $slider.on("slide.task3YSync slidechange.task3YSync slidecreate.task3YSync", syncFromUi);
                        $slider.data(key, true);
                    }
                }
            } catch (e) {
            }
        }

        const syncSoon = function () {
            setTimeout(safeSyncFromInput, 0);
        };
        bindOnce(sliderEl, "click", syncSoon, "ySliderDomClick");
        bindOnce(sliderEl, "mousedown", syncSoon, "ySliderDomDown");
        bindOnce(sliderEl, "mousemove", syncSoon, "ySliderDomMove");
        bindOnce(sliderEl, "mouseup", syncSoon, "ySliderDomUp");
        bindOnce(sliderEl, "touchstart", syncSoon, "ySliderDomTouchStart");
        bindOnce(sliderEl, "touchmove", syncSoon, "ySliderDomTouchMove");
        bindOnce(sliderEl, "touchend", syncSoon, "ySliderDomTouchEnd");
        bindOnce(sliderEl, "keyup", syncSoon, "ySliderDomKey");
        safeSyncFromInput();
    }

    function syncYSliderFromValue(yRaw) {
        const yNum = Number(yRaw);
        if (!Number.isFinite(yNum)) {
            return;
        }

        const sliderEl = getById(IDS.ySlider) || getById(`${IDS.yInput}_slider`);
        if (!sliderEl) {
            return;
        }

        const yClamped = clamp(yNum, cfg.yMin, cfg.yMax);

        try {
            if (typeof window.jQuery === "function") {
                const $slider = window.jQuery(sliderEl);
                if ($slider && typeof $slider.slider === "function") {
                    $slider.slider("value", yClamped);
                }
            }
        } catch (e) {

        }

        const ratio = (yClamped - cfg.yMin) / (cfg.yMax - cfg.yMin);
        const percent = clamp(ratio * 100, 0, 100);
        const percentValue = `${percent}%`;
        const shown = normalizeNumberOutput(yClamped);
        syncYDisplayValue(shown);

        const handleEl = sliderEl.querySelector(".ui-slider-handle");
        if (handleEl) {
            handleEl.style.left = percentValue;
            handleEl.setAttribute("aria-valuenow", shown);
        }

        const rangeEl = sliderEl.querySelector(".ui-slider-range");
        if (rangeEl) {
            rangeEl.style.width = percentValue;
        }

        sliderEl.setAttribute("aria-valuenow", shown);
    }

    function parseDecimalParts(raw) {
        const normalized = normalizeDecimalString(raw);
        const match = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(normalized);
        if (!match) {
            return null;
        }

        const signPart = match[1] || "";
        const intPart = match[2] || "";
        const fracPart = match[3] || "";
        const expPart = match[4] || "";

        if (intPart === "" && fracPart === "") {
            return null;
        }

        let exponent = 0;
        if (expPart !== "") {
            exponent = Number.parseInt(expPart, 10);
            if (!Number.isFinite(exponent)) {
                return null;
            }
        }

        let sign = signPart === "-" ? -1 : 1;
        const digits = (intPart + fracPart).replace(/^0+(?=\d)/, "");
        const baseDigits = digits === "" ? "0" : digits;

        const fracLen = fracPart.length;
        let newFracLen = fracLen - exponent;

        let absInt = "";
        let absFrac = "";

        if (baseDigits === "0") {
            absInt = "0";
            absFrac = "";
            sign = 1;
        } else if (newFracLen <= 0) {
            absInt = baseDigits + "0".repeat(-newFracLen);
            absFrac = "";
        } else {
            if (baseDigits.length <= newFracLen) {
                absInt = "0";
                absFrac = "0".repeat(newFracLen - baseDigits.length) + baseDigits;
            } else {
                absInt = baseDigits.slice(0, baseDigits.length - newFracLen);
                absFrac = baseDigits.slice(baseDigits.length - newFracLen);
            }
        }

        absInt = absInt.replace(/^0+(?=\d)/, "");
        if (absInt === "") {
            absInt = "0";
        }
        absFrac = absFrac.replace(/0+$/, "");

        if (absInt === "0" && absFrac === "") {
            sign = 1;
        }
        return { sign, int: absInt, frac: absFrac };
    }

    function compareAbsDecimalParts(a, b) {
        if (a.int.length !== b.int.length) {
            return a.int.length < b.int.length ? -1 : 1;
        }
        if (a.int !== b.int) {
            return a.int < b.int ? -1 : 1;
        }

        const maxFrac = Math.max(a.frac.length, b.frac.length);
        for (let i = 0; i < maxFrac; i++) {
            const da = i < a.frac.length ? a.frac.charCodeAt(i) : 48;
            const db = i < b.frac.length ? b.frac.charCodeAt(i) : 48;
            if (da !== db) {
                return da < db ? -1 : 1;
            }
        }
        return 0;
    }

    function compareDecimalParts(a, b) {
        if (a.sign !== b.sign) {
            return a.sign < b.sign ? -1 : 1;
        }

        const absCmp = compareAbsDecimalParts(a, b);
        return a.sign < 0 ? -absCmp : absCmp;
    }

    function showClientError(message) {
        const errorEl = getById(IDS.formError);
        if (errorEl) {
            errorEl.textContent = message || "";
        }
    }

    function clearClientError() {
        showClientError("");
    }

    function syncRButtons() {
        const radios = document.querySelectorAll(`input[name="${IDS.rInput}"]`);
        radios.forEach((radio) => {
            const label = document.querySelector(`label[for="${radio.id}"]`);
            if (!label) {
                return;
            }
            if (radio.checked) {
                label.classList.add("selected");
            } else {
                label.classList.remove("selected");
            }
        });
    }

    function scheduleRUiRefresh() {
        const schedule = typeof requestAnimationFrame === "function"
            ? requestAnimationFrame
            : (cb) => setTimeout(cb, 0);
        schedule(function () {
            syncRButtons();
            drawScene();
        });
    }

    function submitCanvasAjax() {
        try {
            if (typeof window.submitCanvasPoint !== "function") {
                showClientError("Не удалось отправить точку: AJAX-команда графика не найдена. Обновите страницу.");
                return;
            }
            window.submitCanvasPoint();
        } catch (e) {
            console.error(e);
            showClientError("Не удалось отправить точку из графика. Проверьте консоль.");
        }
    }

    function validateForm() {
        clearClientError();

        const xEl = getById(IDS.xInput);
        const yEl = getById(IDS.yInput);

        if (!xEl || !yEl) {
            return false;
        }

        const xRaw = xEl.value;
        const yRaw = yEl.value;
        const x = parseDecimalParts(xRaw);
        const y = parseDecimalParts(yRaw);
        const r = getSelectedR();
        const xMin = parseDecimalParts(String(cfg.xMin));
        const xMax = parseDecimalParts(String(cfg.xMax));
        const yMin = parseDecimalParts(String(cfg.yMin));
        const yMax = parseDecimalParts(String(cfg.yMax));

        if (xRaw.trim() === "") {
            showClientError("Введите значение X.");
            return false;
        }
        if (x === null) {
            showClientError("X должен быть числом.");
            return false;
        }
        if (!xMin || !xMax || compareDecimalParts(x, xMin) < 0 || compareDecimalParts(x, xMax) > 0) {
            showClientError(`X должен быть в диапазоне [${cfg.xMin}; ${cfg.xMax}].`);
            return false;
        }

        if (yRaw.trim() === "") {
            showClientError("Y не может быть пустым.");
            return false;
        }
        if (y === null) {
            showClientError("Y должен быть числом.");
            return false;
        }
        if (!yMin || !yMax || compareDecimalParts(y, yMin) < 0 || compareDecimalParts(y, yMax) > 0) {
            showClientError(`Y должен быть в диапазоне [${cfg.yMin}; ${cfg.yMax}].`);
            return false;
        }

        if (r === null) {
            showClientError("Выберите значение R.");
            return false;
        }

        xEl.value = normalizeDecimalString(xRaw);
        yEl.value = normalizeDecimalString(yRaw);
        return true;
    }

    function recalcScale() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        ox = width / 2;
        oy = height / 2;
        const available = Math.min(width, height) - padding * 2;
        unit = available > 0 ? available / (2 * graphRange) : 1;
    }

    function toPx(x, y) {
        return [ox + x * unit, oy - y * unit];
    }

    function fromPx(px, py) {
        return [(px - ox) / unit, (oy - py) / unit];
    }

    function formatTick(value) {
        return parseFloat(value.toFixed(4)).toString();
    }

    function drawAxes() {
        ctx.save();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#333";
        ctx.fillStyle = "#333";
        ctx.font = "12px system-ui";

        const left = padding;
        const right = width - padding;
        const top = padding;
        const bottom = height - padding;

        ctx.beginPath();
        ctx.moveTo(left, oy);
        ctx.lineTo(right, oy);
        ctx.moveTo(ox, top);
        ctx.lineTo(ox, bottom);
        ctx.stroke();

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

        ctx.fillText("x", right - 16, oy - 8);
        ctx.fillText("y", ox + 8, top + 12);

        const ticks = [-5, -2.5, 2.5, 5];
        ticks.forEach((tick) => {
            let [tx, ty] = toPx(tick, 0);
            ctx.beginPath();
            ctx.moveTo(tx, oy - 5);
            ctx.lineTo(tx, oy + 5);
            ctx.stroke();
            ctx.fillText(formatTick(tick), tx - 14, oy + 16);

            [tx, ty] = toPx(0, tick);
            ctx.beginPath();
            ctx.moveTo(ox - 5, ty);
            ctx.lineTo(ox + 5, ty);
            ctx.stroke();
            ctx.fillText(formatTick(tick), ox + 8, ty + 4);
        });

        const [x0, y0] = toPx(0, 0);
        ctx.beginPath();
        ctx.arc(x0, y0, 2, 0, Math.PI * 2);
        ctx.fillStyle = "#111";
        ctx.fill();
        ctx.fillText("0", x0 + 6, y0 - 6);

        ctx.restore();
    }

    function drawRegion(r) {
        if (!Number.isFinite(r) || r <= 0) {
            return;
        }

        ctx.save();
        ctx.fillStyle = "rgba(52, 152, 219, 0.45)";
        ctx.strokeStyle = "rgba(52, 152, 219, 0.85)";
        ctx.lineWidth = 1.5;

        // треуг 1 четв
        {
            const p1 = toPx(0, 0);
            const p2 = toPx(0, r);
            const p3 = toPx(r, 0);
            ctx.beginPath();
            ctx.moveTo(p1[0], p1[1]);
            ctx.lineTo(p2[0], p2[1]);
            ctx.lineTo(p3[0], p3[1]);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // прямоуг 2 четв
        {
            const [x0, y0] = toPx(-r / 2, r);
            const rectW = (r / 2) * unit;
            const rectH = r * unit;
            ctx.fillRect(x0, y0, rectW, rectH);
            ctx.strokeRect(x0, y0, rectW, rectH);
        }

        // круг 4 четв
        {
            const [cx, cy] = toPx(0, 0);
            const radius = r * unit;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, radius, 0, Math.PI / 2, false);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        ctx.restore();
    }

    function drawPoint(x, y, hit) {
        const [px, py] = toPx(x, y);
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = hit ? "#2ecc71" : "#e74c3c";
        ctx.fill();
    }

    function getPointsFromHiddenJson() {
        const hidden = getById(IDS.graphPointsJson);
        if (!hidden || !hidden.value) {
            return [];
        }
        try {
            const parsed = JSON.parse(hidden.value);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function drawScene() {
        if (!canvas || !ctx) {
            return;
        }
        recalcScale();
        ctx.clearRect(0, 0, width, height);
        const selectedR = getSelectedR();
        drawRegion(selectedR);
        drawAxes();

        const points = getPointsFromHiddenJson();
        points.forEach((point) => {
            const x = Number(point.x);
            const y = Number(point.y);
            const r = Number(point.r);
            if (selectedR !== null && Number.isFinite(r) && Math.abs(r - selectedR) > 1e-9) {
                return;
            }
            if (Number.isFinite(x) && Number.isFinite(y)) {
                drawPoint(x, y, Boolean(point.hit));
            }
        });
    }

    function submitCanvasPointByClick(event) {
        const r = getSelectedR();
        if (r === null) {
            showClientError("Сначала выберите значение R, затем кликните по графику.");
            return;
        }
        clearClientError();

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.clientWidth / rect.width;
        const scaleY = canvas.clientHeight / rect.height;
        const clickX = (event.clientX - rect.left) * scaleX;
        const clickY = (event.clientY - rect.top) * scaleY;
        const [graphX, graphY] = fromPx(clickX, clickY);

        if (!Number.isFinite(graphX) || !Number.isFinite(graphY)) {
            showClientError("Не удалось определить координаты точки по клику.");
            return;
        }
        if (graphX < cfg.xMin || graphX > cfg.xMax || graphY < cfg.yMin || graphY > cfg.yMax) {
            showClientError(`Точка должна быть в диапазоне X [${cfg.xMin}; ${cfg.xMax}], Y [${cfg.yMin}; ${cfg.yMax}].`);
            return;
        }

        const xValue = normalizeNumberOutput(graphX);
        const yValue = normalizeNumberOutput(graphY);

        const xHidden = getById(IDS.canvasX);
        const yHidden = getById(IDS.canvasY);
        const xInput = getById(IDS.xInput);
        const yInput = getById(IDS.yInput);
        if (!xHidden || !yHidden || !xInput || !yInput) {
            return;
        }

        xHidden.value = xValue;
        yHidden.value = yValue;
        xInput.value = xValue;
        yInput.value = yValue;
        yInput.dispatchEvent(new Event("input", { bubbles: true }));
        yInput.dispatchEvent(new Event("change", { bubbles: true }));
        syncYSliderFromValue(yValue);

        submitCanvasAjax();
    }

    function attachStaticListeners() {
        const xEl = getById(IDS.xInput);
        const yEl = getById(IDS.yInput);
        bindOnce(xEl, "input", clearClientError, "xInput");
        bindOnce(xEl, "change", clearClientError, "xInput");
        bindOnce(yEl, "input", function () {
            clearClientError();
            syncYDisplayFromInput();
        }, "yInputInput");
        bindOnce(yEl, "change", function () {
            clearClientError();
            syncYDisplayFromInput();
        }, "yInputChange");
        bindYSliderLiveSync();

        const radios = document.querySelectorAll(`input[name="${IDS.rInput}"]`);
        syncRButtons();
        radios.forEach((radio) => {
            const label = document.querySelector(`label[for="${radio.id}"]`);
            bindOnce(label, "click", function () {
                clearClientError();
                if (!radio.checked) {
                    radio.checked = true;
                }
                scheduleRUiRefresh();
            }, "rInputLabel");
            bindOnce(radio, "change", function () {
                clearClientError();
                scheduleRUiRefresh();
            }, "rInputChange");
            bindOnce(radio, "click", function () {
                clearClientError();
                scheduleRUiRefresh();
            }, "rInputClick");
        });

        if (canvas) {
            bindOnce(canvas, "click", submitCanvasPointByClick, "canvas");
        }

        syncYDisplayFromInput();
    }

    function afterAjaxUpdate() {
        clearClientError();
        attachStaticListeners();
        drawScene();
    }

    function init() {
        canvas = getById(IDS.canvas);
        if (!canvas) {
            return;
        }
        ctx = canvas.getContext("2d");

        const dpr = window.devicePixelRatio || 1;
        const cssW = canvas.clientWidth;
        const cssH = canvas.clientHeight;
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        attachStaticListeners();
        syncRButtons();
        drawScene();

        window.addEventListener("resize", drawScene);
    }

    return {
        init,
        validateForm,
        afterAjaxUpdate
    };
})();

document.addEventListener("DOMContentLoaded", function () {
    window.Task3UI.init();
});
