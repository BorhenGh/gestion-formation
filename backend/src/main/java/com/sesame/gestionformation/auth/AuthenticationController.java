package com.sesame.gestionformation.auth;

import com.sesame.gestionformation.dao.UtilisateurRepository;
import com.sesame.gestionformation.exception.InvalidEntityException;
import com.sesame.gestionformation.model.Utilisateur;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;


@RestController
@RequestMapping("/api/v1/auth")


public class AuthenticationController {
    private final UtilisateurRepository repository;
    private final AuthenticationService service;
@Autowired
    public AuthenticationController(UtilisateurRepository repository, AuthenticationService service) {
        this.repository = repository;
        this.service = service;
    }

    @GetMapping("/current-user")

    public ResponseEntity<Utilisateur> getCurrentUser() {
        Utilisateur user = service.getCurrentUser();
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(user);

    }


    @PostMapping("/register")
    public ResponseEntity<AuthenticationResponse> register(
            @RequestBody RegisterRequest request
    ) {
        if (isBlank(request.getEmail()) || isBlank(request.getPassword())) {
            // 400 au lieu d'une erreur 500 dans l'encodeur de mot de passe.
            throw new InvalidEntityException("L'email et le mot de passe sont obligatoires");
        }
        if (repository.existsByEmail(request.getEmail())) {
            // 409 : un compte existe déjà avec cet email (c'était une RuntimeException, donc une erreur 500).
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        return ResponseEntity.ok(service.register(request));
    }

    @PostMapping("/authenticate")
    public ResponseEntity<AuthenticationResponse> authenticate(
            @RequestBody AuthenticationRequest request
    ) {
        try {
            return ResponseEntity.ok(service.authenticate(request));
        } catch (AuthenticationException e) {
            // Email ou mot de passe incorrect : 401 (sans ce bloc, Spring Security répondait 403).
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @PostMapping("/refresh-token")
    public void refreshToken(
            HttpServletRequest request,
            HttpServletResponse response
    ) throws IOException {
        service.refreshToken(request, response);
    }

    private static boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

}
