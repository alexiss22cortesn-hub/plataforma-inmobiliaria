import { recuperar } from "@/acciones/auth";
import { FormularioAcceso } from "@/componentes/admin/FormularioAcceso";

export default function Recuperar() {
  return (
    <main className="mx-auto mt-16 w-full max-w-sm p-4">
      <h1 className="mb-4 text-2xl font-semibold">Recuperar contraseña</h1>
      <FormularioAcceso
        accion={recuperar}
        boton="Enviar enlace"
        campos={[{ name: "email", label: "Correo", type: "email", autoComplete: "email" }]}
      />
    </main>
  );
}
