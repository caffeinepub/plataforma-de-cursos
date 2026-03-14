import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useActor } from "../hooks/useActor";

export default function PagoExitosoPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id") ?? "";
  const { actor } = useActor();

  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );

  useEffect(() => {
    if (!actor || !sessionId || !id) return;
    let cancelled = false;

    async function processPayment() {
      try {
        const result = await actor!.getStripeSessionStatus(sessionId);
        if (cancelled) return;
        if (result.__kind__ === "completed") {
          await actor!.enrollInCourse(id!, sessionId, BigInt(0));
          if (!cancelled) {
            setStatus("success");
            setTimeout(() => navigate(`/cursos/${id}/aprender`), 2500);
          }
        } else {
          setStatus("error");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    void processPayment();
    return () => {
      cancelled = true;
    };
  }, [actor, sessionId, id, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {status === "loading" && (
          <>
            <Loader2 className="w-16 h-16 text-primary mx-auto mb-4 animate-spin" />
            <h2 className="font-display font-bold text-2xl mb-2">
              Procesando tu pago...
            </h2>
            <p className="text-muted-foreground">Por favor espera un momento</p>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="font-display font-bold text-2xl mb-2">
              \u00a1Pago exitoso!
            </h2>
            <p className="text-muted-foreground mb-6">
              Ya tienes acceso al curso. Redirigiendo...
            </p>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h2 className="font-display font-bold text-2xl mb-2">
              Error al procesar el pago
            </h2>
            <p className="text-muted-foreground mb-6">
              Hubo un problema con tu pago. Int\u00e9ntalo de nuevo.
            </p>
            <Button asChild>
              <Link to={`/cursos/${id}`}>Volver al curso</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
