import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function Navbar() {
  const { identity, login, clear } = useInternetIdentity();
  const { actor } = useActor();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const { data: isAdmin } = useQuery({
    queryKey: ["isAdmin", identity?.getPrincipal().toString()],
    queryFn: () => actor!.isCallerAdmin(),
    enabled: !!actor && !!identity,
  });

  const links = [
    { to: "/", label: "Inicio", ocid: "nav.inicio_link" },
    { to: "/cursos", label: "Cursos", ocid: "nav.cursos_link" },
    ...(identity
      ? [
          {
            to: "/dashboard",
            label: "Mi aprendizaje",
            ocid: "nav.dashboard_link",
          },
        ]
      : []),
    ...(isAdmin
      ? [{ to: "/admin", label: "Admin", ocid: "nav.admin_link" }]
      : []),
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">
              CursosPro
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                data-ocid={l.ocid}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {identity ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  clear();
                  navigate("/");
                }}
                data-ocid="nav.logout_button"
              >
                <LogOut className="w-4 h-4 mr-2" /> Cerrar sesión
              </Button>
            ) : (
              <Button size="sm" onClick={login} data-ocid="nav.login_button">
                <LogIn className="w-4 h-4 mr-2" /> Iniciar sesión
              </Button>
            )}
          </div>

          {/* Mobile menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <div className="flex flex-col gap-4 mt-8">
                {links.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    data-ocid={l.ocid}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 text-base font-medium py-2 border-b border-border"
                  >
                    {l.label === "Admin" && <ShieldCheck className="w-4 h-4" />}
                    {l.label === "Mi aprendizaje" && (
                      <LayoutDashboard className="w-4 h-4" />
                    )}
                    {l.label}
                  </Link>
                ))}
                <div className="pt-2">
                  {identity ? (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        clear();
                        navigate("/");
                        setOpen(false);
                      }}
                      data-ocid="nav.logout_button"
                    >
                      <LogOut className="w-4 h-4 mr-2" /> Cerrar sesión
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      onClick={() => {
                        login();
                        setOpen(false);
                      }}
                      data-ocid="nav.login_button"
                    >
                      <LogIn className="w-4 h-4 mr-2" /> Iniciar sesión
                    </Button>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
