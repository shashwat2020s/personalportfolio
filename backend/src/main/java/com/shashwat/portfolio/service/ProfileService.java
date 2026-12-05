package com.shashwat.portfolio.service;

import com.shashwat.portfolio.dto.ProfileDto;
import com.shashwat.portfolio.entity.Profile;
import com.shashwat.portfolio.repository.ProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    private final ProfileRepository repository;
    private final PhotoService photoService;

    public ProfileService(ProfileRepository repository, PhotoService photoService) {
        this.repository = repository;
        this.photoService = photoService;
    }

    @Transactional(readOnly = true)
    public ProfileDto get() {
        return repository.findFirstByOrderByIdAsc().map(p -> ProfileDto.from(p, photoService.version()))
                .orElseThrow(() -> new NotFoundException("Profile not set up yet"));
    }

    @Transactional
    public ProfileDto update(ProfileDto dto) {
        Profile profile = repository.findFirstByOrderByIdAsc().orElseGet(Profile::new);
        dto.applyTo(profile);
        return ProfileDto.from(repository.save(profile), photoService.version());
    }
}
