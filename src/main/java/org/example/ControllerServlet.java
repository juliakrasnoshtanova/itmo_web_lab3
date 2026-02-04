package org.example;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.inject.Inject;
import java.io.IOException;

//главный контроллер приложения все запросы проходят через него.
 //если есть параметры x, y, r -> forward на AreaCheckServlet
 // иначе -> forward на index.jsp

@WebServlet(urlPatterns = {"", "/controller"})
public class ControllerServlet extends HttpServlet {

    @Inject
    private ResultBean resultBean;

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {

        String x = req.getParameter("x");
        String y = req.getParameter("y");
        String r = req.getParameter("r");

        // если все параметры присутствуют - проверяем попадание
        if (x != null && !x.trim().isEmpty()
                && y != null && !y.trim().isEmpty()
                && r != null && !r.trim().isEmpty()) {
            req.getRequestDispatcher("/check").forward(req, resp);
        } else {
            // иначе показываем форму
            req.getRequestDispatcher("/index.jsp").forward(req, resp);
        }
    }
}
