import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { ADD_TRANSACTION } from '../graphql/mutations';
import {
  GET_ALL_COMPTES,
  GET_ALL_TRANSACTIONS,
  GET_COMPTE_BY_ID,
  GET_COMPTE_TRANSACTIONS,
} from '../graphql/queries';
import { TypeTransaction } from '../graphql/types';

export default function TransactionForm() {
  const [compteId, setCompteId] = useState('');
  const [montant, setMontant] = useState('');
  const [type, setType] = useState(TypeTransaction.DEPOT);
  const comptes = useQuery(GET_ALL_COMPTES);
  const [addTransaction, { loading, error, data }] = useMutation(ADD_TRANSACTION, {
    refetchQueries: [GET_ALL_COMPTES, GET_ALL_TRANSACTIONS, GET_COMPTE_BY_ID, GET_COMPTE_TRANSACTIONS],
    awaitRefetchQueries: true,
    update(cache) {
      cache.evict({ fieldName: 'findCompteByType' });
    },
  });

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await addTransaction({
        variables: {
          transactionRequest: { compteId, montant: Number(montant), type },
        },
      });
      setMontant('');
      setType(TypeTransaction.DEPOT);
    } catch {
      // Apollo exposes the mutation error for display below the form.
    }
  }

  return (
    <section className="panel" aria-labelledby="add-transaction">
      <h2 id="add-transaction" className="panel-title">Ajouter une transaction</h2>
      <form onSubmit={handleSubmit} className="grid gap-4">
        <label className="field">
          Compte de la transaction
          <select value={compteId} onChange={(event) => setCompteId(event.target.value)} required>
            <option value="">Sélectionnez un compte</option>
            {comptes.data?.allComptes.map((compte) => (
              <option key={compte.id} value={compte.id}>Compte n°{compte.id} · {compte.type}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="field">
            Montant (€)
            <input type="number" min="0.01" step="0.01" value={montant} required
              placeholder="Entrez le montant"
              onChange={(event) => setMontant(event.target.value)} />
          </label>
          <label className="field">
            Type de transaction
            <select value={type} onChange={(event) => setType(event.target.value)} required>
              <option value={TypeTransaction.DEPOT}>Dépôt</option>
              <option value={TypeTransaction.RETRAIT}>Retrait</option>
            </select>
          </label>
        </div>
        <div><button className="submit" type="submit" disabled={loading || !compteId}>Enregistrer la transaction</button></div>
        {(error || comptes.error) && <p className="error" role="alert">{(error || comptes.error).message}</p>}
        {data && (
          <p className="text-sm text-emerald-800" role="status">
            {data.addTransaction.type === TypeTransaction.DEPOT ? 'Dépôt enregistré.' : 'Retrait enregistré.'}
          </p>
        )}
      </form>
    </section>
  );
}
