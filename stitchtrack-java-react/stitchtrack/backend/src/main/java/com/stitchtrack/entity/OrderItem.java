package com.stitchtrack.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "order_items")
@Getter
@Setter
@NoArgsConstructor
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "garment_id", nullable = false)
    private Garment garment;

    // Price snapshot at time of order (garment price may change later)
    @Column(nullable = false)
    private Double price;

    // ---- Measurements (all optional; frontend shows relevant subset) ----
    private Double bust;
    private Double waist;
    private Double hip;
    private Double shoulder;
    private Double sleeveLength;
    private Double length;
    private Double armhole;
    private Double neck;

    @Column(length = 500)
    private String notes;
}
