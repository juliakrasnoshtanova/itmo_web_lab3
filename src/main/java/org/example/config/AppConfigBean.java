package org.example.config;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;


public class AppConfigBean implements Serializable { // так как session scoped

    private String studentName;
    private String groupNumber;
    private String variantNumber;

    private int minX;
    private int maxX;
    private int minY;
    private int maxY;


    private final List<String> allowedRValueStrings = new ArrayList<>();

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getGroupNumber() {
        return groupNumber;
    }

    public void setGroupNumber(String groupNumber) {
        this.groupNumber = groupNumber;
    }

    public String getVariantNumber() {
        return variantNumber;
    }

    public void setVariantNumber(String variantNumber) {
        this.variantNumber = variantNumber;
    }

    public int getMinX() {
        return minX;
    }

    public void setMinX(int minX) {
        this.minX = minX;
    }

    public int getMaxX() {
        return maxX;
    }

    public void setMaxX(int maxX) {
        this.maxX = maxX;
    }

    public int getMinY() {
        return minY;
    }

    public void setMinY(int minY) {
        this.minY = minY;
    }

    public int getMaxY() {
        return maxY;
    }

    public void setMaxY(int maxY) {
        this.maxY = maxY;
    }


    public void setAllowedRValueStrings(List<String> values) {
        this.allowedRValueStrings.clear();
        if (values == null || values.isEmpty()) {
            return;
        }
        for (String raw : values) {
            if (raw == null) {
                continue;
            }
            String s = raw.trim().replace(',', '.');
            if (!s.isEmpty()) {
                this.allowedRValueStrings.add(s);
            }
        }
    }

    public List<BigDecimal> getAllowedRValues() {
        if (allowedRValueStrings.isEmpty()) {
            return Collections.emptyList();
        }

        List<BigDecimal> parsed = new ArrayList<>(allowedRValueStrings.size());
        for (String raw : allowedRValueStrings) {
            try {
                parsed.add(new BigDecimal(raw));
            } catch (NumberFormatException ignored) {
            }
        }
        return parsed.isEmpty() ? Collections.emptyList() : parsed;
    }

    public List<String> getAllowedRValueStrings() {
        return allowedRValueStrings;
    }
}
