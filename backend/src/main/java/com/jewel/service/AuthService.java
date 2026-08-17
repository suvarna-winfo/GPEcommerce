package com.jewel.service;

import com.jewel.dto.AuthResponseDTO;
import com.jewel.dto.LoginRequestDTO;
import com.jewel.dto.RegisterRequestDTO;
import com.jewel.entity.Customer;
import com.jewel.exception.BusinessRuleException;
import com.jewel.repository.CustomerRepository;
import com.jewel.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponseDTO register(RegisterRequestDTO request) {
        if (customerRepository.existsByEmail(request.email())) {
            throw new BusinessRuleException("An account with this email already exists");
        }
        Customer customer = Customer.builder()
                .name(request.name())
                .email(request.email())
                .phone(request.phone())
                .passwordHash(passwordEncoder.encode(request.password()))
                .build();
        Customer saved = customerRepository.save(customer);
        String token = jwtService.generateAccessToken(saved.getId().toString(), saved.getEmail());
        return new AuthResponseDTO(token, "Bearer", new AuthResponseDTO.UUIDHolder(saved.getId().toString()));
    }

    public AuthResponseDTO login(LoginRequestDTO request) {
        Customer customer = customerRepository.findByEmail(request.email())
                .orElseThrow(() -> new BusinessRuleException("Invalid email or password"));
        if (!passwordEncoder.matches(request.password(), customer.getPasswordHash())) {
            throw new BusinessRuleException("Invalid email or password");
        }
        String token = jwtService.generateAccessToken(customer.getId().toString(), customer.getEmail());
        return new AuthResponseDTO(token, "Bearer", new AuthResponseDTO.UUIDHolder(customer.getId().toString()));
    }
}
