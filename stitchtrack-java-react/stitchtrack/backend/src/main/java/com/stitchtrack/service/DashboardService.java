package com.stitchtrack.service;

import com.stitchtrack.dto.DashboardResponse.Summary;
import com.stitchtrack.dto.DashboardResponse.TopGarment;
import com.stitchtrack.dto.DashboardResponse.WeeklyPoint;
import com.stitchtrack.entity.Order;
import com.stitchtrack.entity.OrderStatus;
import com.stitchtrack.repository.OrderItemRepository;
import com.stitchtrack.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.WeekFields;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    public Summary getSummary() {
        List<Order> allOrders = orderRepository.findAll();

        long total = allOrders.size();
        long completed = orderRepository.countByStatus(OrderStatus.COMPLETE);
        long incomplete = orderRepository.countByStatus(OrderStatus.INCOMPLETE);
        long todaysDeliveries = orderRepository.findByDeliveryDate(LocalDate.now()).size();

        double revenue = orderRepository.sumTotalRevenue();
        double advanceReceived = orderRepository.sumAdvanceReceived();
        double pending = orderRepository.sumPendingPayments();

        List<WeeklyPoint> weeklyOrders = buildWeeklyOrders(allOrders);
        List<TopGarment> topGarments = orderItemRepository.findTopGarments().stream()
                .limit(5)
                .map(row -> new TopGarment((String) row[0], (Long) row[1]))
                .collect(Collectors.toList());

        return new Summary(total, completed, incomplete, todaysDeliveries,
                revenue, advanceReceived, pending, weeklyOrders, topGarments);
    }

    private List<WeeklyPoint> buildWeeklyOrders(List<Order> orders) {
        WeekFields weekFields = WeekFields.ISO;
        DateTimeFormatter labelFormat = DateTimeFormatter.ofPattern("MMM d");

        Map<Integer, List<Order>> byWeek = orders.stream()
                .collect(Collectors.groupingBy(o -> o.getOrderDate().get(weekFields.weekOfWeekBasedYear())));

        TreeMap<Integer, List<Order>> sorted = new TreeMap<>(byWeek);

        return sorted.entrySet().stream()
                .map(entry -> {
                    List<Order> weekOrders = entry.getValue();
                    LocalDate weekStart = weekOrders.stream()
                            .map(Order::getOrderDate)
                            .min(Comparator.naturalOrder())
                            .orElse(LocalDate.now());
                    double weekRevenue = weekOrders.stream().mapToDouble(Order::getTotalAmount).sum();
                    return new WeeklyPoint(weekStart.format(labelFormat), weekOrders.size(), weekRevenue);
                })
                .collect(Collectors.toList());
    }
}
