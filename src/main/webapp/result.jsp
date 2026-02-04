<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<!doctype html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Результат проверки</title>
    <style>
        body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            background: #fff;
            color: #1f1f1f;
            padding: 40px;
        }

        .container {
            max-width: 600px;
            margin: 0 auto;
        }

        h1 {
            color: #2c3e50;
            margin-bottom: 24px;
        }

        table {
            border-collapse: collapse;
            margin: 20px 0;
            width: 100%;
            max-width: 400px;
        }

        th, td {
            border: 1px solid #dcdcdc;
            padding: 12px 16px;
            text-align: left;
        }

        th {
            background: #f5f6f8;
            font-weight: 600;
            width: 40%;
        }

        .hit {
            color: #2ecc71;
            font-weight: bold;
            font-size: 18px;
        }

        .miss {
            color: #e74c3c;
            font-weight: bold;
            font-size: 18px;
        }

        .back-link {
            display: inline-block;
            margin-top: 20px;
            color: #2c7aff;
            text-decoration: none;
            font-size: 16px;
        }

        .back-link:hover {
            text-decoration: underline;
        }

        .back-link::before {
            content: "← ";
        }
    </style>
</head>
<body>
<div class="container">
    <h1>Результат проверки</h1>

    <table>
        <tr>
            <th>Координата X</th>
            <td>${result.x}</td>
        </tr>
        <tr>
            <th>Координата Y</th>
            <td>${result.y}</td>
        </tr>
        <tr>
            <th>Радиус R</th>
            <td>${result.r}</td>
        </tr>
        <tr>
            <th>Попадание</th>
            <td class="${result.hit ? 'hit' : 'miss'}">
                ${result.hit ? 'Да ✓' : 'Нет ✗'}
            </td>
        </tr>
        <tr>
            <th>Время обработки</th>
            <td>${result.elapsedMs} мс</td>
        </tr>
    </table>

    <a href="${pageContext.request.contextPath}/controller" class="back-link">Вернуться к форме</a>
</div>
</body>
</html>
