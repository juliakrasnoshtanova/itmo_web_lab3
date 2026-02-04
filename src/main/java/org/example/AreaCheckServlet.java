package org.example;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.inject.Inject;
import java.io.IOException;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

//сервлет проверки попадания точки в область.
//обрабатывает запросы с координатами X, Y и радиусом R

@WebServlet("/check")
public class AreaCheckServlet extends HttpServlet {

    @Inject
    private ResultBean resultBean;

    //допустимые значения R
    private static final Set<Double> ALLOWED_R = new HashSet<>(Arrays.asList(1.0, 1.5, 2.0, 2.5, 3.0));

    //диапазоны
    private static final double MIN_X = -4.0;
    private static final double MAX_X = 4.0;
    private static final double MIN_Y = -3.0;
    private static final double MAX_Y = 5.0;

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        long startTime = System.nanoTime();

        // 1 парсинг параметров
        String xParam = req.getParameter("x");
        String yParam = req.getParameter("y");
        String rParam = req.getParameter("r");

        // 2 валидация и парсинг
        double x, y, r;
        try {
            x = parseDouble(xParam, "X");
            y = parseDouble(yParam, "Y");
            r = parseDouble(rParam, "R");
        } catch (IllegalArgumentException e) {
            sendError(resp, e.getMessage());
            return;
        }

        // 3 проверка диапазонов
        if (x < MIN_X || x > MAX_X) {
            sendError(resp, "X должен быть в диапазоне [" + MIN_X + ", " + MAX_X + "]");
            return;
        }
        if (y < MIN_Y || y > MAX_Y) {
            sendError(resp, "Y должен быть в диапазоне [" + MIN_Y + ", " + MAX_Y + "]");
            return;
        }
        if (!ALLOWED_R.contains(r)) {
            sendError(resp, "R должен быть одним из: 1, 1.5, 2, 2.5, 3");
            return;
        }

        // 4 проверка попадания
        boolean hit = checkHit(x, y, r);

        // 5 сохранение результата в Bean
        long elapsedNanos = System.nanoTime() - startTime;
        PointResult result = new PointResult(x, y, r, hit, elapsedNanos);

        if (resultBean != null) {
            resultBean.addResult(result);
        }

        // 6 передача результата в JSP
        req.setAttribute("result", result);
        req.getRequestDispatcher("/result.jsp").forward(req, resp);
    }

    //проверка попадания точки в область
    //фигура состоит из:
    // 1 четверть: четверть круга радиуса R/2 с центром в (0,0)
    // 2 четверть: прямоугольник с углами [-R, 0], [-R, R/2], [0, R/2], [0, 0]
    // 3 четверть: треугольник с углами (0,0), (-R, 0), (0, -R)


    private boolean checkHit(double x, double y, double r) {
        // 1 четверть: четверть круга радиуса R/2
        // x >= 0 AND y >= 0 AND x^2 + y^2 <= (R/2)^2
        if (x >= 0 && y >= 0) {
            double rHalf = r / 2.0;
            if (x * x + y * y <= rHalf * rHalf) {
                return true;
            }
        }

        // 2 четверть: прямоугольник [-R, 0] по X, [0, R/2] по Y
        // x >= -R AND x <= 0 AND y >= 0 AND y <= R/2
        if (x >= -r && x <= 0 && y >= 0 && y <= r / 2.0) {
            return true;
        }

        // 3 четверть: треугольник (0,0), (-R,0), (0,-R)
        // x <= 0 AND y <= 0 AND x + y >= -R
        if (x <= 0 && y <= 0 && x + y >= -r) {
            return true;
        }

        return false;
    }

    private double parseDouble(String param, String name) {
        if (param == null || param.trim().isEmpty()) {
            throw new IllegalArgumentException(name + " не может быть пустым");
        }
        // поддержка запятой
        String normalized = param.trim().replace(',', '.');
        try {
            return Double.parseDouble(normalized);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(name + " должен быть числом");
        }
    }

    private void sendError(HttpServletResponse resp, String message) throws IOException {
        resp.setContentType("text/html; charset=UTF-8");
        resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
        resp.getWriter().write("<!DOCTYPE html><html><head><meta charset='UTF-8'><title>Ошибка</title></head>"
                + "<body><h1>Ошибка</h1><p>" + escapeHtml(message) + "</p>"
                + "<a href='controller'>Вернуться</a></body></html>");
    }

    private String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }
}
