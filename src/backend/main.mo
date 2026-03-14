import Text "mo:core/Text";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Map "mo:core/Map";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";

actor {
  module LessonProgress {
    public func compare(progress1 : LessonProgress, progress2 : LessonProgress) : Order.Order {
      switch (Principal.compare(progress1.userId, progress2.userId)) {
        case (#equal) {
          Text.compare(progress1.lessonId, progress2.lessonId);
        };
        case (order) { order };
      };
    };
  };
  type Course = {
    id : Text;
    title : Text;
    description : Text;
    shortDescription : Text;
    category : Text;
    price : Nat;
    imageUrl : Text;
    instructorName : Text;
    instructorBio : Text;
    published : Bool;
    totalLessons : Nat;
    durationMinutes : Nat;
    level : {
      #Beginner;
      #Intermediate;
      #Advanced;
    };
    createdAt : Time.Time;
  };
  type CourseModule = {
    id : Text;
    courseId : Text;
    title : Text;
    description : Text;
    order : Nat;
  };
  type Lesson = {
    id : Text;
    courseId : Text;
    moduleId : Text;
    title : Text;
    content : Text;
    videoUrl : Text;
    durationMinutes : Nat;
    order : Nat;
    isFree : Bool;
  };
  type Enrollment = {
    userId : Principal;
    courseId : Text;
    enrolledAt : Time.Time;
    stripePaymentId : Text;
    amountPaid : Nat;
  };
  type LessonProgress = {
    userId : Principal;
    lessonId : Text;
    completedAt : Time.Time;
  };
  public type UserProfile = {
    name : Text;
  };
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  let courses = Map.empty<Text, Course>();
  let modules = Map.empty<Text, CourseModule>();
  let lessons = Map.empty<Text, Lesson>();
  let enrollments = Map.empty<Principal, List.List<Enrollment>>();
  var lessonProgress = List.empty<LessonProgress>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Course CRUD
  public shared ({ caller }) func createCourse(course : Course) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create courses");
    };
    courses.add(course.id, course);
  };

  public shared ({ caller }) func updateCourse(course : Course) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update courses");
    };
    courses.add(course.id, course);
  };

  public shared ({ caller }) func deleteCourse(courseId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete courses");
    };
    courses.remove(courseId);
  };

  public shared ({ caller }) func publishCourse(courseId : Text, publish : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can publish/unpublish courses");
    };
    switch (courses.get(courseId)) {
      case (null) { Runtime.trap("Course does not exist") };
      case (?course) {
        let updatedCourse = { course with published = publish };
        courses.add(courseId, updatedCourse);
      };
    };
  };

  // Module CRUD
  public shared ({ caller }) func createModule(courseModule : CourseModule) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create modules");
    };
    modules.add(courseModule.id, courseModule);
  };

  public shared ({ caller }) func updateModule(courseModule : CourseModule) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update modules");
    };
    modules.add(courseModule.id, courseModule);
  };

  public shared ({ caller }) func deleteModule(moduleId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete modules");
    };
    modules.remove(moduleId);
  };

  // Lesson CRUD
  public shared ({ caller }) func createLesson(lesson : Lesson) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create lessons");
    };
    lessons.add(lesson.id, lesson);
  };

  public shared ({ caller }) func updateLesson(lesson : Lesson) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update lessons");
    };
    lessons.add(lesson.id, lesson);
  };

  public shared ({ caller }) func deleteLesson(lessonId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete lessons");
    };
    lessons.remove(lessonId);
  };

  // Public queries
  public query func listPublishedCourses() : async [Course] {
    courses.values().toArray().filter(func(c) { c.published });
  };

  public query func getCourseById(courseId : Text) : async ?Course {
    courses.get(courseId);
  };

  public query func listCoursesByCategory(category : Text) : async [Course] {
    courses.values().toArray().filter(func(c) { c.category == category and c.published });
  };

  public query func searchCourses(keyword : Text) : async [Course] {
    courses.values().toArray().filter(
      func(c) {
        c.published and (c.title.contains(#text keyword) or c.description.contains(#text keyword) or c.category.contains(#text keyword))
      }
    );
  };

  public query ({ caller }) func getCourseContent(courseId : Text) : async {
    modules : [CourseModule];
    lessons : [Lesson];
  } {
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let isEnrolledUser = isUserEnrolled(caller, courseId);
    switch (courses.get(courseId)) {
      case (null) { Runtime.trap("Course not found") };
      case (?course) {
        if (not course.published and not isAdmin) {
          Runtime.trap("Course not accessible");
        };
      };
    };
    let courseModules = modules.values().toArray().filter(func(m) { m.courseId == courseId });
    let courseLessons = lessons.values().toArray().filter(func(l) { l.courseId == courseId });
    // Filter lessons based on access
    let accessibleLessons = if (isAdmin or isEnrolledUser) {
      courseLessons;
    } else {
      courseLessons.filter(func(l) { l.isFree });
    };
    {
      modules = courseModules;
      lessons = accessibleLessons;
    };
  };

  func isUserEnrolled(user : Principal, courseId : Text) : Bool {
    switch (enrollments.get(user)) {
      case (null) { false };
      case (?userEnrollments) {
        userEnrollments.toArray().find(func(e) { e.courseId == courseId }) != null;
      };
    };
  };

  // Enrollment
  public shared ({ caller }) func enrollInCourse(courseId : Text, stripePaymentId : Text, amountPaid : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can enroll in courses");
    };
    if (not isCourseAvailable(courseId)) {
      Runtime.trap("Course not available");
    };
    if (isUserEnrolled(caller, courseId)) {
      Runtime.trap("Already enrolled in course");
    };
    let enrollment = {
      userId = caller;
      courseId;
      enrolledAt = Time.now();
      stripePaymentId;
      amountPaid;
    };
    let existingEnrollments = switch (enrollments.get(caller)) {
      case (null) { List.empty<Enrollment>() };
      case (?list) { list };
    };
    existingEnrollments.add(enrollment);
    enrollments.add(caller, existingEnrollments);
  };

  func isCourseAvailable(courseId : Text) : Bool {
    switch (courses.get(courseId)) {
      case (null) { false };
      case (?course) { course.published };
    };
  };

  public query ({ caller }) func isEnrolled(user : Principal, courseId : Text) : async Bool {
    isUserEnrolled(user, courseId);
  };

  public query ({ caller }) func getMyEnrollments() : async [Enrollment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view enrollments");
    };
    switch (enrollments.get(caller)) {
      case (null) { [] };
      case (?userEnrollments) { userEnrollments.toArray() };
    };
  };

  // Progress tracking
  public shared ({ caller }) func markLessonComplete(lessonId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark lessons complete");
    };
    // Verify lesson exists and get its courseId
    switch (lessons.get(lessonId)) {
      case (null) { Runtime.trap("Lesson not found") };
      case (?lesson) {
        // Verify user is enrolled in the course or is admin
        if (not isUserEnrolled(caller, lesson.courseId) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Must be enrolled in course to mark lessons complete");
        };
        let progress = {
          userId = caller;
          lessonId;
          completedAt = Time.now();
        };
        if (lessonProgress.toArray().filter(func(p) { p.userId == caller and p.lessonId == lessonId }).size() == 0) {
          lessonProgress.add(progress);
        };
      };
    };
  };

  public query ({ caller }) func getCourseProgress(user : Principal, courseId : Text) : async [Text] {
    // Users can only view their own progress, admins can view anyone's
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own progress");
    };
    let courseLessonIds = lessons.values().toArray().filter(func(l) { l.courseId == courseId }).map(func(l) { l.id });
    let completedLessons = lessonProgress.toArray().filter(func(p) { p.userId == user });
    courseLessonIds.filter(
      func(lessonId) {
        completedLessons.filter(func(p) { p.lessonId == lessonId }).size() > 0;
      }
    );
  };

  // Admin Stats
  public query ({ caller }) func getAdminStats() : async {
    totalCourses : Nat;
    totalStudents : Nat;
    totalRevenue : Nat;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view stats");
    };
    let totalCourses = courses.size();
    let totalStudents = enrollments.size();
    var totalRevenue = 0;
    for ((_, userEnrollments) in enrollments.entries()) {
      for (enrollment in userEnrollments.toArray().vals()) {
        totalRevenue += enrollment.amountPaid;
      };
    };
    {
      totalCourses;
      totalStudents;
      totalRevenue;
    };
  };

  // Stripe integration
  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admin can set the config");
    };
    stripeConfig := ?config;
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    switch (stripeConfig) {
      case (null) {
        Runtime.trap("Stripe integration not configured");
      };
      case (?config) {
        await Stripe.getSessionStatus(config, sessionId, transform);
      };
    };
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create checkout sessions");
    };
    switch (stripeConfig) {
      case (null) {
        Runtime.trap("Stripe integration not configured");
      };
      case (?config) {
        await Stripe.createCheckoutSession(config, caller, items, successUrl, cancelUrl, transform);
      };
    };
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
