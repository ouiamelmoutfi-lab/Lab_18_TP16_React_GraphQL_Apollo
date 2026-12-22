import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_ALL_COMPTES, GET_ALL_TRANSACTIONS, GET_COMPTE_TRANSACTIONS } from '../graphql/queries';
import { TypeTransaction } from '../graphql/types';

const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

export default function TransactionList() {
  const [compteId, setCompteId] = useState('');
  const comptes = useQuery(GET_ALL_COMPTES);
  const toutes = useQuery(GET_ALL_TRANSACTIONS, { skip: Boolean(compteId) });
  const parCompte = useQuery(GET_COMPTE_TRANSACTIONS, {
    variables: { id: compteId },
    skip: !compteId,
  });
  const { data, loading, error } = compteId ? parCompte : toutes;
  const transactions = (compteId ? data?.compteTransactions : data?.allTransactions) ?? [];

  return (
    <section className="panel" aria-labelledby="transactions">
      <h2 id="transactions" className="panel-title">Historique des transactions</h2>
      <label className="field mb-4">
        Filtrer par compte
        <select value={compteId} onChange={(event) => setCompteId(event.target.value)}>
          <option value="">Tous les comptes</option>
          {comptes.data?.allComptes.map((compte) => (
            <option key={compte.id} value={compte.id}>Compte n°{compte.id}</option>
          ))}
        </select>
      </label>
      {loading && <p className="message">Chargement…</p>}
      {error && <p className="error" role="alert">{error.message}</p>}
      {!loading && !error && transactions.length === 0 && <p className="message">Aucune transaction enregistrée.</p>}
      <ul className="divide-y divide-slate-200">
        {transactions.map((transaction) => {
          const depot = transaction.type === TypeTransaction.DEPOT;
          return (
            <li key={transaction.id} className="flex items-start justify-between gap-3 py-3 first:pt-0">
              <div className="grid gap-0.5 text-sm">
                <p className="font-semibold">{depot ? 'Dépôt' : 'Retrait'}</p>
                <p className="text-slate-600">
                  Compte n°{transaction.compte.id}
                  {transaction.date && ` · ${new Date(transaction.date).toLocaleDateString('fr-FR')}`}
                </p>
              </div>
              <p className={`whitespace-nowrap text-sm font-semibold tabular-nums ${depot ? 'text-emerald-800' : 'text-rose-700'}`}>
                {depot ? '+' : '−'}{euros.format(transaction.montant)}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
