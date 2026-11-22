package com.drexcel.service;

import com.drexcel.dto.UserCreateRequest;
import com.drexcel.dto.UserResponse;
import com.drexcel.entity.User;
import com.drexcel.repository.DoctorRepository;
import com.drexcel.repository.ReportingPeriodRepository;
import com.drexcel.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserManagementServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private DoctorRepository doctorRepository;
    @Mock
    private ReportingPeriodRepository reportingPeriodRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuditService auditService;

    @InjectMocks
    private UserManagementService userManagementService;

    @Test
    @DisplayName("Admin creating a new user sets mustChangePassword to true")
    void testCreateUserSetsMustChangePassword() {
        when(userRepository.existsByUsername("new.doc")).thenReturn(false);
        when(passwordEncoder.encode("Init@123")).thenReturn("encodedInit");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(25L);
            return u;
        });

        UserCreateRequest req = new UserCreateRequest(
                "new.doc",
                "Init@123",
                "DOCTOR",
                "DR. NEW",
                "PHC TEST",
                "TEST BLOCK",
                "PHC"
        );

        UserResponse res = userManagementService.createUser(req);

        assertNotNull(res);
        assertTrue(res.mustChangePassword(), "New user should require password change on first login");

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        assertTrue(captor.getValue().getMustChangePassword());
    }

    @Test
    @DisplayName("Admin resetting user password sets mustChangePassword to true")
    void testResetPasswordSetsMustChangePassword() {
        User user = User.builder()
                .id(15L)
                .username("existing.doc")
                .passwordHash("oldHash")
                .mustChangePassword(false)
                .build();

        when(userRepository.findById(15L)).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("Doctor@123")).thenReturn("encodedDefault");

        userManagementService.resetPassword(15L);

        assertTrue(user.getMustChangePassword(), "Resetting password must require change on next login");
        assertEquals("encodedDefault", user.getPasswordHash());
        verify(userRepository).save(user);
    }

    @Test
    @DisplayName("Admin can update doctor assignment for a fixed workstation")
    void testUpdateWorkstation() {
        com.drexcel.entity.Doctor workstation = com.drexcel.entity.Doctor.builder()
                .id(1L)
                .displayOrder(1)
                .workingStation("R.H DHAMNGAON RAILWAY")
                .block("DHAMGAON RLY")
                .facilityType("R.H")
                .name("KIRAN CHAVAN")
                .isVacant(false)
                .build();

        User newDocUser = User.builder()
                .id(100L)
                .username("new.doctor")
                .role(User.Role.DOCTOR)
                .active(true)
                .build();

        when(doctorRepository.findById(1L)).thenReturn(Optional.of(workstation));
        when(userRepository.findById(100L)).thenReturn(Optional.of(newDocUser));
        when(doctorRepository.findByUserId(100L)).thenReturn(Optional.empty());
        when(doctorRepository.save(any(com.drexcel.entity.Doctor.class))).thenAnswer(i -> i.getArgument(0));

        com.drexcel.dto.WorkstationUpdateRequest req = com.drexcel.dto.WorkstationUpdateRequest.builder()
                .doctorName("DR. RAJESH SHARMA")
                .userId(100L)
                .isVacant(false)
                .build();

        com.drexcel.dto.WorkstationResponse res = userManagementService.updateWorkstation(1L, req);

        assertNotNull(res);
        assertEquals(1, res.displayOrder());
        assertEquals("R.H DHAMNGAON RAILWAY", res.workingStation());
        assertEquals("DR. RAJESH SHARMA", res.doctorName());
        assertEquals(100L, res.userId());
        assertEquals("new.doctor", res.username());
        assertFalse(res.isVacant());
    }
}
