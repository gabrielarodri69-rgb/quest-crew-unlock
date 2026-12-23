import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { BonesX } from "@/components/CurseMarks";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404: rota inexistente:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
      <div>
        <BonesX size={72} className="mx-auto" />
        <h1 className="mt-4 font-display text-5xl">Águas não mapeadas</h1>
        <p className="mt-2 text-lg text-muted-foreground">Esta página não existe. Nem o Téo desenhou este caminho.</p>
        <Link to="/" className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-5 font-extrabold text-primary-foreground">Voltar ao porto</Link>
      </div>
    </main>
  );
};

export default NotFound;
