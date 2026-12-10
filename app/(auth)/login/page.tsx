import Image from "next/image";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { aviso } = await searchParams;
  return (
    <main className="mx-auto max-w-md pb-10 lg:grid lg:min-h-dvh lg:max-w-none lg:grid-cols-2 lg:pb-0">
      <header className="rounded-b-[2.25rem] bg-primary-dark px-6 pt-10 pb-12 text-white lg:flex lg:flex-col lg:justify-between lg:rounded-none lg:p-14">
        <p className="flex items-center gap-2 font-display text-xl font-bold">
          <span className="rounded-full bg-white p-0.5">
            <Image src="/landing/utp-logo.jpg" alt="Escudo de la UTP" width={36} height={36} className="rounded-full" />
          </span>
          EcoTrack UTP
        </p>
        <div>
          <h1 className="mt-6 text-[26px] font-bold lg:mt-0 lg:text-[40px] lg:leading-tight">Bienvenido de nuevo</h1>
          <p className="mt-3 hidden max-w-sm text-lg text-white/80 lg:block">
            Reporta un problema del campus y sigue su atención hasta que se resuelva.
          </p>
        </div>
        <p className="hidden text-sm text-white/60 lg:block">Universidad Tecnológica de Panamá</p>
      </header>
      <div className="lg:flex lg:items-center lg:justify-center lg:p-14">
        <div className="mx-4 -mt-6 rounded-card bg-surface p-5 shadow-card lg:mx-0 lg:mt-0 lg:w-full lg:max-w-sm lg:p-8">
          <h2 className="mb-4 hidden font-display text-2xl font-bold lg:block">Iniciar sesión</h2>
          {aviso === "clave" && (
            <p role="status" className="mb-4 rounded-lg bg-primary-soft px-3 py-2 text-sm font-medium text-primary">
              Contraseña actualizada. Entra de nuevo con la nueva.
            </p>
          )}
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
