import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { DELETE_COMPTE } from '../graphql/mutations';
import { GET_ALL_COMPTES, GET_COMPTE_BY_ID, GET_COMPTE_BY_TYPE } from '../graphql/queries';

const CompteList = () => {
  const [compteId, setCompteId] = useState('');
  const [type, setType] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const all = useQuery(GET_ALL_COMPTES, { skip: Boolean(type) });
  const filtered = useQuery(GET_COMPTE_BY_TYPE, { variables: { type }, skip: !type, fetchPolicy: 'cache-and-network' });
  const { loading, error, data } = type ? filtered : all;
  const details = useQuery(GET_COMPTE_BY_ID, {
    variables: { id: compteId },
    skip: !compteId,
  });
  const [deleteCompte, { loading: deleting }] = useMutation(DELETE_COMPTE, {
    update(cache, { data }) {
      if (data?.deleteCompte) {
        cache.evict({ fieldName: 'allComptes' });
        cache.evict({ fieldName: 'findCompteByType' });
      }
    },
  });

  async function remove(id) {
    setDeleteError('');
    try {
      const { data } = await deleteCompte({ variables: { id } });
      if (!data.deleteCompte) {
        setDeleteError('Ce compte est introuvable ou possède des transactions.');
        return;
      }
      if (id === compteId) setCompteId('');
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  const comptes = (type ? data?.findCompteByType : data?.allComptes) ?? [];
  const compte = details.data?.compteById;
  return (
    <section className="panel" aria-labelledby="comptes">
      <h2 id="comptes" className="panel-title">Liste des Comptes</h2>
      <label htmlFor="filtre-type">Type de compte</label>
      <select id="filtre-type" value={type} onChange={event => { setType(event.target.value); setCompteId(''); }}>
        <option value="">Tous</option>
        <option value="COURANT">Courant</option>
        <option value="EPARGNE">Épargne</option>
      </select>
      {loading && <p>Chargement...</p>}
      {error && <p role="alert">Erreur : {error.message}</p>}
      {deleteError && <p role="alert">{deleteError}</p>}
      <div className="space-y-3">
        {comptes.map((compte) => (
          <div key={compte.id}>
            <p>
              <button type="button" className="text-blue-700 underline"
                onClick={() => setCompteId(compte.id)}>ID : {compte.id}</button>
            </p>
            <p>Solde : {compte.solde} €</p>
            <p>Date de création : {compte.dateCreation ? new Date(compte.dateCreation).toLocaleDateString() : '—'}</p>
            <p>Type : {compte.type}</p>
            <button type="button" disabled={deleting} onClick={() => remove(compte.id)}
              aria-label={"Supprimer le compte " + compte.id}>Supprimer</button>
          </div>
        ))}
      </div>
      {details.loading && <p>Chargement...</p>}
      {details.error && <p role="alert">Erreur : {details.error.message}</p>}
      {compte && (
        <div className="mt-4 border-t border-slate-200 pt-3">
          <h3 className="font-semibold">Détails du compte {compte.id}</h3>
          <p>Solde : {compte.solde} € · Type : {compte.type}</p>
        </div>
      )}
    </section>
  );
};

export default CompteList;
