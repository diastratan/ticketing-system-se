package com.smd.ticketing.api;

import com.smd.ticketing.api.dto.PlantDto;
import com.smd.ticketing.service.PlantService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/plants")
public class PlantController {

  private final PlantService plantService;

  public PlantController(PlantService plantService) {
    this.plantService = plantService;
  }

  @GetMapping
  public List<PlantDto> getPlants() {
    return plantService.getPlants();
  }
}
