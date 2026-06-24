package com.stitchtrack.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;
import java.util.Map;

public class DashboardResponse {

    @Getter
    @Setter
    @AllArgsConstructor
    public static class Summary {
        private long totalOrders;
        private long completedOrders;
        private long incompleteOrders;
        private long todaysDeliveries;
        private double totalRevenue;
        private double totalAdvanceReceived;
        private double pendingPayments;
        private List<WeeklyPoint> weeklyOrders;
        private List<TopGarment> topGarments;
    }

    @Getter
    @Setter
    @AllArgsConstructor
    public static class WeeklyPoint {
        private String weekLabel;
        private long orderCount;
        private double revenue;
    }

    @Getter
    @Setter
    @AllArgsConstructor
    public static class TopGarment {
        private String name;
        private long count;
    }
}
