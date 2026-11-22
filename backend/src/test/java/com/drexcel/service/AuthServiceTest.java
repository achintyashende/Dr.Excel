package com.drexcel.service;

import com.drexcel.config.JwtUtils;
import com.drexcel.dto.ChangePasswordRequest;
import com.drexcel.dto.LoginRequest;
import com.drexcel.dto.LoginResponse;
import com.drexcel.entity.Doctor;
import com.drexcel.entity.User;
import com.drexcel.repository.DoctorRepository;
import com.drexcel.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private UserRepository userRepository;
    @Mock
    private DoctorRepository doctorRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtUtils jwtUtils;
    @Mock
    private AuditService auditService;

    @InjectMocks
    private AuthService authService;

    private User doctorUser;

    @BeforeEach
    void setUp() {
        doctorUser = User.builder()
                .id(10L)
                .username("dr.test")
                .passwordHash("encodedOldPassword")
                .role(User.Role.DOCTOR)
                .active(true)
                .mustChangePassword(true)
                .build();
    }

    @Test
    @DisplayName("Login returns mustChangePassword = true for first-time login")
    void testLoginWithMustChangePassword() {
        when(userRepository.findByUsername("dr.test")).thenReturn(Optional.of(doctorUser));
        when(jwtUtils.generateToken("dr.test")).thenReturn("mock-jwt-token");
        when(doctorRepository.findByUserId(10L)).thenReturn(Optional.of(
                Doctor.builder().id(1L).name("DR. TEST").build()
        ));

        LoginRequest request = new LoginRequest("dr.test", "Doctor@123");
        LoginResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("dr.test", response.username());
        assertTrue(response.mustChangePassword());
        assertEquals("mock-jwt-token", response.token());
        assertEquals("DR. TEST", response.doctorName());
    }

    @Test
    @DisplayName("Changing password clears mustChangePassword flag to false")
    void testChangePasswordClearsMustChangePasswordFlag() {
        when(userRepository.findByUsername("dr.test")).thenReturn(Optional.of(doctorUser));
        when(passwordEncoder.matches("Doctor@123", "encodedOldPassword")).thenReturn(true);
        when(passwordEncoder.encode("NewSecret@456")).thenReturn("encodedNewPassword");

        ChangePasswordRequest request = new ChangePasswordRequest("Doctor@123", "NewSecret@456");
        authService.changePassword("dr.test", request);

        assertFalse(doctorUser.getMustChangePassword(), "mustChangePassword should be cleared to false");
        assertEquals("encodedNewPassword", doctorUser.getPasswordHash());
        verify(userRepository).save(doctorUser);
        verify(auditService).log(eq(10L), eq("CHANGE_PASSWORD"), eq("USER"), eq(10L), anyString());
    }

    @Test
    @DisplayName("Changing password throws BadCredentialsException when current password does not match")
    void testChangePasswordBadCredentials() {
        when(userRepository.findByUsername("dr.test")).thenReturn(Optional.of(doctorUser));
        when(passwordEncoder.matches("WrongPassword", "encodedOldPassword")).thenReturn(false);

        ChangePasswordRequest request = new ChangePasswordRequest("WrongPassword", "NewSecret@456");
        assertThrows(BadCredentialsException.class, () -> authService.changePassword("dr.test", request));
        verify(userRepository, never()).save(any());
    }
}
