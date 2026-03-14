import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Circle,
  Menu,
  PlayCircle,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import type { CourseModule, Lesson } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { formatDuration } from "../utils/courseUtils";

export default function AprenderPage() {
  const { id } = useParams<{ id: string }>();
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: course } = useQuery({
    queryKey: ["course", id],
    queryFn: () => actor!.getCourseById(id!),
    enabled: !!actor && !!id,
  });

  const { data: content, isLoading } = useQuery({
    queryKey: ["courseContent", id],
    queryFn: () => actor!.getCourseContent(id!),
    enabled: !!actor && !!id,
  });

  const { data: enrolled } = useQuery({
    queryKey: ["isEnrolled", id, identity?.getPrincipal().toString()],
    queryFn: () => actor!.isEnrolled(identity!.getPrincipal(), id!),
    enabled: !!actor && !!identity && !!id,
  });

  const { data: progressIds = [] } = useQuery<string[]>({
    queryKey: ["courseProgress", id, identity?.getPrincipal().toString()],
    queryFn: () => actor!.getCourseProgress(identity!.getPrincipal(), id!),
    enabled: !!actor && !!identity && !!id,
  });

  const modules: CourseModule[] = (content?.modules ?? []).sort(
    (a, b) => Number(a.order) - Number(b.order),
  );
  const allLessons: Lesson[] = (content?.lessons ?? []).sort(
    (a, b) => Number(a.order) - Number(b.order),
  );

  useEffect(() => {
    if (allLessons.length > 0 && !currentLessonId) {
      setCurrentLessonId(allLessons[0].id);
    }
  }, [allLessons, currentLessonId]);

  useEffect(() => {
    if (enrolled === false) navigate(`/cursos/${id}`);
  }, [enrolled, id, navigate]);

  const completeMutation = useMutation({
    mutationFn: (lessonId: string) => actor!.markLessonComplete(lessonId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["courseProgress"] });
      toast.success("\u00a1Lecci\u00f3n completada!");
    },
  });

  const currentLesson = allLessons.find((l) => l.id === currentLessonId);
  const currentIndex = allLessons.findIndex((l) => l.id === currentLessonId);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;
  const isCompleted = currentLessonId
    ? progressIds.includes(currentLessonId)
    : false;
  const progressPct =
    allLessons.length > 0
      ? Math.round((progressIds.length / allLessons.length) * 100)
      : 0;

  if (isLoading)
    return (
      <div className="flex h-[calc(100vh-4rem)]">
        <div className="w-80 border-r p-4 space-y-3 hidden lg:block">
          {["s1", "s2", "s3", "s4", "s5", "s6"].map((sk) => (
            <Skeleton key={sk} className="h-10 w-full" />
          ))}
        </div>
        <div className="flex-1 p-8 space-y-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <p className="text-xs text-muted-foreground mb-1">Progreso del curso</p>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium truncate">{course?.title}</span>
          <span className="text-sm font-bold text-primary ml-2">
            {progressPct}%
          </span>
        </div>
        <Progress value={progressPct} className="h-1.5" />
      </div>
      <ScrollArea data-ocid="lesson.sidebar_list" className="flex-1">
        {modules.map((mod) => {
          const modLessons = allLessons
            .filter((l) => l.moduleId === mod.id)
            .sort((a, b) => Number(a.order) - Number(b.order));
          return (
            <div key={mod.id}>
              <div className="px-4 py-2 bg-muted/50">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  {mod.title}
                </p>
              </div>
              {modLessons.map((lesson) => {
                const done = progressIds.includes(lesson.id);
                const active = lesson.id === currentLessonId;
                return (
                  <button
                    type="button"
                    key={lesson.id}
                    onClick={() => {
                      setCurrentLessonId(lesson.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-secondary transition-colors border-b border-border/40 ${
                      active ? "bg-primary/10 border-l-2 border-l-primary" : ""
                    }`}
                  >
                    {done ? (
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    ) : active ? (
                      <PlayCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted-foreground/40 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm leading-tight ${active ? "font-semibold text-primary" : ""}`}
                      >
                        {lesson.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatDuration(lesson.durationMinutes)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })}
      </ScrollArea>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-80 flex-col border-r border-border bg-white">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
            role="button"
            tabIndex={0}
          />
          <div className="absolute left-0 top-0 h-full w-80 bg-white flex flex-col">
            <div className="flex items-center justify-between p-3 border-b">
              <span className="font-semibold">Contenido</span>
              <button type="button" onClick={() => setSidebarOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar mobile */}
        <div className="lg:hidden flex items-center gap-3 p-3 border-b border-border bg-white">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-1"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium truncate">
            {currentLesson?.title}
          </span>
        </div>

        <ScrollArea className="flex-1">
          <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8">
            {currentLesson ? (
              <>
                <div className="mb-6">
                  <h1 className="font-display font-bold text-2xl sm:text-3xl mb-3">
                    {currentLesson.title}
                  </h1>
                  {currentLesson.videoUrl && (
                    <div className="aspect-video rounded-xl overflow-hidden bg-black mb-6">
                      <iframe
                        src={currentLesson.videoUrl}
                        className="w-full h-full"
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
                        title={currentLesson.title}
                      />
                    </div>
                  )}
                  <div className="prose prose-slate max-w-none">
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {currentLesson.content}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-6 border-t border-border">
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!prevLesson}
                      onClick={() =>
                        prevLesson && setCurrentLessonId(prevLesson.id)
                      }
                      data-ocid="lesson.prev_button"
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" /> Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!nextLesson}
                      onClick={() =>
                        nextLesson && setCurrentLessonId(nextLesson.id)
                      }
                      data-ocid="lesson.next_button"
                    >
                      Siguiente <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                  {!isCompleted ? (
                    <Button
                      onClick={() => completeMutation.mutate(currentLessonId!)}
                      disabled={completeMutation.isPending}
                      data-ocid="lesson.complete_button"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {completeMutation.isPending
                        ? "Guardando..."
                        : "Marcar como completada"}
                    </Button>
                  ) : (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100 px-4 py-2">
                      <CheckCircle className="w-4 h-4 mr-2" /> Completada
                    </Badge>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-20">
                <BookOpen className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Selecciona una lecci\u00f3n para comenzar
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
