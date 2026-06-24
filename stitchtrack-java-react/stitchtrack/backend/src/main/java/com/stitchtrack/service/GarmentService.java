package com.stitchtrack.service;

import com.stitchtrack.entity.Garment;
import com.stitchtrack.repository.GarmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GarmentService {

    private final GarmentRepository garmentRepository;

    public List<Garment> getAll() {
        return garmentRepository.findAll();
    }

    public Garment create(Garment garment) {
        if (garmentRepository.existsByNameIgnoreCase(garment.getName())) {
            throw new IllegalArgumentException("A garment named '" + garment.getName() + "' already exists");
        }
        return garmentRepository.save(garment);
    }

    public Garment update(Long id, Garment updated) {
        Garment existing = garmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Garment not found: " + id));
        existing.setName(updated.getName());
        existing.setPrice(updated.getPrice());
        existing.setGarmentType(updated.getGarmentType());
        return garmentRepository.save(existing);
    }

    public void delete(Long id) {
        garmentRepository.deleteById(id);
    }
}
