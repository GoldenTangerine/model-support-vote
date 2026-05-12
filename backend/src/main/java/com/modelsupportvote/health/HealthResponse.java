package com.modelsupportvote.health;

import java.time.OffsetDateTime;

public record HealthResponse(String status, String service, OffsetDateTime checkedAt) {
}
