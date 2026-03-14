import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import CourseCard from "../components/CourseCard";
import { useActor } from "../hooks/useActor";

const CATEGORIES = [
  {
    name: "Desarrollo Web",
    icon: "💻",
    desc: "HTML, CSS, JavaScript, React y m\u00e1s",
  },
  {
    name: "Ciencia de Datos",
    icon: "📊",
    desc: "Python, Machine Learning, IA",
  },
  { name: "Dise\u00f1o", icon: "🎨", desc: "UI/UX, Figma, dise\u00f1o visual" },
];

export default function LandingPage() {
  const { actor } = useActor();
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["publishedCourses"],
    queryFn: () => actor!.listPublishedCourses(),
    enabled: !!actor,
  });

  const featured = courses.slice(0, 3);

  return (
    <div className="min-h-screen">
      <section className="relative bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-primary-foreground overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-3xl">
            <Badge className="bg-accent text-accent-foreground mb-6 text-sm px-4 py-1">
              <Star className="w-3 h-3 mr-1" /> Plataforma de aprendizaje #1
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Aprende sin l\u00edmites.
              <br />
              <span className="text-accent">Crece sin fronteras.</span>
            </h1>
            <p className="text-lg sm:text-xl opacity-90 mb-10 max-w-xl">
              Accede a cursos profesionales en espa\u00f1ol. Aprende a tu ritmo
              con contenido actualizado.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-bold text-base px-8"
                asChild
              >
                <Link to="/cursos" data-ocid="landing.explorar_button">
                  Explorar cursos <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 text-primary-foreground hover:bg-white/10 font-medium text-base"
                asChild
              >
                <Link to="/cursos">Ver cat\u00e1logo</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: BookOpen, val: "50+", label: "Cursos disponibles" },
              { icon: Users, val: "10,000+", label: "Estudiantes activos" },
              { icon: Award, val: "100%", label: "Contenido en espa\u00f1ol" },
              { icon: Zap, val: "24/7", label: "Acceso ilimitado" },
            ].map(({ icon: Icon, val, label }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <Icon className="w-7 h-7 text-primary" />
                <span className="font-display font-bold text-2xl text-foreground">
                  {val}
                </span>
                <span className="text-sm text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-sm font-medium text-accent-foreground mb-2">
              Lo m\u00e1s popular
            </p>
            <h2 className="font-display font-bold text-3xl text-foreground">
              Cursos destacados
            </h2>
          </div>
          <Button variant="ghost" asChild className="hidden sm:flex">
            <Link to="/cursos">
              Ver todos <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
        <div
          data-ocid="landing.courses_list"
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {isLoading
            ? ["s1", "s2", "s3"].map((sk) => (
                <div key={sk} className="space-y-3">
                  <Skeleton className="aspect-video w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))
            : featured.map((course, i) => (
                <CourseCard key={course.id} course={course} index={i + 1} />
              ))}
        </div>
      </section>

      <section className="bg-secondary py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl text-foreground mb-3">
              Explora por categor\u00eda
            </h2>
            <p className="text-muted-foreground text-lg">
              Encuentra el \u00e1rea que m\u00e1s te apasiona
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {CATEGORIES.map(({ name, icon, desc }) => (
              <Link
                key={name}
                to={`/cursos?categoria=${encodeURIComponent(name)}`}
              >
                <div className="bg-white rounded-2xl p-8 text-center hover:shadow-lg hover:-translate-y-1 transition-all duration-200 border border-border group">
                  <div className="text-5xl mb-4">{icon}</div>
                  <h3 className="font-display font-bold text-lg mb-2 group-hover:text-primary transition-colors">
                    {name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="font-display font-bold text-3xl mb-6">
              \u00bfPor qu\u00e9 elegir CursosPro?
            </h2>
            <div className="space-y-4">
              {[
                "Instructores expertos con a\u00f1os de experiencia real",
                "Contenido actualizado con las \u00faltimas tendencias",
                "Acceso de por vida a todo el material del curso",
                "Soporte de la comunidad y foros de discusi\u00f3n",
              ].map((benefit) => (
                <div key={benefit} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-gradient-to-br from-primary/10 to-accent/20 rounded-3xl p-12 text-center">
            <div className="text-6xl mb-4">🎓</div>
            <h3 className="font-display font-bold text-2xl mb-3">
              Empieza hoy mismo
            </h3>
            <p className="text-muted-foreground mb-6">
              Inscr\u00edbete en un curso y transforma tu carrera profesional
            </p>
            <Button size="lg" className="font-bold" asChild>
              <Link to="/cursos">
                Comenzar ahora <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="bg-foreground text-primary-foreground py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <BookOpen className="w-6 h-6 text-accent" />
            <span className="font-display font-bold text-xl">CursosPro</span>
          </div>
          <p className="text-sm opacity-60">
            \u00a9 2026 CursosPro. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
