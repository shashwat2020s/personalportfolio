package com.shashwat.portfolio.dto;

import com.shashwat.portfolio.entity.Profile;
import jakarta.validation.constraints.NotBlank;

public record ProfileDto(
        Long id,
        @NotBlank String fullName,
        String headline,
        String roles,
        String tagline,
        String email,
        String phone,
        String location,
        String linkedinUrl,
        String githubUrl,
        String avatarUrl,
        boolean availableForWork,
        String accentTheme,
        /** Read-only: changes whenever a new photo is uploaded, null when there is none. */
        Long photoVersion
) {
    public static ProfileDto from(Profile p, Long photoVersion) {
        return new ProfileDto(p.getId(), p.getFullName(), p.getHeadline(), p.getRoles(), p.getTagline(),
                p.getEmail(), p.getPhone(), p.getLocation(), p.getLinkedinUrl(), p.getGithubUrl(),
                p.getAvatarUrl(), p.isAvailableForWork(),
                p.getAccentTheme() == null ? "aurora" : p.getAccentTheme(), photoVersion);
    }

    public void applyTo(Profile p) {
        p.setFullName(fullName);
        p.setHeadline(headline);
        p.setRoles(roles);
        p.setTagline(tagline);
        p.setEmail(email);
        p.setPhone(phone);
        p.setLocation(location);
        p.setLinkedinUrl(linkedinUrl);
        p.setGithubUrl(githubUrl);
        p.setAvatarUrl(avatarUrl);
        p.setAvailableForWork(availableForWork);
        p.setAccentTheme(accentTheme == null || accentTheme.isBlank() ? "aurora" : accentTheme);
    }
}
