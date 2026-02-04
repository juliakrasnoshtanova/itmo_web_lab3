<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!doctype html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Веб 2</title>
    <style>
        body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            background: #fff;
            color: #1f1f1f;
        }

        .page-wrapper {
            max-width: 960px;
            margin: 0 auto;
            padding: 0 16px 32px;
        }

        header.page-header {
            text-align: center;
            padding: 24px 0 16px;
            font-family: cursive;
            font-size: 22px;
            color: #2c3e50;
        }

        header.page-header h1,
        header.page-header h3 {
            margin: 6px 0;
        }

        header.page-header::after {
            content: "";
            display: block;
            width: 60%;
            height: 2px;
            margin: 16px auto 0;
            background: linear-gradient(90deg, transparent 0, #2c7aff 35%, #2c7aff 65%, transparent 100%);
        }

        main {
            display: flex;
            flex-direction: column;
            gap: 24px;
        }

        .top-row {
            display: flex;
            flex-wrap: wrap;
            gap: 32px;
            align-items: flex-start;
            justify-content: space-between;
            width: 100%;
        }

        form {
            display: flex;
            flex-direction: column;
            gap: 16px;
            width: 280px;
            flex: 0 0 280px;
        }

        fieldset {
            border: 1px solid #dcdcdc;
            border-radius: 6px;
            padding: 10px 12px;
        }

        fieldset legend {
            font-weight: 600;
            font-size: 15px;
        }

        /* Кнопки для X */
        .x-buttons {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-top: 8px;
        }

        .x-btn {
            padding: 8px 12px;
            border: 1px solid #dcdcdc;
            border-radius: 4px;
            background: #fff;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.15s;
        }

        .x-btn:hover {
            border-color: #2c7aff;
        }

        .x-btn.selected {
            background: #2c7aff;
            color: #fff;
            border-color: #2c7aff;
        }

        form label[for="y"] {
            font-weight: 600;
        }

        #y {
            padding: 8px 12px;
            font-size: 15px;
            border: 1px solid #dcdcdc;
            border-radius: 6px;
            width: 100%;
            box-sizing: border-box;
        }

        /* Select для R */
        #selectedR {
            padding: 8px 12px;
            font-size: 15px;
            border: 1px solid #dcdcdc;
            border-radius: 6px;
            width: 100%;
            box-sizing: border-box;
            margin-top: 8px;
        }

        button[type="submit"] {
            font-size: 16px;
            padding: 10px 20px;
            border-radius: 6px;
            border: 1px solid #2c7aff;
            background: #2c7aff;
            color: #fff;
            cursor: pointer;
        }

        button[type="submit"]:hover {
            background: #1f6ae0;
        }

        .canvas-wrapper {
            border: 1px solid #dcdcdc;
            border-radius: 6px;
            padding: 12px;
            background: #fff;
            flex: 1 1 320px;
            max-width: 520px;
            aspect-ratio: 1 / 1;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        #canvas {
            width: 100%;
            height: 100%;
            cursor: crosshair;
        }

        section {
            margin-top: 8px;
            width: 100%;
        }

        #results {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
        }

        #results th,
        #results td {
            border: 1px solid #d0d0d0;
            padding: 6px 10px;
            text-align: center;
        }

        #results thead {
            background: #f5f6f8;
        }

        #results tbody tr:nth-child(even) {
            background: #fafafa;
        }

        #formError {
            color: #d63031;
            margin: 4px 0 0;
            font-size: 13px;
        }

        .hit-yes { color: #2ecc71; }
        .hit-no { color: #e74c3c; }
    </style>
</head>
<body>
<div class="page-wrapper">
    <header class="page-header">
        <div>
            <h1>Красноштанова Юлия Николаевна</h1>
            <h3>⋆ ˚｡⋆୨♡୧⋆ ˚｡⋆</h3>
            <h3>ᓚᘏᗢ Группа P3216 ᓚᘏᗢ</h3>
            <h3>Вариант 466344</h3>
        </div>
    </header>

    <main>
        <div class="top-row">
            <form id="form" action="${pageContext.request.contextPath}/controller" method="GET">
                <!-- X: кнопки -->
                <fieldset id="paramX">
                    <legend>Выберите X:</legend>
                    <div class="x-buttons">
                        <button type="button" class="x-btn" data-value="-2">-2</button>
                        <button type="button" class="x-btn" data-value="-1.5">-1.5</button>
                        <button type="button" class="x-btn" data-value="-1">-1</button>
                        <button type="button" class="x-btn" data-value="-0.5">-0.5</button>
                        <button type="button" class="x-btn" data-value="0">0</button>
                        <button type="button" class="x-btn" data-value="0.5">0.5</button>
                        <button type="button" class="x-btn" data-value="1">1</button>
                        <button type="button" class="x-btn" data-value="1.5">1.5</button>
                        <button type="button" class="x-btn" data-value="2">2</button>
                    </div>
                    <input type="hidden" name="x" id="selectedX">
                </fieldset>

                <!-- Y - текстовое поле -->
                <label for="y">Введите Y:</label>
                <input type="text" id="y" name="y" required
                       inputmode="decimal"
                       placeholder="дробное число от -3 до 5"
                       pattern="^-?\d+([.,]\d+)?$">

                <!-- R - select -->
                <fieldset id="paramR">
                    <legend>Выберите R:</legend>
                    <select name="r" id="selectedR" required>
                        <option value="1">1</option>
                        <option value="1.5">1.5</option>
                        <option value="2" selected>2</option>
                        <option value="2.5">2.5</option>
                        <option value="3">3</option>
                    </select>
                </fieldset>

                <button type="submit">Отправить</button>
                <p id="formError"></p>
            </form>

            <div class="canvas-wrapper">
                <canvas id="canvas" width="520" height="520"></canvas>
            </div>
        </div>

        <section>
            <h2>История</h2>
            <table id="results">
                <thead>
                <tr>
                    <th>№</th>
                    <th>Время</th>
                    <th>X</th>
                    <th>Y</th>
                    <th>R</th>
                    <th>Попадание</th>
                    <th>Время, мс</th>
                </tr>
                </thead>
                <tbody id="rows">
                <c:forEach items="${resultBean.results}" var="r" varStatus="s">
                    <tr>
                        <td>${s.index + 1}</td>
                        <td>${r.timestamp}</td>
                        <td>${r.x}</td>
                        <td>${r.y}</td>
                        <td>${r.r}</td>
                        <td class="${r.hit ? 'hit-yes' : 'hit-no'}">${r.hit ? '✓' : '✗'}</td>
                        <td>${r.elapsedMs}</td>
                    </tr>
                </c:forEach>
                </tbody>
            </table>
        </section>
    </main>
</div>

<!-- передаём историю в жс для отрисовки точек на canvas -->
<script>
    const historyFromServer = [
        <c:forEach items="${resultBean.results}" var="r" varStatus="s">
        {x: ${r.XNumeric}, y: ${r.YNumeric}, r: ${r.RNumeric}, hit: ${r.hit}}${!s.last ? ',' : ''}
        </c:forEach>
    ];
</script>
<script src="${pageContext.request.contextPath}/js/main.js"></script>
</body>
</html>
