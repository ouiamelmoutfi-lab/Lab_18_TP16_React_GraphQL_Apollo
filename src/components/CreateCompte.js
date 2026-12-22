import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { SAVE_COMPTE } from '../graphql/mutations';

const CreateCompte = () => {
  const [solde, setSolde] = useState('');
  const [type, setType] = useState('COURANT');

  const [saveCompte, { loading, error }] = useMutation(SAVE_COMPTE, {
    update(cache) {
      cache.evict({ fieldName: 'allComptes' });
      cache.evict({ fieldName: 'findCompteByType' });
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveCompte({
        variables: {
          compte: {
            solde: parseFloat(solde),
            type,
          },
        },
      });
      setSolde('');
      setType('COURANT');
    } catch (error) {
      console.error('Erreur lors de la création du compte :', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="panel grid gap-4">
      <label className="field">
        Solde :
        <input
          type="number"
          step="0.01"
          value={solde}
          onChange={(e) => setSolde(e.target.value)}
          required
          placeholder="Entrez le solde initial" />
      </label>

      <label className="field">
        Type :
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          required>
          <option value="COURANT">Courant</option>
          <option value="EPARGNE">Épargne</option>
        </select>
      </label>

      <div><button type="submit" className="submit" disabled={loading}>Créer un compte</button></div>
      {error && <p className="error" role="alert">{error.message}</p>}
    </form>
  );
};

export default CreateCompte;
