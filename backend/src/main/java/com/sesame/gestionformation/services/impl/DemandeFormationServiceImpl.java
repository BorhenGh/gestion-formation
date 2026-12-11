package com.sesame.gestionformation.services.impl;

import com.sesame.gestionformation.dao.CollaborateurRepository;
import com.sesame.gestionformation.dao.DemandeFormationRepository;
import com.sesame.gestionformation.dao.FormationRepository;
import com.sesame.gestionformation.exception.EntityNotFoundException;
import com.sesame.gestionformation.exception.ErrorCodes;
import com.sesame.gestionformation.exception.InvalidEntityException;
import com.sesame.gestionformation.model.Collaborateur;
import com.sesame.gestionformation.model.DemandeFormation;
import com.sesame.gestionformation.model.EtatDemande;
import com.sesame.gestionformation.model.Formation;
import com.sesame.gestionformation.services.DemandeFormationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Optional;
@Service
@Slf4j
public class DemandeFormationServiceImpl implements DemandeFormationService {
    @Autowired
    private DemandeFormationRepository demandeFormationRepository;
    @Autowired
    private FormationRepository formationRepository;
    @Autowired
    private final CollaborateurRepository collaborateurRepository;

@Autowired
    public DemandeFormationServiceImpl(DemandeFormationRepository demandeFormationRepository, CollaborateurRepository collaborateurRepository) {
        this.demandeFormationRepository = demandeFormationRepository;
    this.collaborateurRepository = collaborateurRepository;
}
    public DemandeFormation createDemandeFormation(DemandeFormation demandeFormation) {
        if (demandeFormation.getIddemande() != null) {
            throw new InvalidEntityException("ID de demande de formation déjà défini", ErrorCodes.DemandeFormation_Not_Valid);
        }
        Formation formation = demandeFormation.getFormation();
        Collaborateur collaborateur = demandeFormation.getCollaborateur();

        // Les identifiants sont vérifiés avant l'accès à la base : findById(null) lèverait une erreur 500.
        if (formation != null && formation.getIdformation() != null
                && collaborateur != null && collaborateur.getId_user() != null) {
            Formation formationEnBase = formationRepository.findById(formation.getIdformation()).orElse(null);
            Collaborateur collaborateur1 = collaborateurRepository.findById(collaborateur.getId_user()).orElse(null);

            if (formationEnBase != null && collaborateur1 != null) {
                // Vérifier si une demande de formation avec le même ID collaborateur et ID formation existe déjà
                boolean demandeExistante = demandeFormationRepository.existsByFormationAndCollaborateur(formationEnBase, collaborateur1);

                if (!demandeExistante && (formationEnBase.getQuota_max() > formationEnBase.getNbre_places())) {
                    demandeFormation.setFormation(formationEnBase);
                    demandeFormation.setCollaborateur(collaborateur1);
                    demandeFormation.setEtat(EtatDemande.En_cours);
                    demandeFormation.setHeureFormation(new Date());

                    return demandeFormationRepository.save(demandeFormation);
                } else {
                    throw new InvalidEntityException("Enregistrement échoué : demande de formation déjà existante ou nombre de places insuffisant", ErrorCodes.DemandeFormation_Not_Valid);
                }
            } else {
                throw new InvalidEntityException("Enregistrement échoué : formation ou collaborateur non trouvé", ErrorCodes.DemandeFormation_Not_Valid);
            }
        } else {
            throw new InvalidEntityException("Enregistrement échoué : formation ou collaborateur non trouvé", ErrorCodes.DemandeFormation_Not_Valid);
        }
    }


    @Override
    @Transactional
    public DemandeFormation validerDemandeFormation(Long idDemandeFormation) {

        // Vérifier que l'ID de la demande de formation n'est pas null
        if (idDemandeFormation == null) {
            throw new InvalidEntityException("L'ID de la demande de formation ne peut pas être null", ErrorCodes.DemandeFormation_Not_Valid);
        }

        // Rechercher la demande de formation correspondant à l'ID
        DemandeFormation demandeFormation = demandeFormationRepository.findById(idDemandeFormation)
                .orElseThrow(() -> new EntityNotFoundException("Demande de formation non trouvée avec l'ID : " + idDemandeFormation, ErrorCodes.DemandeFormation_Not_Found));
        Formation formation = demandeFormation.getFormation();

        // Une demande déjà validée occupe déjà sa place : la revalider ne doit pas la compter deux fois.
        if (demandeFormation.getEtat() == EtatDemande.Valider) {
            return demandeFormation;
        }
        if (formation == null) {
            throw new InvalidEntityException("La demande n'est rattachée à aucune formation", ErrorCodes.DemandeFormation_Not_Valid);
        }

        // Vérifier si la formation a des places disponibles
        int nbPlaces = formation.getNbre_places();
        int quota = formation.getQuota_max();
        if (nbPlaces < quota) {
            formation.setNbre_places(nbPlaces + 1);
            demandeFormation.setEtat(EtatDemande.Valider);
        } else {
            // 400 : le quota est une règle métier, pas une erreur du serveur (c'était une IllegalStateException, donc 500).
            throw new InvalidEntityException("La formation a atteint le quota maximum de participants", ErrorCodes.DemandeFormation_Not_Valid);
        }

        // Retourner la demande de formation mise à jour
        return demandeFormationRepository.save(demandeFormation);
    }

    @Override
    @Transactional
    public DemandeFormation annulerDemandeFormation(Long idDemandeFormation) {
        if (idDemandeFormation == null) {
            throw new InvalidEntityException("L'ID de la demande de formation ne peut pas être null", ErrorCodes.DemandeFormation_Not_Valid);
        }
        DemandeFormation demandeFormation = demandeFormationRepository.findById(idDemandeFormation)
                .orElseThrow(() -> new EntityNotFoundException("Demande de formation non trouvée avec l'ID : " + idDemandeFormation, ErrorCodes.DemandeFormation_Not_Found));

        // Annuler une demande validée libère la place qu'elle occupait.
        libererPlace(demandeFormation);
        demandeFormation.setEtat(EtatDemande.Annuler);

        return demandeFormationRepository.save(demandeFormation);
    }

    @Override
    public Optional<DemandeFormation> findById(Long id) {
        return demandeFormationRepository.findById(id);
    }

    @Override
    public List<DemandeFormation> findAll() {
        return demandeFormationRepository.findAll();
    }

    @Override
    public List<Object[]> findAllValidDemande( Integer idCollaborateur) {
        return demandeFormationRepository.findAllDemandeValidForCollaborateur(idCollaborateur);
    }

    @Override
    public List<DemandeFormation> findAllEnCours() {
        return demandeFormationRepository.findAllByEtat(EtatDemande.En_cours);
    }

    @Override
    public List<DemandeFormation> findAllAnnuler() {
        return demandeFormationRepository.findAllByEtat(EtatDemande.Annuler);
    }

    @Override
    public List<DemandeFormation> findAllValider() {
        return demandeFormationRepository.findAllByEtat(EtatDemande.Valider);
    }
    @Override
    public List<DemandeFormation> getValiderDemandeFormationByUser(Collaborateur user) {
        return demandeFormationRepository.findByEtatAndCollaborateur(EtatDemande.Valider, user);
    }

    @Override
    public List<DemandeFormation> findDemandeByCollaborateur(Collaborateur collaborateur) {
        return demandeFormationRepository.findByCollaborateur(collaborateur);
    }


    @Override
    public List<DemandeFormation> getAnnulerDemandeFormationByUser(Collaborateur user) {
        return demandeFormationRepository.findByEtatAndCollaborateur(EtatDemande.Annuler, user);
    }

    @Override
    public List<DemandeFormation> getEnCoursDemandeFormationByUser(Collaborateur user) {
        return demandeFormationRepository.findByEtatAndCollaborateur(EtatDemande.En_cours, user);
    }

    @Override
    @Transactional
    public void delete(Long id) {

        if (id == null){
            log.error("id de la demande de formation est null");
            return;
        }
        // Supprimer une demande validée libère aussi sa place.
        demandeFormationRepository.findById(id).ifPresent(demandeFormation -> {
            libererPlace(demandeFormation);
            demandeFormationRepository.delete(demandeFormation);
        });
    }

    @Override
    @Transactional
    public void libererPlacesDuCollaborateur(Integer idCollaborateur) {
        if (idCollaborateur == null) {
            return;
        }
        // Les demandes d'un collaborateur supprimé disparaissent en cascade : sans ceci, les formations
        // gardaient les places de ses demandes validées et pouvaient rester « complètes » à tort.
        collaborateurRepository.findById(idCollaborateur).ifPresent(collaborateur ->
                demandeFormationRepository.findByEtatAndCollaborateur(EtatDemande.Valider, collaborateur).forEach(demandeFormation -> {
                    libererPlace(demandeFormation);
                    if (demandeFormation.getFormation() != null) {
                        formationRepository.save(demandeFormation.getFormation());
                    }
                }));
    }

    @Override
    public long getNombreDemandesValides() {
        return demandeFormationRepository.countByEtat(EtatDemande.Valider);
    }

    @Override
    public long getNombreDemandesEnCours() {
        return demandeFormationRepository.countByEtat(EtatDemande.En_cours);
    }

    @Override
    public long getNombreDemandesAnnulees() {
        return demandeFormationRepository.countByEtat(EtatDemande.Annuler);
    }


    @Override
    public List<DemandeFormation> findAllAnnulerEn_Cours() {
        List<EtatDemande> etats = Arrays.asList(EtatDemande.Annuler, EtatDemande.Valider);
        return demandeFormationRepository.findAllByEtatIn(etats);
    }

    /** nbre_places compte les demandes validées : on le décrémente quand une demande validée est annulée ou supprimée. */
    private void libererPlace(DemandeFormation demandeFormation) {
        Formation formation = demandeFormation.getFormation();
        if (demandeFormation.getEtat() == EtatDemande.Valider && formation != null && formation.getNbre_places() > 0) {
            formation.setNbre_places(formation.getNbre_places() - 1);
        }
    }

}
