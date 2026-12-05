package com.shashwat.portfolio.dto;

import com.shashwat.portfolio.entity.ContactMessage;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class ContactDtos {
    private ContactDtos() {}

    public record ContactRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email @Size(max = 200) String email,
            @NotBlank @Size(max = 5000) String message) {}

    public record ContactMessageDto(Long id, String name, String email, String message, Instant createdAt, boolean seen) {
        public static ContactMessageDto from(ContactMessage m) {
            return new ContactMessageDto(m.getId(), m.getName(), m.getEmail(), m.getMessage(), m.getCreatedAt(), m.isSeen());
        }
    }
}
