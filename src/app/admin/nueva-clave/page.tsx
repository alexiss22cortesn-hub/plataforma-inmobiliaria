import { cambiarClave } from "@/acciones/auth";
import { FormularioAcceso } from "@/componentes/admin/FormularioAcceso";

export default function NuevaClave() {
  return (
    <main className="mx-auto mt-16 w-full max-w-sm p-4">
      <h1 className="mb-4 text-2xl font-semibold">Nueva contraseña</h1>
      <FormularioAcceso
        accion={cambiarClave}
        boton="Guardar"
        campos={[
          {
            name: "password",
            label: "Nueva contraseña",
            type: "password",
            autoComplete: "new-password",
          },
        ]}
      />
    </main>
  );
}
