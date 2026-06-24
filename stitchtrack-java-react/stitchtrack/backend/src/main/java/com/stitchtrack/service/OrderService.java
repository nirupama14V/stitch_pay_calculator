package com.stitchtrack.service;

import com.stitchtrack.dto.OrderRequests.CreateOrderRequest;
import com.stitchtrack.dto.OrderRequests.OrderItemRequest;
import com.stitchtrack.entity.*;
import com.stitchtrack.repository.CustomerRepository;
import com.stitchtrack.repository.GarmentRepository;
import com.stitchtrack.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final GarmentRepository garmentRepository;

    @Transactional
    public Order createOrder(CreateOrderRequest request) {
        Customer customer;
        if (request.getCustomerId() != null) {
            customer = customerRepository.findById(request.getCustomerId())
                    .orElseThrow(() -> new IllegalArgumentException("Customer not found: " + request.getCustomerId()));
        } else {
            if (request.getCustomerName() == null || request.getCustomerName().isBlank()) {
                throw new IllegalArgumentException("Customer name is required for a new customer");
            }
            customer = new Customer();
            customer.setName(request.getCustomerName());
            customer.setPhone(request.getCustomerPhone());
            customer.setAddress(request.getCustomerAddress());
            customer = customerRepository.save(customer);
        }

        Order order = new Order();
        order.setCustomer(customer);
        order.setDeliveryDate(request.getDeliveryDate());
        order.setAdvancePaid(request.getAdvancePaid());
        order.setStatus(OrderStatus.INCOMPLETE);

        for (OrderItemRequest itemReq : request.getItems()) {
            Garment garment = garmentRepository.findById(itemReq.getGarmentId())
                    .orElseThrow(() -> new IllegalArgumentException("Garment not found: " + itemReq.getGarmentId()));

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setGarment(garment);
            item.setPrice(garment.getPrice()); // snapshot price
            item.setBust(itemReq.getBust());
            item.setWaist(itemReq.getWaist());
            item.setHip(itemReq.getHip());
            item.setShoulder(itemReq.getShoulder());
            item.setSleeveLength(itemReq.getSleeveLength());
            item.setLength(itemReq.getLength());
            item.setArmhole(itemReq.getArmhole());
            item.setNeck(itemReq.getNeck());
            item.setNotes(itemReq.getNotes());

            order.getItems().add(item);
        }

        order.recalculateTotals();
        return orderRepository.save(order);
    }

    public List<Order> getAll() {
        return orderRepository.findAll();
    }

    public Order getById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));
    }

    public List<Order> getByStatus(OrderStatus status) {
        return orderRepository.findByStatus(status);
    }

    public List<Order> getTodaysDeliveries() {
        return orderRepository.findByDeliveryDate(java.time.LocalDate.now());
    }

    public List<Order> search(String term) {
        return orderRepository.searchByCustomer(term);
    }

    @Transactional
    public Order updatePayment(Long id, Double advancePaid) {
        Order order = getById(id);
        order.setAdvancePaid(advancePaid);
        order.recalculateTotals();
        return orderRepository.save(order);
    }

    @Transactional
    public Order updateStatus(Long id, OrderStatus status) {
        Order order = getById(id);
        order.setStatus(status);
        return orderRepository.save(order);
    }

    @Transactional
    public Order markCompleteAndSettle(Long id) {
        Order order = getById(id);
        order.setStatus(OrderStatus.COMPLETE);
        order.setAdvancePaid(order.getTotalAmount()); // full payment collected
        order.recalculateTotals();
        return orderRepository.save(order);
    }

    public void delete(Long id) {
        orderRepository.deleteById(id);
    }
}
