package com.shashwat.portfolio.dto;

import java.time.Instant;

public record ResumeInfo(boolean available, String fileName, long sizeBytes, Instant uploadedAt) {}
