import Link from "next/link";
import { ingresar } from "@/acciones/auth";
import { FormularioAcceso } from "@/componentes/admin/FormularioAcceso";

export default function Login() {
  return (
    <main className="mx-auto mt-16 w-full max-w-sm p-4">
      <h1 className="mb-4 text-2xl font-semibold">Entrar al panel</h1>
      <FormularioAcceso
        accion={ingresar}
        boton="Entrar"
        campos={[
          { name: "email", label: "Correo", type: "email", autoComplete: "email" },
          {
            name: "password",
            label: "Contraseña",
            type: "password",
            autoComplete: "current-password",
          },
        ]}
      />
      <Link href="/admin/recuperar" className="mt-4 block text-sm underline">
        ¿Olvidaste tu contraseña?
      </Link>
    </main>
  );
}
