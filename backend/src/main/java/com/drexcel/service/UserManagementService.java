package com.drexcel.service;

import com.drexcel.dto.UserCreateRequest;
import com.drexcel.dto.UserResponse;
import com.drexcel.dto.WorkstationResponse;
import com.drexcel.dto.WorkstationUpdateRequest;
import com.drexcel.entity.Doctor;
import com.drexcel.entity.ReportingPeriod;
import com.drexcel.entity.User;
import com.drexcel.exception.ResourceNotFoundException;
import com.drexcel.repository.DoctorRepository;
import com.drexcel.repository.ReportingPeriodRepository;
import com.drexcel.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserManagementService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final ReportingPeriodRepository reportingPeriodRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<UserResponse> listUsers() {
        return userRepository.findAll().stream().map(u -> {
            Doctor doc = doctorRepository.findByUserId(u.getId()).orElse(null);
            return new UserResponse(
                    u.getId(),
                    u.getUsername(),
                    u.getRole().name(),
                    Boolean.TRUE.equals(u.getActive()),
                    doc != null ? doc.getId() : null,
                    doc != null ? doc.getName() : null,
                    doc != null ? doc.getWorkingStation() : null,
                    doc != null ? doc.getBlock() : null,
                    doc != null ? doc.getFacilityType() : null,
                    Boolean.TRUE.equals(u.getMustChangePassword()),
                    u.getCreatedAt());
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<WorkstationResponse> listWorkstations() {
        return doctorRepository.findAllByOrderByDisplayOrder().stream().map(doc -> {
            User user = doc.getUser();
            return new WorkstationResponse(
                    doc.getId(),
                    doc.getDisplayOrder(),
                    doc.getWorkingStation(),
                    doc.getBlock(),
                    doc.getFacilityType(),
                    doc.getName(),
                    user != null ? user.getId() : null,
                    user != null ? user.getUsername() : null,
                    Boolean.TRUE.equals(doc.getIsVacant()),
                    doc.getDeputedTo());
        }).collect(Collectors.toList());
    }

    @Transactional
    public WorkstationResponse updateWorkstation(Long id, WorkstationUpdateRequest req) {
        Doctor doc = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Workstation/Doctor not found: " + id));

        if (req.getDoctorName() != null && !req.getDoctorName().isBlank()) {
            doc.setName(req.getDoctorName().trim());
        }

        if (req.getIsVacant() != null) {
            doc.setIsVacant(req.getIsVacant());
            if (Boolean.TRUE.equals(req.getIsVacant())) {
                doc.setUser(null);
            }
        }

        if (req.getDeputedTo() != null) {
            doc.setDeputedTo(req.getDeputedTo().trim().isEmpty() ? null : req.getDeputedTo().trim());
        }

        final Long targetDocId = doc.getId();
        if (req.getUserId() != null) {
            if (req.getUserId() <= 0) {
                doc.setUser(null);
            } else {
                User user = userRepository.findById(req.getUserId())
                        .orElseThrow(() -> new ResourceNotFoundException("User not found: " + req.getUserId()));

                // Unlink from other workstation if assigned
                doctorRepository.findByUserId(user.getId()).ifPresent(otherDoc -> {
                    if (!otherDoc.getId().equals(targetDocId)) {
                        otherDoc.setUser(null);
                        doctorRepository.save(otherDoc);
                    }
                });

                doc.setUser(user);
                doc.setIsVacant(false);
            }
        }

        doc = doctorRepository.save(doc);
        auditService.log(doc.getId(), "UPDATE_WORKSTATION", "DOCTOR", doc.getId(),
                "Updated doctor assignment for " + doc.getWorkingStation() + ": " + doc.getName());

        User user = doc.getUser();
        return new WorkstationResponse(
                doc.getId(),
                doc.getDisplayOrder(),
                doc.getWorkingStation(),
                doc.getBlock(),
                doc.getFacilityType(),
                doc.getName(),
                user != null ? user.getId() : null,
                user != null ? user.getUsername() : null,
                Boolean.TRUE.equals(doc.getIsVacant()),
                doc.getDeputedTo());
    }

    @Transactional
    public UserResponse createUser(UserCreateRequest req) {
        if (userRepository.existsByUsername(req.getUsername())) {
            throw new IllegalStateException("Username already taken: " + req.getUsername());
        }

        User user = User.builder()
                .username(req.getUsername())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .role(User.Role.valueOf(req.getRole()))
                .active(true)
                .mustChangePassword(true)
                .build();
        user = userRepository.save(user);

        Doctor doctor = null;
        if (User.Role.DOCTOR.name().equals(req.getRole())) {
            if (req.getWorkstationId() != null) {
                doctor = doctorRepository.findById(req.getWorkstationId()).orElse(null);
            } else if (req.getWorkingStation() != null && !req.getWorkingStation().isBlank()) {
                doctor = doctorRepository.findAllByOrderByDisplayOrder().stream()
                        .filter(d -> d.getWorkingStation().equalsIgnoreCase(req.getWorkingStation().trim()))
                        .findFirst()
                        .orElse(null);
            }

            if (doctor != null) {
                doctor.setUser(user);
                if (req.getDoctorName() != null && !req.getDoctorName().isBlank()) {
                    doctor.setName(req.getDoctorName().trim());
                }
                doctor.setIsVacant(false);
                doctor = doctorRepository.save(doctor);
            } else if (req.getDoctorName() != null && !req.getDoctorName().isBlank()) {
                int nextOrder = (int) doctorRepository.count() + 1;
                doctor = Doctor.builder()
                        .user(user)
                        .name(req.getDoctorName())
                        .workingStation(req.getWorkingStation() != null ? req.getWorkingStation() : "HQ")
                        .block(req.getBlock())
                        .facilityType(req.getFacilityType())
                        .displayOrder(nextOrder)
                        .isVacant(false)
                        .build();
                doctor = doctorRepository.save(doctor);
            }
        }

        auditService.log(user.getId(), "CREATE_USER", "USER", user.getId(), "Created user " + user.getUsername());

        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getRole().name(),
                true,
                doctor != null ? doctor.getId() : null,
                doctor != null ? doctor.getName() : null,
                doctor != null ? doctor.getWorkingStation() : null,
                doctor != null ? doctor.getBlock() : null,
                doctor != null ? doctor.getFacilityType() : null,
                true,
                user.getCreatedAt()
        );
    }

    @Transactional
    public UserResponse updateUser(Long id, UserCreateRequest req) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));

        if (req.getRole() != null) {
            user.setRole(User.Role.valueOf(req.getRole()));
        }
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        }
        userRepository.save(user);

        Doctor currentDoctor = doctorRepository.findByUserId(id).orElse(null);
        Doctor targetDoctor = null;

        if (req.getWorkstationId() != null) {
            targetDoctor = doctorRepository.findById(req.getWorkstationId()).orElse(null);
        } else if (req.getWorkingStation() != null && !req.getWorkingStation().isBlank()) {
            targetDoctor = doctorRepository.findAllByOrderByDisplayOrder().stream()
                    .filter(d -> d.getWorkingStation().equalsIgnoreCase(req.getWorkingStation().trim()))
                    .findFirst()
                    .orElse(null);
        }

        if (targetDoctor != null) {
            if (currentDoctor != null && !currentDoctor.getId().equals(targetDoctor.getId())) {
                currentDoctor.setUser(null);
                doctorRepository.save(currentDoctor);
            }
            targetDoctor.setUser(user);
            if (req.getDoctorName() != null && !req.getDoctorName().isBlank()) {
                targetDoctor.setName(req.getDoctorName().trim());
            }
            targetDoctor.setIsVacant(false);
            currentDoctor = doctorRepository.save(targetDoctor);
        } else if (currentDoctor != null) {
            if (req.getDoctorName() != null && !req.getDoctorName().isBlank()) {
                currentDoctor.setName(req.getDoctorName().trim());
            }
            if (req.getBlock() != null) currentDoctor.setBlock(req.getBlock());
            if (req.getFacilityType() != null) currentDoctor.setFacilityType(req.getFacilityType());
            currentDoctor = doctorRepository.save(currentDoctor);
        }

        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getRole().name(),
                Boolean.TRUE.equals(user.getActive()),
                currentDoctor != null ? currentDoctor.getId() : null,
                currentDoctor != null ? currentDoctor.getName() : null,
                currentDoctor != null ? currentDoctor.getWorkingStation() : null,
                currentDoctor != null ? currentDoctor.getBlock() : null,
                currentDoctor != null ? currentDoctor.getFacilityType() : null,
                Boolean.TRUE.equals(user.getMustChangePassword()),
                user.getCreatedAt()
        );
    }

    @Transactional
    public void deactivateUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        user.setActive(false);
        userRepository.save(user);
        auditService.log(id, "DEACTIVATE_USER", "USER", id, "Account deactivated");
    }

    @Transactional
    public void activateUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        user.setActive(true);
        userRepository.save(user);
        auditService.log(id, "ACTIVATE_USER", "USER", id, "Account reactivated / unblocked");
    }

    @Transactional
    public void resetPassword(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        user.setPasswordHash(passwordEncoder.encode("Doctor@123"));
        user.setMustChangePassword(true);
        userRepository.save(user);
        auditService.log(id, "RESET_PASSWORD", "USER", id,
                "Password reset by admin to default Doctor@123. Required to change on next login.");
    }

    @Transactional(readOnly = true)
    public List<ReportingPeriod> listPeriods() {
        return reportingPeriodRepository.findAll();
    }

    @Transactional
    public ReportingPeriod createPeriod(int month, int year) {
        // Enforce single active month: close any other currently open periods
        List<ReportingPeriod> openPeriods = reportingPeriodRepository.findByStatus(ReportingPeriod.PeriodStatus.OPEN);
        for (ReportingPeriod p : openPeriods) {
            if (!(p.getMonth() == month && p.getYear() == year)) {
                p.setStatus(ReportingPeriod.PeriodStatus.CLOSED);
                p.setCloseDate(LocalDate.now());
                reportingPeriodRepository.save(p);
            }
        }

        ReportingPeriod period = reportingPeriodRepository.findByMonthAndYear(month, year)
                .orElseGet(() -> ReportingPeriod.builder()
                        .month(month)
                        .year(year)
                        .openDate(LocalDate.of(year, month, 1))
                        .build());
        period.setStatus(ReportingPeriod.PeriodStatus.OPEN);
        period.setCloseDate(null);
        return reportingPeriodRepository.save(period);
    }

    @Transactional
    public ReportingPeriod closePeriod(Long id) {
        ReportingPeriod period = reportingPeriodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Period not found: " + id));
        period.setStatus(ReportingPeriod.PeriodStatus.CLOSED);
        period.setCloseDate(LocalDate.now());
        return reportingPeriodRepository.save(period);
    }

    @Transactional
    public ReportingPeriod reopenPeriod(Long id) {
        ReportingPeriod period = reportingPeriodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Period not found: " + id));

        // Enforce single active month: close any other currently open periods
        List<ReportingPeriod> openPeriods = reportingPeriodRepository.findByStatus(ReportingPeriod.PeriodStatus.OPEN);
        for (ReportingPeriod p : openPeriods) {
            if (!p.getId().equals(id)) {
                p.setStatus(ReportingPeriod.PeriodStatus.CLOSED);
                p.setCloseDate(LocalDate.now());
                reportingPeriodRepository.save(p);
            }
        }

        period.setStatus(ReportingPeriod.PeriodStatus.OPEN);
        period.setCloseDate(null);
        return reportingPeriodRepository.save(period);
    }
}
