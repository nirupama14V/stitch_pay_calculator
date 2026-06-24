package com.stitchtrack.controller;

import com.stitchtrack.entity.Garment;
import com.stitchtrack.service.GarmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/garments")
@RequiredArgsConstructor
public class GarmentController {

    private final GarmentService garmentService;

    @GetMapping
    public List<Garment> getAll() {
        return garmentService.getAll();
    }

    @PostMapping
    public ResponseEntity<Garment> create(@Valid @RequestBody Garment garment) {
        return ResponseEntity.status(HttpStatus.CREATED).body(garmentService.create(garment));
    }

    @PutMapping("/{id}")
    public Garment update(@PathVariable Long id, @Valid @RequestBody Garment garment) {
        return garmentService.update(id, garment);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        garmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
