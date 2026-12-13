import { redirect } from "next/navigation";

// El resumen del panel llega con las consultas (T-063); por ahora entra a la lista.
export default function Panel() {
  redirect("/admin/propiedades");
}
