package com.sesame.gestionformation.services.impl;

import com.sesame.gestionformation.dao.CompetenceRepository;
import com.sesame.gestionformation.exception.EntityNotFoundException;
import com.sesame.gestionformation.exception.ErrorCodes;
import com.sesame.gestionformation.model.Collaborateur;
import com.sesame.gestionformation.model.Competence;
import com.sesame.gestionformation.services.ComptenceService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Slf4j
public class CompetenceServiceImpl implements ComptenceService {
    CompetenceRepository competenceRepository;
@Autowired
    public CompetenceServiceImpl(CompetenceRepository competenceRepository) {
        this.competenceRepository = competenceRepository;
    }

    public Competence save(Competence competence) {
    return  competenceRepository.save(competence);



    }

    @Override
    public Optional<Competence> findById(Long id) {
  return   competenceRepository.findById(id);
    }

    @Override
    public List<Competence> findAll() {
        return competenceRepository.findAll();
    }

    @Override
    public Competence updateComptence(Long id, Competence competence) {
    // Compétence inconnue : 404 (un Optional vide provoquait une erreur 500).
    Competence competence1= competenceRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Compétence non trouvée avec l'ID : " + id, ErrorCodes.Competence_Not_Found));
    competence1.setNom(competence.getNom());
    competence1.setLien(competence.getLien());
    competence1.setScore(competence.getScore());
        return competenceRepository.save(competence1);
    }

    @Override
    @Transactional
    public void delete(Long id) {
    if (id == null){
        log.error("id est null");
        return;
    }
    competenceRepository.findById(id).ifPresent(competence -> {
        // La compétence est d'abord retirée des collaborateurs qui la déclarent :
        // sans cela, la clé étrangère de collaborateur_competence fait échouer la suppression.
        if (competence.getCollaborateurs() != null) {
            for (Collaborateur collaborateur : competence.getCollaborateurs()) {
                collaborateur.getCompetences().remove(competence);
            }
        }
        competenceRepository.delete(competence);
    });

    }
}
