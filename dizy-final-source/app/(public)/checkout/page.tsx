import { redirect } from "next/navigation";

// Le panier a été retiré : l'achat se fait produit par produit via « Acheter maintenant »
// sur la page du produit. Toute visite de /checkout est redirigée vers le catalogue.
export default function CheckoutPage() {
  redirect("/catalogue");
}
