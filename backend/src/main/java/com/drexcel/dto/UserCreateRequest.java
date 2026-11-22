package com.drexcel.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

/**
 * Request DTO for creating a new user with an associated doctor profile.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserCreateRequest {

    @NotBlank(message = "Username is required")
    private String username;

    @NotBlank(message = "Password is required")
    private String password;

    @NotBlank(message = "Role is required")
    private String role;

    private String doctorName;
    private Long workstationId;
    private String workingStation;
    private String block;
    private String facilityType;

    public UserCreateRequest(String username, String password, String role, String doctorName, String workingStation, String block, String facilityType) {
        this.username = username;
        this.password = password;
        this.role = role;
        this.doctorName = doctorName;
        this.workingStation = workingStation;
        this.block = block;
        this.facilityType = facilityType;
    }
}
