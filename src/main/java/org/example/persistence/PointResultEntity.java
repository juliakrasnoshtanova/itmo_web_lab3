package org.example.persistence;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "point_results")
public class PointResultEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "x_value", nullable = false, precision = 200, scale = 100)
    private BigDecimal xValue;

    @Column(name = "y_value", nullable = false, precision = 200, scale = 100)
    private BigDecimal yValue;

    @Column(name = "r_value", nullable = false, precision = 200, scale = 100)
    private BigDecimal rValue;

    @Column(name = "hit", nullable = false)
    private boolean hit;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "elapsed_nanos", nullable = false)
    private long elapsedNanos;

    public BigDecimal getXValue() {
        return xValue;
    }

    public void setXValue(BigDecimal xValue) {
        this.xValue = xValue;
    }

    public BigDecimal getYValue() {
        return yValue;
    }

    public void setYValue(BigDecimal yValue) {
        this.yValue = yValue;
    }

    public BigDecimal getRValue() {
        return rValue;
    }

    public void setRValue(BigDecimal rValue) {
        this.rValue = rValue;
    }

    public boolean isHit() {
        return hit;
    }

    public void setHit(boolean hit) {
        this.hit = hit;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public long getElapsedNanos() {
        return elapsedNanos;
    }

    public void setElapsedNanos(long elapsedNanos) {
        this.elapsedNanos = elapsedNanos;
    }
}
