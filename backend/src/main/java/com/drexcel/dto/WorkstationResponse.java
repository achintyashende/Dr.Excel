package com.drexcel.dto;

public record WorkstationResponse(
        Long id,
        int displayOrder,
        String workingStation,
        String block,
        String facilityType,
        String doctorName,
        Long userId,
        String username,
        boolean isVacant,
        String deputedTo
) {
}
