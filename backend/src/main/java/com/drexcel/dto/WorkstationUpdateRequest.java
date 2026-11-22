package com.drexcel.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkstationUpdateRequest {
    private String doctorName;
    private Long userId;
    private Boolean isVacant;
    private String deputedTo;
}
