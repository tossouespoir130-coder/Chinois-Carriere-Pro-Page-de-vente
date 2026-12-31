/**
 * Places restantes de l'offre à 100 000 FCFA (fonction serveur Vercel).
 * Lit le stock du produit dans Chariow sans exposer la clé au navigateur.
 * Variable d'environnement requise : CHARIOW_API_KEY (droit products.read).
 */
const PRODUIT = 'prd_rm5sq8o3';

module.exports = async (req, res) => {
  try {
    if (!process.env.CHARIOW_API_KEY) throw new Error('CHARIOW_API_KEY manquante');

    const reponse = await fetch(`https://api.chariow.com/v1/products/${PRODUIT}`, {
      headers: { Authorization: `Bearer ${process.env.CHARIOW_API_KEY}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(6000)
    });
    if (!reponse.ok) throw new Error(`Chariow a répondu ${reponse.status}`);

    // quantity vaut null tant que le stock est illimité dans Chariow
    const restantes = (await reponse.json())?.data?.quantity?.remaining?.value;
    if (!Number.isInteger(restantes)) throw new Error('Stock non limité dans Chariow');

    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=20');
    res.status(200).json({ restantes: Math.max(0, restantes) });
  } catch (erreur) {
    console.error('places :', erreur.message);
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({ restantes: null });
  }
};
