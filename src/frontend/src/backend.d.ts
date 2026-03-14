import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface Enrollment {
    userId: Principal;
    amountPaid: bigint;
    enrolledAt: Time;
    stripePaymentId: string;
    courseId: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface CourseModule {
    id: string;
    title: string;
    order: bigint;
    description: string;
    courseId: string;
}
export interface Course {
    id: string;
    title: string;
    totalLessons: bigint;
    published: boolean;
    createdAt: Time;
    description: string;
    level: Variant_Beginner_Advanced_Intermediate;
    imageUrl: string;
    shortDescription: string;
    durationMinutes: bigint;
    instructorBio: string;
    category: string;
    price: bigint;
    instructorName: string;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface Lesson {
    id: string;
    moduleId: string;
    title: string;
    content: string;
    order: bigint;
    isFree: boolean;
    durationMinutes: bigint;
    videoUrl: string;
    courseId: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_Beginner_Advanced_Intermediate {
    Beginner = "Beginner",
    Advanced = "Advanced",
    Intermediate = "Intermediate"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createCourse(course: Course): Promise<void>;
    createLesson(lesson: Lesson): Promise<void>;
    createModule(courseModule: CourseModule): Promise<void>;
    deleteCourse(courseId: string): Promise<void>;
    deleteLesson(lessonId: string): Promise<void>;
    deleteModule(moduleId: string): Promise<void>;
    enrollInCourse(courseId: string, stripePaymentId: string, amountPaid: bigint): Promise<void>;
    getAdminStats(): Promise<{
        totalStudents: bigint;
        totalRevenue: bigint;
        totalCourses: bigint;
    }>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCourseById(courseId: string): Promise<Course | null>;
    getCourseContent(courseId: string): Promise<{
        lessons: Array<Lesson>;
        modules: Array<CourseModule>;
    }>;
    getCourseProgress(user: Principal, courseId: string): Promise<Array<string>>;
    getMyEnrollments(): Promise<Array<Enrollment>>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isEnrolled(user: Principal, courseId: string): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    listCoursesByCategory(category: string): Promise<Array<Course>>;
    listPublishedCourses(): Promise<Array<Course>>;
    markLessonComplete(lessonId: string): Promise<void>;
    publishCourse(courseId: string, publish: boolean): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchCourses(keyword: string): Promise<Array<Course>>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateCourse(course: Course): Promise<void>;
    updateLesson(lesson: Lesson): Promise<void>;
    updateModule(courseModule: CourseModule): Promise<void>;
}
