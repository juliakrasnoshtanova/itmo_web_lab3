package org.example.jsf;

import org.example.model.PointResultView;
import org.example.persistence.PointResultEntity;
import org.example.persistence.PointResultRepository;

import javax.annotation.PostConstruct;
import javax.ejb.EJB;
import javax.faces.application.FacesMessage;
import javax.faces.context.FacesContext;
import javax.json.Json;
import javax.json.JsonArrayBuilder;
import javax.json.JsonObjectBuilder;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class PointSessionBean implements Serializable {
    private static final BigDecimal TWO = BigDecimal.valueOf(2L);

    private PointInputValidatorBean inputValidator;

    private String inputX;
    private String inputY;
    private String inputR;

    private String canvasInputX;
    private String canvasInputY;
    private String graphPointsJson;

    private List<PointResultView> results;

    @EJB
    private PointResultRepository repository;

    @PostConstruct
    public void init() {
        this.inputX = "";
        this.inputY = "0";
        this.inputR = "1";
        this.canvasInputX = "";
        this.canvasInputY = "";
        this.graphPointsJson = "[]";
        this.results = new ArrayList<>();
        reloadResultsFromDb();
    }

    public void setInputValidator(PointInputValidatorBean inputValidator) {
        this.inputValidator = inputValidator;
    }

    public void submitFromForm() {
        submitInternal(inputX, inputY, inputR);
    }

    public void submitFromCanvas() {
        String rawX = isBlank(canvasInputX) ? inputX : canvasInputX;
        String rawY = isBlank(canvasInputY) ? inputY : canvasInputY;
        submitInternal(rawX, rawY, inputR);
    }

    public void reloadResultsFromDb() {
        try {
            List<PointResultEntity> entities = repository.findAllDesc();
            List<PointResultView> mapped = new ArrayList<>(entities.size());
            for (PointResultEntity entity : entities) {
                mapped.add(toView(entity));
            }
            this.results = mapped;
            refreshGraphPointsJson();
        } catch (Throwable e) {
            e.printStackTrace();
            this.graphPointsJson = "[]";
            addError("Не удалось загрузить историю из базы данных.");
        }
    }

    private void submitInternal(String rawX, String rawY, String rawR) {
        long startedAt = System.nanoTime();
        try {
            PointInput parsed = inputValidator.parseAndValidate(rawX, rawY, rawR);

            BigDecimal x = parsed.getX();
            BigDecimal y = parsed.getY();
            BigDecimal r = parsed.getR();

            boolean hit = checkHit(x, y, r);
            long elapsedNanos = System.nanoTime() - startedAt;

            PointResultEntity entity = new PointResultEntity();
            entity.setXValue(x);
            entity.setYValue(y);
            entity.setRValue(r);
            entity.setHit(hit);
            entity.setCreatedAt(LocalDateTime.now());
            entity.setElapsedNanos(elapsedNanos);

            repository.save(entity);

            PointResultView view = toView(entity);
            results.add(0, view);
            refreshGraphPointsJson();

            this.inputX = parsed.getNormalizedX();
            this.inputY = parsed.getNormalizedY();
            this.inputR = parsed.getNormalizedR();
        } catch (PointInputValidatorBean.ValidationException e) {
            addError(e.getMessage());
        } catch (Throwable e) {
            e.printStackTrace();
            addError("Ошибка при сохранении результата в базу данных.");
        }
    }

    private static PointResultView toView(PointResultEntity entity) {
        return new PointResultView(
                entity.getXValue(),
                entity.getYValue(),
                entity.getRValue(),
                entity.isHit(),
                entity.getCreatedAt(),
                entity.getElapsedNanos()
        );
    }

    private static boolean checkHit(BigDecimal x, BigDecimal y, BigDecimal r) {
        if (x.signum() >= 0 && y.signum() >= 0) {
            if (x.add(y).compareTo(r) <= 0) {
                return true;
            }
        }

        BigDecimal minusRHalf = r.divide(TWO).negate();
        if (x.compareTo(minusRHalf) >= 0 && x.signum() <= 0
                && y.signum() >= 0 && y.compareTo(r) <= 0) {
            return true;
        }

        if (x.signum() >= 0 && y.signum() <= 0) {
            BigDecimal left = x.multiply(x).add(y.multiply(y));
            BigDecimal right = r.multiply(r);
            return left.compareTo(right) <= 0;
        }
        return false;
    }

    private static boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private static void addError(String message) {
        FacesContext ctx = FacesContext.getCurrentInstance();
        ctx.addMessage(null, new FacesMessage(FacesMessage.SEVERITY_ERROR, message, message));
    }

    private void refreshGraphPointsJson() {
        if (results == null || results.isEmpty()) {
            this.graphPointsJson = "[]";
            return;
        }

        JsonArrayBuilder arr = Json.createArrayBuilder();
        for (PointResultView row : results) {
            JsonObjectBuilder obj = Json.createObjectBuilder()
                    .add("x", row.getX())
                    .add("y", row.getY())
                    .add("r", row.getR())
                    .add("hit", row.isHit());
            arr.add(obj);
        }

        this.graphPointsJson = arr.build().toString();
    }

    public String getGraphPointsJson() {
        return graphPointsJson;
    }

    public void setGraphPointsJson(String graphPointsJson) {
        this.graphPointsJson = graphPointsJson;
    }

    public List<PointResultView> getResults() {
        return results == null ? Collections.emptyList() : results;
    }

    public List<String> getAvailableRValues() {
        return inputValidator == null ? Collections.emptyList() : inputValidator.getAllowedRValueStrings();
    }

    public String getInputX() {
        return inputX;
    }

    public void setInputX(String inputX) {
        this.inputX = inputX;
    }

    public String getInputY() {
        return inputY;
    }

    public void setInputY(String inputY) {
        this.inputY = inputY;
    }

    public String getInputR() {
        return inputR;
    }

    public void setInputR(String inputR) {
        this.inputR = inputR;
    }

    public String getCanvasInputX() {
        return canvasInputX;
    }

    public void setCanvasInputX(String canvasInputX) {
        this.canvasInputX = canvasInputX;
    }

    public String getCanvasInputY() {
        return canvasInputY;
    }

    public void setCanvasInputY(String canvasInputY) {
        this.canvasInputY = canvasInputY;
    }
}
