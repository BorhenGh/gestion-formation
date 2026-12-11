package com.sesame.gestionformation.services.impl;

import com.sesame.gestionformation.dao.UtilisateurRepository;
import com.sesame.gestionformation.dto.UtilisateurDto;
import com.sesame.gestionformation.model.Utilisateur;
import com.sesame.gestionformation.services.DemandeFormationService;
import com.sesame.gestionformation.services.UtilisateurService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Slf4j
public class UtilisateurServiceImpl implements UtilisateurService {
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private DemandeFormationService demandeFormationService;
    @Autowired
    public UtilisateurServiceImpl(UtilisateurRepository utilisateurRepository){
        this.utilisateurRepository=utilisateurRepository;
    }
    @Override
    public Utilisateur save(Utilisateur user) {
        // Création : mot de passe haché comme à l'inscription (il était enregistré en clair).
        if (user.getPassword() != null && !user.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        return utilisateurRepository.save(user);
    }

    @Override
    public Optional<Utilisateur> findById(Integer id) {
        if (id == null) {
            log.error("Id de utilisateur est nulle");
        }

        Optional<Utilisateur> user = utilisateurRepository.findById(id);
        return user;
    }
    @Override
    public List<Utilisateur> findAll(){

        return utilisateurRepository.findAll();
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        if (id==null){
            log.error("User que vous voulez supprimé avec cette ID est n'est pas existe dans la base ");
            return;
        }
        // Si le compte est un collaborateur, ses demandes validées rendent leur place avant d'être supprimées avec lui.
        demandeFormationService.libererPlacesDuCollaborateur(id);
        utilisateurRepository.deleteById(id);

    }
}
