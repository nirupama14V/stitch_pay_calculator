package com.stitchtrack.repository;

import com.stitchtrack.entity.Garment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GarmentRepository extends JpaRepository<Garment, Long> {
    boolean existsByNameIgnoreCase(String name);
}
