// Kay Charly · « Questions fréquentes »: the Worker writes the visible FAQ on the home page and its FAQPage data
// (Google) from this list, so both always say the same thing. The hours answers follow the owner's hours (admin).
export const FAQ = [
  ["Où se trouve le restaurant antillais Kay Charly ?", () => "Kay Charly est au 19 rue de la Marivoise, 91750 Champcueil (Essonne). Restaurant et épicerie antillaise, à quelques minutes de Mennecy, Ballancourt-sur-Essonne, Chevannes et Ormoy. Téléphone : 07 60 62 95 72."],
  ["Quels sont les horaires d’ouverture ?", (t) => t.faq],
  ["Livrez-vous à domicile ?", () => "Oui, la livraison est sans frais à Champcueil, Chevannes, Mondeville, Ballancourt, Mennecy, Ormoy et Fontenay-le-Vicomte. Commandez avant 10h sur kaycharly.fr : livraison entre 10h et 11h30. Les sandwichs sont à emporter uniquement."],
  ["Acceptez-vous les tickets restaurant ?", () => "Oui, on accepte les tickets restaurant, ainsi que la carte bleue et les espèces. Le paiement se fait à la remise de la commande, sans paiement en ligne."],
  ["Qu’est-ce qu’on mange chez Kay Charly ?", () => "De la cuisine antillaise et créole faite maison : plats du jour qui changent selon le jour (rougail de saucisses, colombo de poulet, ragoût de bœuf, poisson frit, brochette, poulet rôti ou boucané…), poulet-frites le soir, accras, boudin, sandwichs, salades, boissons et douceurs des îles."],
  ["Comment commander ?", () => "En ligne sur kaycharly.fr, à emporter ou en livraison, en quelques clics. Vous pouvez aussi appeler le 07 60 62 95 72 ou venir directement au restaurant : sur place ou à emporter."],
  ["Peut-on commander des pâtés salés ou un repas pour le week-end ?", () => "Oui : les pâtés salés et autres spécialités se font le week-end, sur commande. Appelez la boutique au 07 60 62 95 72 pour réserver."],
  ["À quelle heure sont prêts les sandwichs ?", (t) => `Les sandwichs sont à retirer en boutique le midi, à partir de ${t.midiOpen}. Ils ne sont pas livrés.`],
];
export const faqItems = (t) => FAQ.map(([q, a]) => [q, a(t)]);
