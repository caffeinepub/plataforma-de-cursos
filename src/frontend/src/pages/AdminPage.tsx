import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  DollarSign,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Course, CourseModule, StripeConfiguration } from "../backend.d";
import { Variant_Beginner_Advanced_Intermediate } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { formatPrice } from "../utils/courseUtils";

const EMPTY_COURSE: Course = {
  id: "",
  title: "",
  description: "",
  shortDescription: "",
  category: "Desarrollo Web",
  price: BigInt(0),
  imageUrl: "",
  instructorName: "",
  instructorBio: "",
  published: false,
  totalLessons: BigInt(0),
  durationMinutes: BigInt(0),
  level: Variant_Beginner_Advanced_Intermediate.Beginner,
  createdAt: BigInt(0),
};

function CourseForm({
  initial,
  onSave,
  onClose,
}: { initial: Course; onSave: (c: Course) => void; onClose: () => void }) {
  const [form, setForm] = useState<Course>(initial);
  const set = (k: keyof Course, v: unknown) =>
    setForm((f) => ({ ...f, [k]: v }));
  return (
    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label>T\u00edtulo *</Label>
          <Input
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
          />
        </div>
        <div>
          <Label>Instructor *</Label>
          <Input
            value={form.instructorName}
            onChange={(e) => set("instructorName", e.target.value)}
          />
        </div>
      </div>
      <div>
        <Label>Descripci\u00f3n corta</Label>
        <Input
          value={form.shortDescription}
          onChange={(e) => set("shortDescription", e.target.value)}
        />
      </div>
      <div>
        <Label>Descripci\u00f3n completa</Label>
        <Textarea
          rows={3}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </div>
      <div>
        <Label>Bio del instructor</Label>
        <Textarea
          rows={2}
          value={form.instructorBio}
          onChange={(e) => set("instructorBio", e.target.value)}
        />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <Label>Categor\u00eda</Label>
          <Select
            value={form.category}
            onValueChange={(v) => set("category", v)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Desarrollo Web">Desarrollo Web</SelectItem>
              <SelectItem value="Ciencia de Datos">Ciencia de Datos</SelectItem>
              <SelectItem value="Dise\u00f1o">Dise\u00f1o</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Nivel</Label>
          <Select
            value={form.level}
            onValueChange={(v) =>
              set("level", v as Variant_Beginner_Advanced_Intermediate)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                value={Variant_Beginner_Advanced_Intermediate.Beginner}
              >
                Principiante
              </SelectItem>
              <SelectItem
                value={Variant_Beginner_Advanced_Intermediate.Intermediate}
              >
                Intermedio
              </SelectItem>
              <SelectItem
                value={Variant_Beginner_Advanced_Intermediate.Advanced}
              >
                Avanzado
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Precio (centavos USD)</Label>
          <Input
            type="number"
            value={Number(form.price)}
            onChange={(e) => set("price", BigInt(e.target.value || 0))}
          />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label>Duraci\u00f3n (minutos)</Label>
          <Input
            type="number"
            value={Number(form.durationMinutes)}
            onChange={(e) =>
              set("durationMinutes", BigInt(e.target.value || 0))
            }
          />
        </div>
        <div>
          <Label>URL de imagen</Label>
          <Input
            value={form.imageUrl}
            onChange={(e) => set("imageUrl", e.target.value)}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Switch
          checked={form.published}
          onCheckedChange={(v) => set("published", v)}
        />
        <Label>Publicado</Label>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          onClick={() => onSave(form)}
          disabled={!form.title || !form.instructorName}
        >
          Guardar
        </Button>
      </DialogFooter>
    </div>
  );
}

function ModulesLessonsPanel({ courseId }: { courseId: string }) {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  const [newModTitle, setNewModTitle] = useState("");
  const [expandedModId, setExpandedModId] = useState<string | null>(null);
  const [newLessonTitle, setNewLessonTitle] = useState("");

  const { data: content } = useQuery({
    queryKey: ["courseContent", courseId],
    queryFn: () => actor!.getCourseContent(courseId),
    enabled: !!actor,
  });

  const modules = (content?.modules ?? []).sort(
    (a, b) => Number(a.order) - Number(b.order),
  );
  const lessons = content?.lessons ?? [];

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["courseContent", courseId] });

  const addModule = useMutation({
    mutationFn: () =>
      actor!.createModule({
        id: crypto.randomUUID(),
        courseId,
        title: newModTitle,
        description: "",
        order: BigInt(modules.length + 1),
      }),
    onSuccess: () => {
      invalidate();
      setNewModTitle("");
      toast.success("M\u00f3dulo creado");
    },
  });

  const deleteModule = useMutation({
    mutationFn: (id: string) => actor!.deleteModule(id),
    onSuccess: () => {
      invalidate();
      toast.success("M\u00f3dulo eliminado");
    },
  });

  const addLesson = useMutation({
    mutationFn: (modId: string) =>
      actor!.createLesson({
        id: crypto.randomUUID(),
        courseId,
        moduleId: modId,
        title: newLessonTitle,
        content: "",
        videoUrl: "",
        durationMinutes: BigInt(0),
        order: BigInt(lessons.filter((l) => l.moduleId === modId).length + 1),
        isFree: false,
      }),
    onSuccess: () => {
      invalidate();
      setNewLessonTitle("");
      toast.success("Lecci\u00f3n creada");
    },
  });

  const deleteLesson = useMutation({
    mutationFn: (id: string) => actor!.deleteLesson(id),
    onSuccess: () => {
      invalidate();
      toast.success("Lecci\u00f3n eliminada");
    },
  });

  return (
    <div className="mt-4 bg-secondary/50 rounded-lg p-4 space-y-4">
      <h4 className="font-semibold text-sm">M\u00f3dulos y lecciones</h4>
      {modules.map((mod) => {
        const modLessons = lessons
          .filter((l) => l.moduleId === mod.id)
          .sort((a, b) => Number(a.order) - Number(b.order));
        const expanded = expandedModId === mod.id;
        return (
          <div
            key={mod.id}
            className="bg-white rounded-lg border border-border"
          >
            <div className="flex items-center justify-between p-3">
              <button
                type="button"
                className="font-medium text-sm flex-1 text-left"
                onClick={() => setExpandedModId(expanded ? null : mod.id)}
              >
                {mod.title}{" "}
                <span className="text-muted-foreground text-xs">
                  ({modLessons.length} lecciones)
                </span>
              </button>
              <button
                type="button"
                onClick={() => deleteModule.mutate(mod.id)}
                className="text-destructive hover:opacity-70 p-1"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
            {expanded && (
              <div className="border-t border-border p-3 space-y-2">
                {modLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between text-sm py-1"
                  >
                    <span>{lesson.title}</span>
                    <button
                      type="button"
                      onClick={() => deleteLesson.mutate(lesson.id)}
                      className="text-destructive hover:opacity-70 p-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <div className="flex gap-2 mt-2">
                  <Input
                    placeholder="Nueva lecci\u00f3n"
                    value={newLessonTitle}
                    onChange={(e) => setNewLessonTitle(e.target.value)}
                    className="h-8 text-sm"
                  />
                  <Button
                    size="sm"
                    onClick={() => addLesson.mutate(mod.id)}
                    disabled={!newLessonTitle || addLesson.isPending}
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        );
      })}
      <div className="flex gap-2">
        <Input
          placeholder="Nuevo m\u00f3dulo"
          value={newModTitle}
          onChange={(e) => setNewModTitle(e.target.value)}
          className="h-8 text-sm"
        />
        <Button
          size="sm"
          onClick={() => addModule.mutate()}
          disabled={!newModTitle || addModule.isPending}
        >
          <Plus className="w-3 h-3 mr-1" /> M\u00f3dulo
        </Button>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const [courseDialogOpen, setCourseDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
  const [stripeKey, setStripeKey] = useState("");

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["adminStats"],
    queryFn: () => actor!.getAdminStats(),
    enabled: !!actor,
  });

  const { data: allCourses = [], isLoading: coursesLoading } = useQuery<
    Course[]
  >({
    queryKey: ["allCourses"],
    queryFn: async () => {
      const published = await actor!.listPublishedCourses();
      return published;
    },
    enabled: !!actor,
  });

  const saveCourse = useMutation({
    mutationFn: async (course: Course) => {
      if (editingCourse?.id) {
        await actor!.updateCourse(course);
      } else {
        await actor!.createCourse({
          ...course,
          id: crypto.randomUUID(),
          createdAt: BigInt(Date.now() * 1_000_000),
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allCourses"] });
      queryClient.invalidateQueries({ queryKey: ["publishedCourses"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      setCourseDialogOpen(false);
      setEditingCourse(null);
      toast.success(editingCourse ? "Curso actualizado" : "Curso creado");
    },
    onError: () => toast.error("Error al guardar el curso"),
  });

  const deleteCourse = useMutation({
    mutationFn: (id: string) => actor!.deleteCourse(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allCourses"] });
      queryClient.invalidateQueries({ queryKey: ["publishedCourses"] });
      toast.success("Curso eliminado");
    },
  });

  const togglePublish = useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) =>
      actor!.publishCourse(id, published),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["allCourses"] }),
  });

  const saveStripe = useMutation({
    mutationFn: (config: StripeConfiguration) =>
      actor!.setStripeConfiguration(config),
    onSuccess: () => toast.success("Configuraci\u00f3n de Stripe guardada"),
    onError: () => toast.error("Error al guardar la configuraci\u00f3n"),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display font-bold text-3xl mb-8">
        Panel de Administraci\u00f3n
      </h1>

      <Tabs defaultValue="resumen">
        <TabsList className="mb-8">
          <TabsTrigger value="resumen">Resumen</TabsTrigger>
          <TabsTrigger value="cursos">Cursos</TabsTrigger>
          <TabsTrigger value="stripe">Stripe</TabsTrigger>
        </TabsList>

        {/* Resumen */}
        <TabsContent value="resumen">
          <div className="grid sm:grid-cols-3 gap-6">
            {statsLoading
              ? ["s1", "s2", "s3"].map((sk) => (
                  <Skeleton key={sk} className="h-32" />
                ))
              : [
                  {
                    icon: BookOpen,
                    label: "Total de cursos",
                    val: stats?.totalCourses?.toString() ?? "0",
                  },
                  {
                    icon: Users,
                    label: "Total de estudiantes",
                    val: stats?.totalStudents?.toString() ?? "0",
                  },
                  {
                    icon: DollarSign,
                    label: "Ingresos totales",
                    val: formatPrice(stats?.totalRevenue ?? BigInt(0)),
                  },
                ].map(({ icon: Icon, label, val }) => (
                  <Card key={label}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Icon className="w-4 h-4" /> {label}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="font-display font-bold text-3xl text-primary">
                        {val}
                      </p>
                    </CardContent>
                  </Card>
                ))}
          </div>
        </TabsContent>

        {/* Cursos */}
        <TabsContent value="cursos">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-display font-semibold text-xl">
              Gesti\u00f3n de cursos
            </h2>
            <Button
              onClick={() => {
                setEditingCourse(null);
                setCourseDialogOpen(true);
              }}
              data-ocid="admin.new_course_button"
            >
              <Plus className="w-4 h-4 mr-2" /> Nuevo curso
            </Button>
          </div>

          {coursesLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : (
            <div className="border border-border rounded-lg overflow-hidden">
              <Table data-ocid="admin.courses_table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Curso</TableHead>
                    <TableHead>Categor\u00eda</TableHead>
                    <TableHead>Precio</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allCourses.map((course, i) => (
                    <>
                      <TableRow
                        key={course.id}
                        className="cursor-pointer"
                        onClick={() =>
                          setExpandedCourseId(
                            expandedCourseId === course.id ? null : course.id,
                          )
                        }
                      >
                        <TableCell>
                          <p className="font-medium">{course.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {course.instructorName}
                          </p>
                        </TableCell>
                        <TableCell>{course.category}</TableCell>
                        <TableCell>{formatPrice(course.price)}</TableCell>
                        <TableCell>
                          <div
                            className="flex items-center gap-2"
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => e.stopPropagation()}
                          >
                            <Switch
                              checked={course.published}
                              onCheckedChange={(v) =>
                                togglePublish.mutate({
                                  id: course.id,
                                  published: v,
                                })
                              }
                            />
                            <Badge
                              variant={
                                course.published ? "default" : "secondary"
                              }
                            >
                              {course.published ? "Publicado" : "Borrador"}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div
                            className="flex gap-2"
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => e.stopPropagation()}
                          >
                            <Button
                              size="icon"
                              variant="ghost"
                              data-ocid={`admin.course.edit_button.${i + 1}`}
                              onClick={() => {
                                setEditingCourse(course);
                                setCourseDialogOpen(true);
                              }}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-destructive"
                              data-ocid={`admin.course.delete_button.${i + 1}`}
                              onClick={() => {
                                if (confirm("\u00bfEliminar este curso?"))
                                  deleteCourse.mutate(course.id);
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      {expandedCourseId === course.id && (
                        <TableRow key={`${course.id}-modules`}>
                          <TableCell colSpan={5}>
                            <ModulesLessonsPanel courseId={course.id} />
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Stripe */}
        <TabsContent value="stripe">
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle>Configuraci\u00f3n de Stripe</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                data-ocid="admin.stripe_form"
                onSubmit={(e) => {
                  e.preventDefault();
                  saveStripe.mutate({
                    secretKey: stripeKey,
                    allowedCountries: ["MX", "US", "ES"],
                  });
                }}
                className="space-y-4"
              >
                <div>
                  <Label>Clave secreta de Stripe</Label>
                  <Input
                    type="password"
                    placeholder="sk_live_..."
                    value={stripeKey}
                    onChange={(e) => setStripeKey(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={!stripeKey || saveStripe.isPending}
                >
                  {saveStripe.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Guardar configuraci\u00f3n
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Course Dialog */}
      <Dialog open={courseDialogOpen} onOpenChange={setCourseDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingCourse ? "Editar curso" : "Nuevo curso"}
            </DialogTitle>
          </DialogHeader>
          <CourseForm
            initial={editingCourse ?? EMPTY_COURSE}
            onSave={(course) => saveCourse.mutate(course)}
            onClose={() => {
              setCourseDialogOpen(false);
              setEditingCourse(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
