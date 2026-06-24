package com.stitchtrack.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "garments")
@Getter
@Setter
@NoArgsConstructor
public class Garment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, unique = true)
    private String name; // e.g. Kurti, Blouse, Lehenga

    @NotNull
    @Positive
    @Column(nullable = false)
    private Double price;

    // Whether this is a "top" type garment (affects which measurement fields
    // the frontend shows: bust/shoulder/sleeve vs waist/hip/length)
    @Column(name = "garment_type")
    private String garmentType = "TOP"; // TOP or BOTTOM
}
