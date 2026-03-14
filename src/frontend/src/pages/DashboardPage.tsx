import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Layers, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import type { Course, Enrollment } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { formatDuration } from "../utils/courseUtils";

function CourseProgressCard({
  enrollment,
  course,
}: { enrollment: Enrollment; course: Course }) {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const { data: progressIds = [] } = useQuery<string[]>({
    queryKey: [
      "courseProgress",
      enrollment.courseId,
      identity?.getPrincipal().toString(),
    ],
    queryFn: () =>
      actor!.getCourseProgress(identity!.getPrincipal(), enrollment.courseId),
    enabled: !!actor && !!identity,
  });
  const pct =
    Number(course.totalLessons) > 0
      ? Math.round((progressIds.length / Number(course.totalLessons)) * 100)
      : 0;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <div className="aspect-video bg-gradient-to-br from-primary/15 to-accent/15 rounded-t-lg flex items-center justify-center overflow-hidden">
        {course.imageUrl ? (
          <img
            src={course.imageUrl}
            alt={course.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <BookOpen className="w-12 h-12 text-primary/30" />
        )}
      </div>
      <CardContent className="pt-4">
        <p className="text-xs text-muted-foreground mb-1">{course.category}</p>
        <h3 className="font-display font-bold text-base leading-tight mb-3 line-clamp-2">
          {course.title}
        </h3>
        <div className="mb-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">
              {progressIds.length} de {course.totalLessons.toString()} lecciones
            </span>
            <span className="font-bold text-primary">{pct}%</span>
          </div>
          <Progress value={pct} className="h-2" />
        </div>
        <Button size="sm" className="w-full" asChild>
          <Link to={`/cursos/${enrollment.courseId}/aprender`}>
            {pct === 0 ? "Comenzar" : pct === 100 ? "Repasar" : "Continuar"}{" "}
            <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();

  const { data: enrollments = [], isLoading: loadingEnrollments } = useQuery<
    Enrollment[]
  >({
    queryKey: ["myEnrollments", identity?.getPrincipal().toString()],
    queryFn: () => actor!.getMyEnrollments(),
    enabled: !!actor && !!identity,
  });

  const { data: allCourses = [], isLoading: loadingCourses } = useQuery<
    Course[]
  >({
    queryKey: ["publishedCourses"],
    queryFn: () => actor!.listPublishedCourses(),
    enabled: !!actor,
  });

  const loading = loadingEnrollments || loadingCourses;

  const enrolledCourses = enrollments
    .map((e) => ({
      enrollment: e,
      course: allCourses.find((c) => c.id === e.courseId),
    }))
    .filter((x): x is { enrollment: Enrollment; course: Course } => !!x.course);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="font-display font-bold text-3xl sm:text-4xl mb-2">
          Mi aprendizaje
        </h1>
        <p className="text-muted-foreground">
          Sigue tu progreso y contin\u00faa donde lo dejaste
        </p>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Layers className="w-4 h-4" /> Cursos inscritos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display font-bold text-3xl text-primary">
              {enrollments.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Total de lecciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display font-bold text-3xl text-primary">
              {enrolledCourses.reduce(
                (sum, { course }) => sum + Number(course.totalLessons),
                0,
              )}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Trophy className="w-4 h-4" /> Categor\u00edas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display font-bold text-3xl text-primary">
              {
                new Set(enrolledCourses.map(({ course }) => course.category))
                  .size
              }
            </p>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {["s1", "s2", "s3"].map((sk) => (
            <div key={sk} className="space-y-3">
              <Skeleton className="aspect-video w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      ) : enrolledCourses.length === 0 ? (
        <div
          data-ocid="dashboard.empty_state"
          className="text-center py-24 border-2 border-dashed border-border rounded-2xl"
        >
          <BookOpen className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="font-display font-bold text-xl mb-2">
            A\u00fan no tienes cursos
          </h3>
          <p className="text-muted-foreground mb-6">
            Explora nuestro cat\u00e1logo y empieza a aprender hoy
          </p>
          <Button asChild>
            <Link to="/cursos">
              Explorar cursos <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <div
          data-ocid="dashboard.my_courses_list"
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {enrolledCourses.map(({ enrollment, course }) => (
            <CourseProgressCard
              key={enrollment.courseId}
              enrollment={enrollment}
              course={course}
            />
          ))}
        </div>
      )}
    </div>
  );
}
