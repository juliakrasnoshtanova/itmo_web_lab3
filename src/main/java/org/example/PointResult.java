package org.example;

import java.io.Serializable;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;

//модель одного результата проверки попадания точки

public class PointResult implements Serializable {
    private static final long serialVersionUID = 1L;

    private final String x;
    private final String y;
    private final String r;
    private final boolean hit;
    private final String timestamp;
    private final String elapsedMs;

    public PointResult(double x, double y, double r, boolean hit, long elapsedNanos) {
        // форматируем числа без лишних нулей
        this.x = formatNumber(x);
        this.y = formatNumber(y);
        this.r = formatNumber(r);
        this.hit = hit;
        this.timestamp = OffsetDateTime.now().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
        //конвертируем наносекунды в миллисекунды с 3 знаками после запятой
        this.elapsedMs = BigDecimal.valueOf(elapsedNanos)
                .divide(BigDecimal.valueOf(1_000_000), 3, RoundingMode.HALF_UP)
                .stripTrailingZeros()
                .toPlainString();
    }

    private static String formatNumber(double value) {
        if (value == (long) value) {
            return String.valueOf((long) value);
        }
        return BigDecimal.valueOf(value)
                .stripTrailingZeros()
                .toPlainString();
    }

    public String getX() {
        return x;
    }

    public String getY() {
        return y;
    }

    public String getR() {
        return r;
    }

    public boolean isHit() {
        return hit;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public String getElapsedMs() {
        return elapsedMs;
    }

    // для передачи в жс числовые значения
    public double getXNumeric() {
        return Double.parseDouble(x);
    }

    public double getYNumeric() {
        return Double.parseDouble(y);
    }

    public double getRNumeric() {
        return Double.parseDouble(r);
    }
}
