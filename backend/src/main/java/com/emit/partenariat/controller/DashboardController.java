package com.emit.partenariat.controller;

import com.emit.partenariat.dto.DashboardDtos.*;
import com.emit.partenariat.service.DashboardService;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
@Tag(name = "Tableau de bord Admin")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public DashboardResponse global() {
        return dashboardService.global();
    }

    @GetMapping("/projets-par-partenaire")
    public List<ProjetsPartenaireResponse> projetsParPartenaire() {
        return dashboardService.projetsParPartenaire();
    }
}
