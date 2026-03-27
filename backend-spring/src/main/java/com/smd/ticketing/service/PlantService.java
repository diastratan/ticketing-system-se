package com.smd.ticketing.service;

import com.smd.ticketing.api.dto.PlantDto;
import com.smd.ticketing.repository.PlantRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PlantService {

  private final PlantRepository plantRepository;

  public PlantService(PlantRepository plantRepository) {
    this.plantRepository = plantRepository;
  }

  public List<PlantDto> getPlants() {
    return plantRepository.findAll().stream()
        .map(plant -> new PlantDto(plant.getId(), plant.getCode(), plant.getName()))
        .toList();
  }
}
