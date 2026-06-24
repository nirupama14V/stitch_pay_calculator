package com.stitchtrack.controller;

import com.stitchtrack.dto.DashboardResponse.Summary;
import com.stitchtrack.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public Summary getSummary() {
        return dashboardService.getSummary();
    }
}
