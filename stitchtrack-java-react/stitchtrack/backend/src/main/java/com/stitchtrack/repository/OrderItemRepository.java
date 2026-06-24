package com.stitchtrack.repository;

import com.stitchtrack.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    @Query("SELECT oi.garment.name AS garmentName, COUNT(oi) AS orderCount " +
           "FROM OrderItem oi GROUP BY oi.garment.name ORDER BY orderCount DESC")
    List<Object[]> findTopGarments();
}
