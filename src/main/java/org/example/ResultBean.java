package org.example;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import javax.enterprise.context.ApplicationScoped;
import javax.inject.Named;

 //application-scoped bean для хранения истории результатов
 //общий для всех пользователей
@ApplicationScoped
@Named("resultBean")
public class ResultBean implements Serializable {
    private static final long serialVersionUID = 1L;
    private static final int MAX_HISTORY = 100;

    private final List<PointResult> results = Collections.synchronizedList(new ArrayList<>());

    //добавить результат в начало списка (новые сверху)

    public void addResult(PointResult result) {
        synchronized (results) {
            results.add(0, result);
            // обрезаем историю до лимита
            while (results.size() > MAX_HISTORY) {
                results.remove(results.size() - 1);
            }
        }
    }

    //копия списка результатов
    public List<PointResult> getResults() {
        synchronized (results) {
            return new ArrayList<>(results);
        }
    }
}
