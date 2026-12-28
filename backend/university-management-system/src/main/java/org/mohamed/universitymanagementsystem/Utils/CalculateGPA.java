package org.mohamed.universitymanagementsystem.Utils;

import org.mohamed.universitymanagementsystem.Domain.Entities.Enrollment;
import org.mohamed.universitymanagementsystem.Domain.Entities.EnrollmentStatus;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

public class CalculateGPA {

    public static String calculateGradeLetter(BigDecimal grade) {
        if (grade.compareTo(BigDecimal.valueOf(90)) >= 0) {
            return "A";
        } else if (grade.compareTo(BigDecimal.valueOf(85)) >= 0) {
            return "A-";
        } else if (grade.compareTo(BigDecimal.valueOf(80)) >= 0) {
            return "B+";
        } else if (grade.compareTo(BigDecimal.valueOf(75)) >= 0) {
            return "B";
        } else if (grade.compareTo(BigDecimal.valueOf(70)) >= 0) {
            return "B-";
        } else if (grade.compareTo(BigDecimal.valueOf(65)) >= 0) {
            return "C+";
        } else if (grade.compareTo(BigDecimal.valueOf(60)) >= 0) {
            return "C";
        } else if (grade.compareTo(BigDecimal.valueOf(56)) >= 0) {
            return "C-";
        } else if (grade.compareTo(BigDecimal.valueOf(53)) >= 0) {
            return "D+";
        } else if (grade.compareTo(BigDecimal.valueOf(50)) >= 0) {
            return "D";
        } else {
            return "F";
        }
    }

    public static BigDecimal calculateGradePoints(String letterGrade) {
        return switch (letterGrade) {
            case "A"  -> BigDecimal.valueOf(4.00);
            case "A-" -> BigDecimal.valueOf(3.67);
            case "B+" -> BigDecimal.valueOf(3.33);
            case "B"  -> BigDecimal.valueOf(3.00);
            case "B-" -> BigDecimal.valueOf(2.67);
            case "C+" -> BigDecimal.valueOf(2.33);
            case "C"  -> BigDecimal.valueOf(2.00);
            case "C-" -> BigDecimal.valueOf(1.67);
            case "D+" -> BigDecimal.valueOf(1.33);
            case "D"  -> BigDecimal.valueOf(1.00);
            default   -> BigDecimal.ZERO; // F
        };
    }

    public static BigDecimal calculateCGPA(List<Enrollment> enrollments) {
        if (enrollments == null || enrollments.isEmpty()) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        BigDecimal totalPoints = BigDecimal.ZERO;
        int totalCredits = 0;

        for (Enrollment enrollment : enrollments) {
            if (enrollment == null
                    || enrollment.getStatus() == EnrollmentStatus.DROPPED
                    || enrollment.getGradePoints() == null
                    || enrollment.getCourse() == null
                    || enrollment.getCourse().getCreditHours() == null) {
                continue;
            }

            int credits = enrollment.getCourse().getCreditHours();
            BigDecimal points = enrollment.getGradePoints();

            totalPoints = totalPoints.add(points.multiply(BigDecimal.valueOf(credits)));
            totalCredits += credits;
        }

        if (totalCredits == 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        return totalPoints.divide(BigDecimal.valueOf(totalCredits), 2, RoundingMode.HALF_UP);
    }

}
