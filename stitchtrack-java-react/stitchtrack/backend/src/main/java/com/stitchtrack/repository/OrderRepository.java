package com.stitchtrack.repository;

import com.stitchtrack.entity.Order;
import com.stitchtrack.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByStatus(OrderStatus status);

    List<Order> findByDeliveryDate(LocalDate date);

    @Query("SELECT o FROM Order o WHERE LOWER(o.customer.name) LIKE LOWER(CONCAT('%', :term, '%')) " +
           "OR o.customer.phone LIKE CONCAT('%', :term, '%')")
    List<Order> searchByCustomer(String term);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o")
    Double sumTotalRevenue();

    @Query("SELECT COALESCE(SUM(o.advancePaid), 0) FROM Order o")
    Double sumAdvanceReceived();

    @Query("SELECT COALESCE(SUM(o.remainingBalance), 0) FROM Order o")
    Double sumPendingPayments();

    long countByStatus(OrderStatus status);
}
