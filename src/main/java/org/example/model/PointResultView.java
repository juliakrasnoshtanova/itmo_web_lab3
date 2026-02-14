package org.example.model;

import java.io.Serializable;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;


public class PointResultView implements Serializable {
    private static final DateTimeFormatter TS_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final BigDecimal x;
    private final BigDecimal y;
    private final BigDecimal r;
    private final boolean hit;
    private final LocalDateTime createdAt;
    private final long elapsedNanos;

    public PointResultView(BigDecimal x, BigDecimal y, BigDecimal r, boolean hit, LocalDateTime createdAt, long elapsedNanos) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.hit = hit;
        this.createdAt = createdAt;
        this.elapsedNanos = elapsedNanos;
    }

    public BigDecimal getX() {
        return x;
    }

    public BigDecimal getY() {
        return y;
    }

    public BigDecimal getR() {
        return r;
    }

    public boolean isHit() {
        return hit;
    }

    public String getDisplayX() {
        return toDisplayNumber(x);
    }

    public String getDisplayY() {
        return toDisplayNumber(y);
    }

    public String getDisplayR() {
        return toDisplayNumber(r);
    }

    public String getCreatedAtDisplay() {
        return createdAt != null ? createdAt.format(TS_FORMATTER) : "";
    }

    public String getElapsedMsDisplay() {
        BigDecimal millis = BigDecimal.valueOf(elapsedNanos)
                .divide(BigDecimal.valueOf(1_000_000), 6, RoundingMode.HALF_UP)
                .stripTrailingZeros();
        return millis.toPlainString();
    }

    private static String toDisplayNumber(BigDecimal value) {
        if (value == null) {
            return "";
        }
        return value.stripTrailingZeros().toPlainString();
    }
}
