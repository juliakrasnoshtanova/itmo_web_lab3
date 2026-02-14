package org.example.jsf;

import java.math.BigDecimal;

public final class PointInput {
    private final BigDecimal x;
    private final BigDecimal y;
    private final BigDecimal r;
    private final String normalizedX;
    private final String normalizedY;
    private final String normalizedR;

    public PointInput(BigDecimal x, BigDecimal y, BigDecimal r,
                      String normalizedX, String normalizedY, String normalizedR) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.normalizedX = normalizedX;
        this.normalizedY = normalizedY;
        this.normalizedR = normalizedR;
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

    public String getNormalizedX() {
        return normalizedX;
    }

    public String getNormalizedY() {
        return normalizedY;
    }

    public String getNormalizedR() {
        return normalizedR;
    }
}
