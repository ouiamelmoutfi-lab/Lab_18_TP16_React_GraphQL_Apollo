package com.example.banque_service.controllers;

import com.example.banque_service.entities.Compte;
import com.example.banque_service.entities.Transaction;
import com.example.banque_service.entities.TypeCompte;
import com.example.banque_service.entities.TypeTransaction;
import com.example.banque_service.repositories.CompteRepository;
import com.example.banque_service.repositories.TransactionRepository;

import lombok.AllArgsConstructor;

import org.springframework.stereotype.Controller;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Date;
import java.util.List;
import java.util.Map;

@Controller
@AllArgsConstructor
public class CompteControllerGraphQL {
    private CompteRepository compteRepository;
    private TransactionRepository transactionRepository;

    @QueryMapping
    public List<Compte> allComptes(){
        return compteRepository.findAll();
    }

    @QueryMapping
    public List<Compte> findCompteByType(@Argument TypeCompte type) {
        return compteRepository.findByType(type);
    }

    @MutationMapping
    @Transactional
    public boolean deleteCompte(@Argument Long id) {
        var compte = compteRepository.findForTransaction(id);
        if (compte.isEmpty() || transactionRepository.existsByCompte(compte.get())) {
            return false;
        }
        compteRepository.delete(compte.get());
        return true;
    }

    @QueryMapping
    public Compte compteById(@Argument Long id){
        Compte compte = compteRepository.findById(id).orElse(null);
        if(compte == null) throw new RuntimeException(String.format("Compte %s not found", id));
        else return compte;
    }

    @MutationMapping
    public Compte saveCompte(@Argument CompteRequest compte) {
        return compteRepository.save(new Compte(
                null, compte.solde(), parseDate(compte.dateCreation()), compte.type()));
    }

    @QueryMapping
    public Map<String, Object> totalSolde() {
        long count = compteRepository.count();
        double sum = compteRepository.sumSoldes();
        double average = count > 0 ? sum / count : 0;

        return Map.of(
                "count", count,
                "sum", sum,
                "average", average
        );
    }

    @MutationMapping
    @Transactional
    public Transaction addTransaction(@Argument("transaction") TransactionRequest transactionRequest) {
        Compte compte = compteRepository.findForTransaction(transactionRequest.compteId())
                .orElseThrow(() -> new RuntimeException("Compte not found"));

        Transaction transaction = new Transaction();
        transaction.setMontant(transactionRequest.montant());
        transaction.setDate(parseDate(transactionRequest.date()));
        transaction.setType(transactionRequest.type());
        transaction.setCompte(compte);

        if (transaction.getType() == TypeTransaction.DEPOT) {
            compte.setSolde(compte.getSolde() + transaction.getMontant());
        } else if (transaction.getType() == TypeTransaction.RETRAIT) {
            compte.setSolde(compte.getSolde() - transaction.getMontant());
        }

        return transactionRepository.save(transaction);
    }

    @QueryMapping
    public List<Transaction> compteTransactions(@Argument Long id) {
        Compte compte = compteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compte not found"));
        return transactionRepository.findByCompte(compte);
    }

    @QueryMapping
    public List<Transaction> allTransactions() {
        return transactionRepository.findAll();
    }

    @QueryMapping
    public Map<String, Object> transactionStats() {
        long count = transactionRepository.count();
        double sumDepots = transactionRepository.sumByType(TypeTransaction.DEPOT);
        double sumRetraits = transactionRepository.sumByType(TypeTransaction.RETRAIT);
        return Map.of("count", count, "sumDepots", sumDepots, "sumRetraits", sumRetraits);
    }

    private static Date parseDate(String date) {
        return date == null ? null : Date.valueOf(date.replace('/', '-'));
    }

    public record CompteRequest(double solde, String dateCreation, TypeCompte type) {
    }

    public record TransactionRequest(Long compteId, double montant, String date, TypeTransaction type) {
    }
}
