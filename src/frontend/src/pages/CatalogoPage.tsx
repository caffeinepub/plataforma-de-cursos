import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { Course } from "../backend.d";
import CourseCard from "../components/CourseCard";
import { useActor } from "../hooks/useActor";

const CATEGORIES = [
  "Todos",
  "Desarrollo Web",
  "Ciencia de Datos",
  "Dise\u00f1o",
];

export default function CatalogoPage() {
  const { actor } = useActor();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [categoria, setCategoria] = useState(
    searchParams.get("categoria") ?? "Todos",
  );

  useEffect(() => {
    const cat = searchParams.get("categoria");
    if (cat) setCategoria(cat);
  }, [searchParams]);

  const { data: allCourses = [], isLoading } = useQuery<Course[]>({
    queryKey: ["publishedCourses"],
    queryFn: () => actor!.listPublishedCourses(),
    enabled: !!actor,
  });

  const { data: searchResults = [], isFetching: isSearching } = useQuery<
    Course[]
  >({
    queryKey: ["searchCourses", search],
    queryFn: () => actor!.searchCourses(search),
    enabled: !!actor && search.length > 1,
  });

  const handleSearch = useCallback((val: string) => {
    setSearch(val);
    if (val) setCategoria("Todos");
  }, []);

  const handleCategory = (cat: string) => {
    setCategoria(cat);
    setSearch("");
    if (cat !== "Todos") setSearchParams({ categoria: cat });
    else setSearchParams({});
  };

  let displayCourses: Course[];
  if (search.length > 1) {
    displayCourses = searchResults;
  } else if (categoria === "Todos") {
    displayCourses = allCourses;
  } else {
    displayCourses = allCourses.filter((c) => c.category === categoria);
  }

  const loading = isLoading || isSearching;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="font-display font-bold text-3xl sm:text-4xl mb-3">
          Cat\u00e1logo de cursos
        </h1>
        <p className="text-muted-foreground text-lg">
          Encuentra el curso perfecto para tu pr\u00f3ximo nivel profesional
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-ocid="catalog.search_input"
            placeholder="Buscar cursos..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              data-ocid="catalog.category_tab"
              variant={categoria === cat && !search ? "default" : "outline"}
              size="sm"
              onClick={() => handleCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {["s1", "s2", "s3", "s4", "s5", "s6"].map((sk) => (
            <div key={sk} className="space-y-3">
              <Skeleton className="aspect-video w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : displayCourses.length === 0 ? (
        <div data-ocid="catalog.empty_state" className="text-center py-24">
          <BookOpen className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="font-display font-bold text-xl mb-2">
            No se encontraron cursos
          </h3>
          <p className="text-muted-foreground">
            Intenta con otra b\u00fasqueda o categor\u00eda
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-6">
            {displayCourses.length} curso
            {displayCourses.length !== 1 ? "s" : ""} encontrado
            {displayCourses.length !== 1 ? "s" : ""}
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayCourses.map((course, i) => (
              <CourseCard key={course.id} course={course} index={i + 1} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
