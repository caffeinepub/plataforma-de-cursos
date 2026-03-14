import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { BookOpen, Clock, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { Course } from "../backend.d";
import {
  formatDuration,
  formatPrice,
  levelColor,
  translateLevel,
} from "../utils/courseUtils";

export default function CourseCard({
  course,
  index,
}: { course: Course; index?: number }) {
  return (
    <Link to={`/cursos/${course.id}`}>
      <Card
        data-ocid={`catalog.course_card.${index ?? 1}`}
        className="group hover:shadow-lg transition-all duration-200 hover:-translate-y-1 overflow-hidden h-full flex flex-col"
      >
        <div className="relative aspect-video bg-gradient-to-br from-primary/20 to-accent/20 overflow-hidden">
          {course.imageUrl ? (
            <img
              src={course.imageUrl}
              alt={course.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen className="w-12 h-12 text-primary/40" />
            </div>
          )}
          <Badge
            className={`absolute top-3 left-3 ${levelColor(course.level)}`}
          >
            {translateLevel(course.level)}
          </Badge>
        </div>
        <CardContent className="pt-4 flex-1">
          <p className="text-xs font-medium text-accent-foreground bg-accent/20 inline-block px-2 py-0.5 rounded-full mb-2">
            {course.category}
          </p>
          <h3 className="font-display font-bold text-base leading-tight mb-1 group-hover:text-primary transition-colors line-clamp-2">
            {course.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {course.shortDescription}
          </p>
          <p className="text-xs text-muted-foreground">
            por {course.instructorName}
          </p>
        </CardContent>
        <CardFooter className="pt-0 flex items-center justify-between border-t border-border mt-auto">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />{" "}
              {formatDuration(course.durationMinutes)}
            </span>
            <span className="flex items-center gap-1">
              <BookOpen className="w-3 h-3" /> {course.totalLessons.toString()}{" "}
              lecciones
            </span>
          </div>
          <span className="font-display font-bold text-primary text-base">
            {formatPrice(course.price)}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
