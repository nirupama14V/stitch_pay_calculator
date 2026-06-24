package com.stitchtrack.controller;

import com.stitchtrack.dto.OrderRequests.CreateOrderRequest;
import com.stitchtrack.dto.OrderRequests.UpdatePaymentRequest;
import com.stitchtrack.dto.OrderRequests.UpdateStatusRequest;
import com.stitchtrack.entity.Order;
import com.stitchtrack.entity.OrderStatus;
import com.stitchtrack.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    public ResponseEntity<Order> create(@Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(request));
    }

    @GetMapping
    public List<Order> getAll(@RequestParam(required = false) String status,
                               @RequestParam(required = false) String search,
                               @RequestParam(required = false) Boolean todaysDeliveries) {
        if (Boolean.TRUE.equals(todaysDeliveries)) {
            return orderService.getTodaysDeliveries();
        }
        if (search != null && !search.isBlank()) {
            return orderService.search(search);
        }
        if (status != null && !status.isBlank()) {
            return orderService.getByStatus(OrderStatus.valueOf(status.toUpperCase()));
        }
        return orderService.getAll();
    }

    @GetMapping("/{id}")
    public Order getById(@PathVariable Long id) {
        return orderService.getById(id);
    }

    @PatchMapping("/{id}/payment")
    public Order updatePayment(@PathVariable Long id, @Valid @RequestBody UpdatePaymentRequest request) {
        return orderService.updatePayment(id, request.getAdvancePaid());
    }

    @PatchMapping("/{id}/status")
    public Order updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateStatusRequest request) {
        return orderService.updateStatus(id, OrderStatus.valueOf(request.getStatus().toUpperCase()));
    }

    @PatchMapping("/{id}/complete")
    public Order markComplete(@PathVariable Long id) {
        return orderService.markCompleteAndSettle(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        orderService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
