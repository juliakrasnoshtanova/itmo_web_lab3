package org.example.jsf;

import org.example.config.AppConfigBean;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;

public class PointInputValidatorBean {

    private AppConfigBean appConfig;

    public void setAppConfig(AppConfigBean appConfig) {
        this.appConfig = appConfig;
    }

    public PointInput parseAndValidate(String rawX, String rawY, String rawR) {
        BigDecimal x = parseDecimal(rawX, "X");
        BigDecimal y = parseDecimal(rawY, "Y");
        BigDecimal r = parseDecimal(rawR, "R");

        validateRange("X", x, BigDecimal.valueOf(appConfig.getMinX()), BigDecimal.valueOf(appConfig.getMaxX()));
        validateRange("Y", y, BigDecimal.valueOf(appConfig.getMinY()), BigDecimal.valueOf(appConfig.getMaxY()));
        validateRValue(r);

        return new PointInput(
                x, y, r,
                normalizeDecimalString(rawX),
                normalizeDecimalString(rawY),
                normalizeDecimalString(rawR)
        );
    }

    public List<String> getAllowedRValueStrings() {
        return appConfig.getAllowedRValueStrings();
    }

    private void validateRValue(BigDecimal r) {
        List<BigDecimal> allowed = appConfig.getAllowedRValues();
        for (BigDecimal v : allowed) {
            if (r.compareTo(v) == 0) {
                return;
            }
        }

        List<String> allowedStr = appConfig.getAllowedRValueStrings();
        throw new ValidationException("R должен быть одним из: " + String.join(", ", allowedStr) + ".");
    }

    private static BigDecimal parseDecimal(String raw, String fieldName) {
        if (isBlank(raw)) {
            throw new ValidationException(fieldName + " не может быть пустым.");
        }
        String normalized = normalizeDecimalString(raw);
        try {
            return new BigDecimal(normalized);
        } catch (NumberFormatException e) {
            throw new ValidationException(fieldName + " должен быть числом.");
        }
    }

    private static String normalizeDecimalString(String raw) {
        return raw == null ? "" : raw.trim().replace(',', '.');
    }

    private static boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private static void validateRange(String fieldName, BigDecimal value, BigDecimal min, BigDecimal max) {
        if (value.compareTo(min) < 0 || value.compareTo(max) > 0) {
            throw new ValidationException(fieldName + " должен быть в диапазоне [" + min.toPlainString() + "; "
                    + max.toPlainString() + "].");
        }
    }

    public static class ValidationException extends RuntimeException {
        public ValidationException(String message) {
            super(message);
        }
    }
}
