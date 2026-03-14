import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  ChevronRight,
  Clock,
  Lock,
  PlayCircle,
  ShoppingCart,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  formatDuration,
  formatPrice,
  levelColor,
  translateLevel,
} from "../utils/courseUtils";

export default function CursoDetallePage() {
  const { id } = useParams<{ id: string }>();
  const { actor } = useActor();
  const { identity, login } = useInternetIdentity();

  const { data: course, isLoading } = useQuery({
    queryKey: ["course", id],
    queryFn: () => actor!.getCourseById(id!),
    enabled: !!actor && !!id,
  });

  const { data: content } = useQuery({
    queryKey: ["courseContent", id],
    queryFn: () => actor!.getCourseContent(id!),
    enabled: !!actor && !!id,
  });

  const { data: enrolled = false } = useQuery({
    queryKey: ["isEnrolled", id, identity?.getPrincipal().toString()],
    queryFn: () => actor!.isEnrolled(identity!.getPrincipal(), id!),
    enabled: !!actor && !!identity && !!id,
  });

  const { data: progressIds = [] } = useQuery<string[]>({
    queryKey: ["courseProgress", id, identity?.getPrincipal().toString()],
    queryFn: () => actor!.getCourseProgress(identity!.getPrincipal(), id!),
    enabled: !!actor && !!identity && !!id && enrolled,
  });

  const handleBuy = async () => {
    if (!identity) {
      login();
      return;
    }
    if (!actor || !course) return;
    try {
      const successUrl = `${window.location.origin}/cursos/${id}/pago-exitoso?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${window.location.origin}/cursos/${id}`;
      const url = await actor.createCheckoutSession(
        [
          {
            productName: course.title,
            productDescription: course.shortDescription,
            currency: "usd",
            quantity: BigInt(1),
            priceInCents: course.price,
          },
        ],
        successUrl,
        cancelUrl,
      );
      window.location.href = url;
    } catch {
      toast.error("Error al procesar el pago. Int\u00e9ntalo de nuevo.");
    }
  };

  if (isLoading)
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="aspect-video w-full rounded-2xl" />
        <Skeleton className="h-32 w-full" />
      </div>
    );

  if (!course)
    return (
      <div className="max-w-5xl mx-auto px-4 py-24 text-center">
        <h2 className="font-display text-2xl font-bold mb-4">
          Curso no encontrado
        </h2>
        <Button asChild>
          <Link to="/cursos">Volver al cat\u00e1logo</Link>
        </Button>
      </div>
    );

  const modules = content?.modules ?? [];
  const lessons = content?.lessons ?? [];
  const totalLessons = lessons.length;
  const completedCount = progressIds.length;
  const progressPct =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-secondary border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Inicio
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link to="/cursos" className="hover:text-foreground">
            Cursos
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground truncate max-w-[200px]">
            {course.title}
          </span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex flex-wrap gap-2">
              <Badge variant="secondary">{course.category}</Badge>
              <Badge className={levelColor(course.level)}>
                {translateLevel(course.level)}
              </Badge>
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl mb-4">
              {course.title}
            </h1>
            <p className="text-lg text-muted-foreground mb-6">
              {course.shortDescription}
            </p>

            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground mb-8">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />{" "}
                {formatDuration(course.durationMinutes)}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" />{" "}
                {course.totalLessons.toString()} lecciones
              </span>
            </div>

            {enrolled && (
              <div className="bg-secondary rounded-xl p-5 mb-8">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">Tu progreso</span>
                  <span className="text-sm font-bold text-primary">
                    {progressPct}%
                  </span>
                </div>
                <Progress value={progressPct} className="h-2 mb-1" />
                <p className="text-xs text-muted-foreground">
                  {completedCount} de {totalLessons} lecciones completadas
                </p>
              </div>
            )}

            {/* Description */}
            <div className="mb-8">
              <h2 className="font-display font-bold text-xl mb-3">
                Descripci\u00f3n del curso
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                {course.description}
              </p>
            </div>

            {/* Modules/Lessons */}
            <div>
              <h2
                className="font-display font-bold text-xl mb-4"
                data-ocid="course.modules_list"
              >
                Contenido del curso
              </h2>
              {modules.length > 0 ? (
                <Accordion type="multiple" className="space-y-2">
                  {modules
                    .sort((a, b) => Number(a.order) - Number(b.order))
                    .map((mod) => {
                      const modLessons = lessons
                        .filter((l) => l.moduleId === mod.id)
                        .sort((a, b) => Number(a.order) - Number(b.order));
                      return (
                        <AccordionItem
                          key={mod.id}
                          value={mod.id}
                          className="border border-border rounded-lg overflow-hidden"
                        >
                          <AccordionTrigger className="px-4 hover:no-underline hover:bg-secondary/50">
                            <div className="text-left">
                              <p className="font-medium">{mod.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {modLessons.length} lecciones
                              </p>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="px-0 pb-0">
                            {modLessons.map((lesson) => {
                              const isCompleted = progressIds.includes(
                                lesson.id,
                              );
                              const accessible = enrolled || lesson.isFree;
                              return (
                                <div
                                  key={lesson.id}
                                  className="flex items-center gap-3 px-4 py-3 border-t border-border hover:bg-secondary/30 transition-colors"
                                >
                                  {accessible ? (
                                    <PlayCircle className="w-4 h-4 text-primary flex-shrink-0" />
                                  ) : (
                                    <Lock className="w-4 h-4 text-muted-foreground/50 flex-shrink-0" />
                                  )}
                                  <span
                                    className={`text-sm flex-1 ${!accessible ? "text-muted-foreground" : ""}`}
                                  >
                                    {lesson.title}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    {lesson.isFree && !enrolled && (
                                      <Badge
                                        variant="secondary"
                                        className="text-xs"
                                      >
                                        Gratis
                                      </Badge>
                                    )}
                                    {isCompleted && (
                                      <Badge className="bg-green-100 text-green-800 text-xs hover:bg-green-100">
                                        Completada
                                      </Badge>
                                    )}
                                    <span className="text-xs text-muted-foreground">
                                      {formatDuration(lesson.durationMinutes)}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                </Accordion>
              ) : (
                <p className="text-muted-foreground">
                  Este curso no tiene m\u00f3dulos a\u00fan.
                </p>
              )}
            </div>

            {/* Instructor */}
            <div className="mt-10 p-6 bg-secondary rounded-2xl">
              <h2 className="font-display font-bold text-xl mb-3">
                Sobre el instructor
              </h2>
              <p className="font-semibold">{course.instructorName}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {course.instructorBio}
              </p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white border border-border rounded-2xl shadow-lg overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                {course.imageUrl ? (
                  <img
                    src={course.imageUrl}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BookOpen className="w-16 h-16 text-primary/30" />
                )}
              </div>
              <div className="p-6">
                <div className="text-3xl font-display font-extrabold text-primary mb-4">
                  {formatPrice(course.price)}
                </div>
                {enrolled ? (
                  <Button
                    className="w-full font-bold"
                    size="lg"
                    asChild
                    data-ocid="course.continue_button"
                  >
                    <Link to={`/cursos/${id}/aprender`}>
                      Continuar aprendiendo
                    </Link>
                  </Button>
                ) : (
                  <Button
                    className="w-full font-bold"
                    size="lg"
                    onClick={handleBuy}
                    data-ocid="course.buy_button"
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {identity
                      ? "Comprar ahora"
                      : "Iniciar sesi\u00f3n para comprar"}
                  </Button>
                )}
                <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />{" "}
                    {formatDuration(course.durationMinutes)} de contenido
                  </li>
                  <li className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />{" "}
                    {course.totalLessons.toString()} lecciones
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
