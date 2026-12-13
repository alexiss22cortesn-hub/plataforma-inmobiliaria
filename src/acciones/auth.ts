"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export type EstadoFormulario = { error?: string; ok?: string } | undefined;

export async function ingresar(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(datos.get("email") ?? ""),
    password: String(datos.get("password") ?? ""),
  });
  if (error) return { error: "Correo o contraseña incorrectos" };
  redirect("/admin");
}

export async function salir() {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/** CA-10.1: envía el correo de recuperación. No revela si el correo existe. */
export async function recuperar(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const h = await headers();
  const origen = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const supabase = await crearClienteServidor();
  await supabase.auth.resetPasswordForEmail(String(datos.get("email") ?? ""), {
    redirectTo: `${origen}/admin/auth/confirmar?siguiente=/admin/nueva-clave`,
  });
  return {
    ok: "Si el correo está registrado, te enviamos un enlace para crear una nueva contraseña.",
  };
}

export async function cambiarClave(
  _: EstadoFormulario,
  datos: FormData,
): Promise<EstadoFormulario> {
  const clave = String(datos.get("password") ?? "");
  if (clave.length < 8) return { error: "Usa al menos 8 caracteres" };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.updateUser({ password: clave });
  if (error) return { error: "El enlace venció; pide uno nuevo" };
  redirect("/admin");
}
